from datetime import datetime, timezone, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from loguru import logger
from sqlalchemy import select
from starlette import status

from src.core.database import SessionDep
from src.dao.dao import OrderDao, CartDao
from src.dao.models import User, Order, OrderItem, Watch
from src.api.schemas.schemas import OrderResponse, \
    PaymentStatus, OrderCreate
from src.api.utils import get_current_user, get_password_hash, generate_order_number
from src.utils import send_admin_notification

router = APIRouter(prefix="/api/order", tags=["order"])







@router.post("/")
async def create_order(
    order_data: OrderCreate,
    session: SessionDep,
    ):
    try:
        user_id = order_data.customer.id
        is_quick_buy = order_data.is_quick_buy
        account_created = False

        # ===== 1. Создание пользователя (если гость хочет аккаунт) =====
        if not user_id and order_data.create_account and order_data.password:
            existing = await session.execute(
                select(User).where(User.email == order_data.customer.email)
            )
            if not existing.scalar_one_or_none():
                new_user = User(
                    email=order_data.customer.email,
                    name=order_data.customer.name,
                    phone=order_data.customer.phone,
                    hashed_password=get_password_hash(order_data.password),
                    is_active=True,
                    role="user",
                )
                session.add(new_user)
                await session.flush()
                user_id = new_user.id
                account_created = True

        # ===== 2. Считаем сумму по ценам из БД + резервируем =====
        calculated_total = 0
        order_items_data = []

        for item in order_data.items:
            watch = await session.execute(
                select(Watch).where(Watch.id == item.watch_id).with_for_update()
            )
            watch = watch.scalar_one_or_none()

            if not watch:
                raise HTTPException(400, f"Товар с ID {item.watch_id} не найден")

            available = watch.stock - (watch.reserved or 0)
            if available < item.quantity:
                raise HTTPException(
                    400,
                    f"Недостаточно товара '{watch.model}'. Доступно: {available} шт."
                )

            item_total = watch.price * item.quantity
            calculated_total += item_total

            order_items_data.append({
                "watch": watch,
                "quantity": item.quantity,
                "price": watch.price,
                "total_price": item_total,
            })

        # ===== 3. Проверка суммы (защита от подмены цены) =====
        delivery_price = order_data.delivery_price or 0
        if order_data.total_price and order_data.total_price != calculated_total:
            logger.warning(
                "Клиент ожидал %s, сервер посчитал %s (заказ ещё не создан)",
                order_data.total_price + delivery_price,
                calculated_total + delivery_price,
            )
            raise HTTPException(
                400,
                f"Цена товара изменилась с {order_data.total_price} на {calculated_total}"
            )

        # ===== 4. Создаём заказ =====
        order_number = generate_order_number()
        order = Order(
            user_id=user_id,
            order_number=order_number,
            total_price=calculated_total,
            customer_name=order_data.customer.name,
            customer_email=order_data.customer.email,
            customer_phone=order_data.customer.phone,
            delivery_address=order_data.delivery.address,
            delivery_price=order_data.delivery_price,
            delivery_method=order_data.delivery.method,
            payment_method=order_data.payment.method,
            comment=order_data.comment,
            status="new",
            payment_status=PaymentStatus.PENDING,
            reserved_until=datetime.now(timezone.utc) + timedelta(minutes=15),
        )
        session.add(order)
        await session.flush()
        order_id = order.id
        order_number = order.order_number

        # ===== 5. Создаём OrderItem + резервируем =====
        for data in order_items_data:
            watch = data["watch"]
            order_item = OrderItem(
                order_id=order.id,
                watch_id=watch.id,
                quantity=data["quantity"],
                price=data["price"],
                product_name=watch.model,
                product_image=watch.image_url,
                total_price=data["total_price"],
            )
            session.add(order_item)
            watch.reserved = (watch.reserved or 0) + data["quantity"]

        # ===== 6. Очистка корзины (только для авторизованных и не quick buy) =====
        if user_id and not is_quick_buy:
            try:
                await CartDao(session).clear_cart(user_id)
                logger.debug("✅ Корзина пользователя %s очищена", user_id)
            except Exception:
                logger.exception("❌ Ошибка очистки корзины пользователя %s", user_id)

        # ===== 7. Уведомление админу — в фоне =====
        # Важно: background_tasks.add_task выполнится ПОСЛЕ ответа клиенту
        # (FastAPI дождётся завершения, но клиент получит ответ раньше).
        # total — с доставкой, чтобы админ видел реальную сумму.
        try:
            await send_admin_notification(
                order_number=order_number,
                total=calculated_total + delivery_price,
                customer_name=order_data.customer.name,
            )
        except Exception:
            logger.exception("Ошибка уведомления админу")

        return {
            "success": True,
            "order_id": order_id,
            "order_number": order_number,
            "message": "Заказ создан",
            "account_created": account_created,
        }

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка создания заказа")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже.",
        )


@router.get("/get/{order_id}", response_model=OrderResponse)
async def get_order(order_id: int,session: SessionDep):
    try:
        result = await OrderDao(session).get_order_by_id(order_id)
        if result is None:
            raise HTTPException(status_code=404, detail="Заказ не найден")
        return result

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка получения заказа %s", order_id)
        raise HTTPException(500, "Внутренняя ошибка")


@router.get("/get", response_model=List[OrderResponse])
async def get_user_order(session: SessionDep, current_user = Depends(get_current_user)):
    try:
        result = await OrderDao(session).get_order_by_user_id(current_user.id)
        return result
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка получения заказов пользователя %s", current_user.id)
        raise HTTPException(500, "Внутренняя ошибка")

