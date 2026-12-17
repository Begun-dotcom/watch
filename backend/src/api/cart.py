from fastapi import APIRouter, Depends, HTTPException
from loguru import logger
from starlette import status
from src.core.database import SessionDep
from src.dao.dao import CartDao, CartItemDao, WatchDao
from src.dao.models import User
from src.api.schemas.schemas import CartItemAdd, SWatchId, GuestCartRequest
from src.api.utils import get_current_user
from src.dao.schemas.schemas import CartQuantity

router = APIRouter(prefix="/api/cart", tags=["cart"])

@router.post("/add_item")
async def add_item_to_cart(
        cart_data: CartItemAdd,
        session: SessionDep,
        current_user: User = Depends(get_current_user)
):
    try:
        logger.info(f"Добавление товара в корзину. user_id: {current_user.id}, watch_id: {cart_data.watch_id}")
        dao = CartItemDao(session)
        user = current_user.id
        result = await dao.add_watch_to_cart(
            watch_id=cart_data.watch_id,
            quantity=cart_data.quantity,
            price=cart_data.price,
            current_user=current_user.id
        )

        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["error"]
            )
        logger.info(f"Товар в корзину добавлен успешно. user_id: {user}, watch_id: {cart_data.watch_id}")
        return result

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка добавления товара")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/items/{item_id}")
async def delete_watch_in_cart(item_id: int, session: SessionDep, current_user = Depends(get_current_user)):
    try:
        logger.info(f"Удаление товара из корзины. item_id: {item_id}, user_id: {current_user.id}")
        user = current_user.id
        # 1. Проверяем, существует ли товар в корзине пользователя
        dao = CartItemDao(session)
        result = await dao.delete_watch_in_cart(item_id, current_user.id)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Товар с ID {item_id} не найден в корзине пользователя"
            )
        logger.info(f"Товар удалён из корзины пользователя {user}")
        return result

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка удаления товара из корзины")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.put("/items/{item_id}")
async def updated_cart(item_id: int, params: CartQuantity, session: SessionDep, current_user = Depends(get_current_user)):
    try:
        if params.quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Количество должно быть больше 0"
            )

        logger.info(f"Обновление количества товара. item_id: {item_id}, quantity: {params.quantity}")

        # 1. Проверяем, существует ли товар в корзине пользователя
        result = await CartItemDao(session).updated_watch_in_cart(item_id, current_user.id, params.quantity)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Товар с ID {item_id} не найден в корзине пользователя"
            )
        if result.get("success") is False and result.get("error") == "stock_error":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=result["message"]
            )
        return result

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка обновления количества")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.delete("/clear")
async def clear_cart(
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    try:
        logger.info(f"Очистка корзины пользователя {current_user.id}")

        dao = CartDao(session)
        result = await dao.clear_cart(current_user.id)

        if not result:
            return {
                "success": False,
                "message": "Корзина уже пуста",
                "deleted_items": 0
            }

        return {
            "success": True,
            "message": "Корзина очищена",
            "deleted_items": 1
        }

    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка очистки корзины")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.get("/check")
async def check_cart_actual(session: SessionDep,current_user: User = Depends(get_current_user)
):
    try:
        cart = await CartDao(session).get_cart_by_user_id(current_user.id)

        changes = {
            "stock_corrected": [],
            "price_changed": [],
            "removed": []
        }
        old_price = ''
        old_quantity = ''

        updated_items = []
        items_to_remove = []
        for item in cart['items']:
#
            watch = await WatchDao(session).get_watch_by_id(SWatchId(id = item["watch_id"]))

            if not watch:
                changes["removed"].append({
                    "watch_id": item["watch_id"],
                    "name": item["watch"]["model"] or "Unknown",
                    "message": f"Товар больше не доступен"
                })
                items_to_remove.append(item)  # ← Собираем для удаления
                continue

                # Проверяем количество
            if item["quantity"] > watch.stock:
                old_quantity = item["quantity"]
                item["quantity"] = watch.stock
                changes["stock_corrected"].append({
                    "watch_id": watch.id,
                    "name": watch.model,
                    "old_quantity": old_quantity,
                    "new_quantity": watch.stock,
                    "message": f"Количество скорректировано до {watch.stock} шт."
                })

                # Проверяем цену
            if item["price"] != watch.price:
                old_price = item["price"]
                item["price"] = watch.price
                changes["price_changed"].append({
                    "watch_id": watch.id,
                    "name": watch.model,
                    "old_price": old_price,
                    "new_price": watch.price,
                    "message": f"Цена изменилась: {old_price} → {watch.price} ₽"
                })

                # Обновляем название товара (если изменилось)


                # Формируем обновлённый список
            updated_items.append({
                "id": item["id"],
                "watch_id": item["watch_id"],
                "quantity": item["quantity"],
                "price": item["price"],
                "old_price": old_price,
                "old_quantity":old_quantity,
                "max_quantity": watch.stock,
                # "product_name": item["brand"],
                "watch": {
                    "id": watch.id,
                    "model": watch.model,
                    "brand": watch.brand.name if watch.brand else None,
                    "image_url": watch.image_url,
                    "stock": watch.stock
                }
            })

        for item in items_to_remove:
            await session.delete(item)

            # 4. Сохраняем изменения
        return {
            "success": True,
            "cart": {
                "id": cart["cart_id"],
                "user_id": cart["user_id"],
                "items": updated_items,
                "total_items": len(updated_items),
                "total_price": sum(item["price"] * item["quantity"] for item in updated_items)
            },
            "changes": changes
        }

    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка проверки корзины")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Внутренняя ошибка сервера. Попробуйте позже."
        )


@router.post("/check-guest")
async def check_cart_guest(request: GuestCartRequest,session: SessionDep,):
    try:
        changes = {
            "stock_corrected": [],
            "price_changed": [],
            "removed": []
        }

        updated_items = []

        # ✅ Проходим по товарам из запроса
        for item in request.items:
            # Получаем актуальный товар из БД
            watch = await WatchDao(session).get_watch_by_id(SWatchId(id = item.id))

            # Товара нет в БД
            if not watch:
                changes["removed"].append({
                    "watch_id": item.id,
                    "name": item.name if item.name else item.name or 'Unknown',
                    "message": "Товар больше не доступен"
                })
                continue

            # Проверяем количество
            quantity = item.quantity
            if quantity > watch.stock:
                old_quantity = quantity
                quantity = watch.stock
                changes["stock_corrected"].append({
                    "watch_id": watch.id,
                    "name": watch.model,
                    "old_quantity": old_quantity,
                    "new_quantity": watch.stock,
                    "message": f"Количество скорректировано до {watch.stock} шт."
                })

            # Проверяем цену
            price = item.price
            old_price = None
            if price != watch.price:
                old_price = price
                price = watch.price
                changes["price_changed"].append({
                    "watch_id": watch.id,
                    "name": watch.model,
                    "old_price": old_price,
                    "new_price": watch.price,
                    "message": f"Цена изменилась: {old_price} → {watch.price} ₽"
                })

            # ✅ Формируем обновлённый товар
            updated_items.append({
                "watch_id": item.id,
                "quantity": quantity,
                "price": price,
                "old_price": old_price,
                "old_quantity": changes["stock_corrected"][-1]["old_quantity"] if changes["stock_corrected"] and
                                                                                  changes["stock_corrected"][-1][
                                                                                      "watch_id"] == watch.id else None,
                "max_quantity": watch.stock,
                "name": watch.model,
                "brand": watch.brand.name if watch.brand else None,
                "image_url": watch.image_url,
                "watch": {
                    "id": watch.id,
                    "model": watch.model,
                    "brand": watch.brand.name if watch.brand else None,
                    "image_url": watch.image_url,
                    "stock": watch.stock
                }
            })

        return {
            "success": True,
            "cart": {
                "items": updated_items,
                "total_items": len(updated_items),
                "total_price": sum(item["price"] * item["quantity"] for item in updated_items)
            },
            "changes": changes
        }


    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка проверки корзины")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Внутренняя ошибка сервера. Попробуйте позже."
        )

