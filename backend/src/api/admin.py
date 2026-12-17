from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request
from loguru import logger
from typing import Optional, List
from starlette import status
from src.core.database import SessionDep
from src.dao.dao import WatchDao, BrandDao, StyleDao, CountryDao, MechanismDao, GenderDao, OrderDao
from src.dao.models import User
from src.api.schemas.schemas import ProductCreate, CreateProductResponse, SProductMinParams, SNewProductCat, \
    OrderUpdated, SOrderUpdated, SOrderStatus
from src.api.service.payment_gateway import YooKassaGateway
from src.api.service.services import ImageService
from src.api.utils import require_admin
from src.dao.schemas.schemas import PaginatedResponse, WatchQueryParams, WatchResponse, SWatchFilters, ResponseFilters, \
    AddParams, SWatchId

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/products", response_model=PaginatedResponse[WatchResponse])
async def get_admin_watches(session: SessionDep,
                            params: WatchQueryParams = Depends(),
                            current_user: User = Depends(require_admin)
):
    try:
        offset = (params.page - 1) * params.limit
        logger.debug(offset)
        filters = SWatchFilters(
            brand=params.brand,
            gender=params.gender,
            country=params.country,
            style=params.style,
            price_min=params.price_min,
            price_max=params.price_max,
            mechanism=params.mechanism,
            sort=params.sort,
            is_active=True,
            offset=offset,
            limit=params.limit
        )
        watch_dao = WatchDao(session)
        result = await watch_dao.get_watches_with_filters(filters)
        return PaginatedResponse(
            items=result["products"],
            total=result["total"],
            page=params.page,
            pages=(result["total"] + params.limit - 1) // params.limit if result["total"] > 0 else 0,
            has_more=result["has_more"],
            filters=ResponseFilters(
                brand=params.brand,
                min_price=params.price_min,
                max_price=params.price_max,
                mechanism=params.mechanism
            )
        )

    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении списка продуктов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.post("/brands")
async def add_brands(session: SessionDep, cat : SNewProductCat,current_user: User = Depends(require_admin)):
    try:
        product_dict = cat.model_dump()
        dao = await BrandDao(session).add(product_dict)
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при добавлении брэнда")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/brands/{product_id}")
async def delete_brands(product_id: int,session: SessionDep,current_user: User = Depends(require_admin)):
    try:
        product = await BrandDao(session).delete_by_id(product_id)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при удалении брэнда")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/brands/{product_id}")
async def put_brands(product_id: int,session: SessionDep,params: AddParams,current_user: User = Depends(require_admin)):
    try:
        filters = AddParams(
            name=params.name,
            description=params.description,
            is_active=params.is_active
        )
        product = await BrandDao(session).put_by_id(product_id, filters)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении брэнда")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.post("/styles")
async def add_styles(session: SessionDep,cat : SNewProductCat,current_user: User = Depends(require_admin)):
    try:
        product_dict = cat.model_dump()
        dao = await StyleDao(session).add(product_dict)
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при добавлении стилей")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/styles/{product_id}")
async def delete_styles(product_id: int,session: SessionDep,current_user: User = Depends(require_admin)):
    try:
        product = await StyleDao(session).delete_by_id(product_id)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при удалении стилей")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/styles/{product_id}")
async def put_styles(product_id: int,session: SessionDep,params: AddParams,current_user: User = Depends(require_admin)):
    try:
        filters = AddParams(
            name=params.name,
            description=params.description,
            is_active=params.is_active
        )
        product = await StyleDao(session).put_by_id(product_id, filters)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении стилей")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.post("/countries")
async def add_countries(session: SessionDep,cat : SNewProductCat,current_user: User = Depends(require_admin)):
    try:
        product_dict = cat.model_dump()
        dao = await CountryDao(session).add(product_dict)
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при добавлении стран")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/countries/{product_id}")
async def delete_countries(product_id: int,session: SessionDep,current_user: User = Depends(require_admin)):
    try:
        product = await CountryDao(session).delete_by_id(product_id)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при удалении стран")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/countries/{product_id}")
async def put_countries(product_id: int,session: SessionDep,params: AddParams,current_user: User = Depends(require_admin)):
    try:
        filters = AddParams(
            name=params.name,
            description=params.description,
            is_active=params.is_active
        )
        product = await CountryDao(session).put_by_id(product_id, filters)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении стран")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.post("/mechanisms")
async def add_mechanisms(session: SessionDep,cat : SNewProductCat,current_user: User = Depends(require_admin)):
    try:
        product_dict = cat.model_dump()
        dao = await MechanismDao(session).add(product_dict)
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при добавлении механизмов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/mechanisms/{product_id}")
async def delete_mechanisms(product_id: int,session: SessionDep,current_user: User = Depends(require_admin)):
    try:
        product = await MechanismDao(session).delete_by_id(product_id)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при удалении механизмов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/mechanisms/{product_id}")
async def put_mechanisms(product_id: int,session: SessionDep,params: AddParams,current_user: User = Depends(require_admin)):
    try:
        filters = AddParams(
            name=params.name,
            description=params.description,
            is_active=params.is_active
        )
        product = await MechanismDao(session).put_by_id(product_id, filters)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении механизмов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.post("/genders")
async def add_genders(session: SessionDep,cat : SNewProductCat,current_user: User = Depends(require_admin)):
    try:
        product_dict = cat.model_dump()
        dao = await GenderDao(session).add(product_dict)
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при добавлении гендер")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/genders/{product_id}")
async def delete_genders(product_id: int,session: SessionDep,current_user: User = Depends(require_admin)):
    try:
        product = await GenderDao(session).delete_by_id(product_id)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при удалении гендер")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/genders/{product_id}")
async def put_genders(product_id: int,session: SessionDep,params: AddParams,current_user: User = Depends(require_admin)):
    try:
        filters = AddParams(
            name=params.name,
            description=params.description,
            is_active=params.is_active
        )
        product = await GenderDao(session).put_by_id(product_id, filters)
        return product
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении гендер")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.post("/watches")
async def create_product(session: SessionDep,
                        image: Optional[UploadFile] = File(None),
                        current_user: User = Depends(require_admin),
                        data: str = Form(..., description="JSON с данными товара")):
    try:
        # Парсим JSON
        product_data = ProductCreate.model_validate_json(data)
        product_dict = product_data.model_dump()

        product_dict["image_url"] = None
        if image and image.size > 0:
            image_service = ImageService()
            image_url = await image_service.upload_product_image(image, product_dict.get("brand_id"))
            if image_url:
                product_dict["image_url"] = image_url
                logger.info("URL изображения получен")
            else:
                logger.error("Ошибка получения URL изображения")
        product = WatchDao(session)
        result = await product.add(product_dict)
        return result
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении продукта")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.put("/watches/{product_id}", response_model=CreateProductResponse)
async def update_product(
        product_id: int,
        session: SessionDep,
        image: Optional[UploadFile] = File(None),
        current_user: User = Depends(require_admin),
        data: str = Form(..., description="JSON с данными товара")
):
    try:
        product_data = ProductCreate.model_validate_json(data)
        product_dict = product_data.model_dump(exclude_unset=True)
        product = WatchDao(session)
        product = await product.update_product_by_id(product_id=product_id, data=product_dict, image= image)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Продукт с ID {product_id} не найден"
            )
        return product
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении продукта")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.delete("/watches/{product_id}")
async def delete_product(
        product_id: int,
        session: SessionDep,
        current_user: User = Depends(require_admin)
):
    try:
        watch_dao = WatchDao(session)

        # 1. Получаем товар ДО удаления, чтобы узнать URL изображения
        product = await watch_dao.get_watch_by_id(SWatchId(id = product_id))
        if not product:
            raise HTTPException(404, "Товар не найден")

        image_url = getattr(product, "image_url", None)

        # 2. Удаляем изображение из S3 (если есть)
        if image_url:
            image_service = ImageService()  # ваш сервис
            deleted = await image_service.delete_image(image_url)
            if not deleted:
                # Логируем, но не прерываем удаление товара
                logger.warning(f"Не удалось удалить изображение из S3: {image_url}")

        # 3. Удаляем товар из БД
        deleted_product = await watch_dao.delete_by_id(product_id)
        return deleted_product

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при удалении продукта")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/orders/{orders_id}")
async def updated_orders(orders_id: int, order_data : SOrderStatus, session: SessionDep,current_user: User = Depends(require_admin),
                         ):
    try:
        logger.debug(order_data)
        order = await OrderDao(session).updated_order_by_status(orders_id, order_data)
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Order with id {orders_id} not found"
            )
        return order
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при изменении заказа")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/orders/{order_id}/cancel")
async def cancel_order_by_admin(order_id: int, cancel_data: OrderUpdated, request : Request, session: SessionDep,current_user: User = Depends(require_admin)):
    try:
        logger.debug(f"🔍 Отмена заказа {order_id}: {cancel_data}")
        now = datetime.utcnow()
        order = await OrderDao(session).get_order_by_id(order_id)
        if order is None:
            raise HTTPException(404, "Заказ не найден")

        if order.status in ("delivered", "cancelled", "returned"):
            raise HTTPException(
                400,
                f"Заказ нельзя отменить (текущий статус: {order.status})"
            )
        new_payment_status = order.payment_status
        amount = order.total_price + (order.delivery_price or 0)
        if order.payment_id:
            http_session = request.app.state.http_session
            gateway = YooKassaGateway(http_session)

            try:
                # Узнаём реальный статус платежа в ЮKassa
                payment = await gateway.get_payment(order.payment_id)
                payment_status = payment.get("status")
                logger.warning(f"in cancel {payment_status, order.payment_id}")
                # ДЛЯ двухстадийных платежей
                if payment_status == "waiting_for_capture":
                    await gateway.cancel_payment(order.payment_id)
                    logger.info("✅ Платёж %s отменён в ЮKassa", order.payment_id)
                    new_payment_status = "fail ed"
                elif payment_status == "pending":
                    # ✅ НЕ отменяем — ЮKassa не даст
                    logger.info("Платёж %s в статусе pending — отмена невозможна", order.payment_id)
                    new_payment_status = "failed"
                elif payment_status == "succeeded":
                    # Деньги уже списаны — ВОЗВРАЩАЕМ
                    # ДЛЯ ЧАСТИЧНОГО ВОЗВРАТА БЕЗ ДОСТАВКИ
                    # Да, всё верно. Если вы хотите вернуть деньги только за часть товаров из заказа, это частичный возврат. В запросе к ЮKassa вы должны:
                    # Указать сумму возврата в поле amount (она будет меньше суммы исходного платежа).
                    # Передать объект receipt с данными именно тех товаров, которые вы возвращаете.

                    # refund_amount = order.total_price  # сумма товаров
                    #
                    # receipt_items = [
                    #     {
                    #         "description": item.product_name,
                    #         "quantity": item.quantity,
                    #         "amount": {"value": f"{float(item.price):.2f}", "currency": "RUB"},
                    #         "vat_code": 1,  # тот же, что и при оплате
                    #     }
                    #     for item in order.items
                    # ]
                    # receipt = {
                    #     "customer": {"email": order.customer_email},
                    #     "items": receipt_items,
                    # }
                    await gateway.create_refund(
                        payment_id=order.payment_id,
                        amount=amount,
                        # receipt=receipt
                    )
                    logger.info("✅ Возврат для платежа %s инициирован", order.payment_id)
                    new_payment_status = "refunded"

                elif payment_status == "canceled":
                    # Платёж уже отменён — ничего не делаем
                    new_payment_status = "failed"

            except HTTPException:
                raise
            except Exception as e:
                logger.error("❌ Ошибка работы с платежом %s: %s", order.payment_id, e)
                raise HTTPException(
                    500,
                    f"Не удалось обработать платёж: {str(e)}")

                # ===== 2. Обновляем заказ =====
        data = SOrderUpdated(
            payment_status=new_payment_status,
            status="cancelled",
            cancel_reason=cancel_data.cancel_reason,
            cancelled_by=current_user.role,
            cancelled_at=now,
        )
        order_reduce = await OrderDao(session).cancel_order(order_id, data, order.items)

        if not order_reduce:
            raise HTTPException(404, "Заказ не найден или нельзя отменить")

        logger.info("✅ Заказ %s отменён", order_id)
        return {
            "success": True,
            "message": "Заказ отменён",
        }
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка получения заказов пользователя %s", current_user.id)
        raise HTTPException(500, "Внутренняя ошибка")

@router.get("/orders")
async def get_orders(session: SessionDep,current_user: User = Depends(require_admin), status_order: Optional[str] = None):
    try:
        dao = await OrderDao(session).get_all_order_by_status(status_order)
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении заказа администратором")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )
