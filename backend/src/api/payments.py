import asyncio
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request
from loguru import logger
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from src.core.database import SessionDep
from src.dao.dao import OrderDao
from src.dao.models import Order, Watch
from src.api.schemas.schemas import SPaymentCreate, PaymentStatus
from src.api.service.payment_gateway import YooKassaGateway
from src.config import setting
router = APIRouter(prefix="/api", tags=["payments"])


@router.post("/payments/create")
async def create_payment(
    payment_data: SPaymentCreate,
    session: SessionDep,
    request: Request,
):
    """
    Создание платежа в платёжной системе.
    Возвращает URL для редиректа.
    """
    try:
        session_http = request.app.state.http_session
        gateway = YooKassaGateway(session_http)

        # ===== 1. Ищем заказ с retry =====
        # Причина: create_order возвращает order_id ДО того, как get_db
        # сделает commit. Между return и commit — микросекунды, но
        # create_payment может стартовать в этот промежуток и НЕ найти
        # заказ (он ещё в транзакции create_order, не в БД).
        # Делаем 3 попытки по 300мс — обычно commit успевает за первую.
        stmt = (
            select(Order)
            .options(selectinload(Order.items))
            .where(Order.id == payment_data.order_id)
        )

        order = None
        for attempt in range(3):
            result = await session.execute(stmt)
            order = result.scalar_one_or_none()
            if order:
                break
            # Заказ ещё не закоммичен — ждём 300мс и пробуем снова
            logger.warning(
                "Заказ %s не найден (попытка %s/3), ждём 300мс",
                payment_data.order_id, attempt + 1,
            )
            await asyncio.sleep(0.3)

        # После 3 попыток — заказа реально нет (или он не создался)
        if not order:
            raise HTTPException(404, "Заказ не найден")

        # ===== 2. Проверки статуса заказа =====
        # Отменённый заказ нельзя оплатить
        if order.status == "cancelled":
            raise HTTPException(400, "Заказ отменён и не может быть оплачен")

        # Уже оплаченный — нельзя оплатить повторно
        if order.payment_status == PaymentStatus.PAID:
            raise HTTPException(400, "Заказ уже оплачен")

        # Бронь истекла — товар мог быть продан другому
        if order.reserved_until and order.reserved_until < datetime.now(timezone.utc):
            raise HTTPException(400, "Время брони истекло. Оформите заказ заново")

        # ===== 3. Проверяем наличие товаров =====
        # Даже если бронь не истекла, товар мог быть продан (например, в офлайне)
        for item in order.items:
            watch = await session.get(Watch, item.watch_id)
            if not watch or watch.stock < item.quantity:
                raise HTTPException(
                    400,
                    f"Товар '{watch.model if watch else item.watch_id}' больше недоступен",
                )

        # ===== 4. Создаём платёж в ЮKassa =====
        # Сумма — из заказа (total_price + delivery_price), НЕ из клиента
        amount = order.total_price + (order.delivery_price or 0)
        logger.info(
            "Создание платежа для заказа %s на сумму %s",
            order.order_number, amount,
        )
        #
        items = [
            {
                "product_name": item.product_name,
                "quantity": item.quantity,
                "price": float(item.price),
            }
            for item in order.items
        ]
        payment = await gateway.create_payment(
            amount=amount,
            order_id=order.id,
            description=f"Оплата заказа #{order.order_number}",
            # После оплаты ЮKassa вернёт пользователя сюда
            return_url=f"{setting.FRONTEND_URL}/order-confirmation/{order.id}",
            customer_email=order.customer_email,
            items=items,
            delivery_price=float(order.delivery_price or 0),
        )

        # ===== 5. Сохраняем ID платежа в заказ =====
        # Нужно, чтобы вебхук мог найти заказ по payment_id
        order.payment_id = payment["id"]

        # Явный commit — чтобы payment_id точно сохранился ДО ответа
        # (get_db тоже коммитит после yield, но лучше не полагаться на это)
        await session.commit()

        return {
            "success": True,
            "payment_id": payment["id"],
            "payment_url": payment["confirmation_url"],   # URL для редиректа
        }

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(
            "Ошибка создания платежа для заказа %s", payment_data.order_id
        )
        raise HTTPException(500, "Не удалось создать платёж")


@router.post("/payments/webhook") # работает только с https!!!!!!!!!!!!!!!!!!!!!!
async def payment_webhook(
    webhook_data: dict,
    session: SessionDep,
    request: Request,
):
    try:
        session_http = request.app.state.http_session
        gateway = YooKassaGateway(session_http)
        if not isinstance(webhook_data, dict):
            logger.warning("Вебхук с некорректным телом: %r", webhook_data)
            return {"success": False}

        event = webhook_data.get("event")
        payment_id = webhook_data.get("object", {}).get("id")

        if not payment_id:
            logger.warning("Вебхук без payment_id: %s", webhook_data)
            return {"success": False}

        if event == "payment.succeeded":
            # Проверяем реальный статус в API ЮKassa
            try:
                payment = await gateway.get_payment(payment_id)
            except HTTPException as e:
                # 404 — платежа нет, вебхук поддельный или устаревший
                if e.status_code == 404:
                    logger.warning("Платёж %s не найден в ЮKassa. Вебхук проигнорирован.", payment_id)
                    return {"success": True}
                # 502/503 — временная ошибка, пусть ЮKassa ретраит
                logger.warning("ЮKassa недоступна при проверке %s: %s", payment_id, e.detail)
                raise

            if payment.get("status") != "succeeded":
                logger.warning(
                    "Вебхук утверждает succeeded, но API вернул status=%r. payment_id=%s",
                    payment.get("status"), payment_id,
                )
                return {"success": True}

            result = await OrderDao(session=session).mark_order_paid_by_payment_id(payment_id)
            if result is None:
                order = await OrderDao(session).get_order_by_payment_id(payment_id)
                # АВТО ВОЗВРАТ ДЕНЕГ ЕСЛИ ЗАКАЗ ОТМЕНЕН ДО ОПЛАТЫ
                if order and order.status == "cancelled":
                    # Возвращаем деньги
                    await gateway.create_refund(
                        payment_id=payment_id,
                        amount=order.total_price + (order.delivery_price or 0),
                    )
                    logger.info("✅ Возврат для отменённого заказа %s", order.id)
                return {"success": True}

            logger.info("✅ Оплата получена. order_id=%s, payment_id=%s", result.id, payment_id)

        elif event == "payment.canceled":
            logger.info("Платёж отменён: %s", payment_id)
        else:
            logger.info("Неизвестное событие вебхука: %s", event)

        return {"success": True}

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка обработки вебхука: %s", webhook_data)
        raise HTTPException(500, "Не удалось обработать уведомление")