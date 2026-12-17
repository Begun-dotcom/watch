from typing import List, Any

from fastapi import HTTPException, UploadFile
from loguru import logger
from pydantic import BaseModel
from sqlalchemy import select, update, func, delete, and_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import selectinload, joinedload
from starlette import status

from src.api.service.services import ImageService
from src.dao.basedao import BaseDao
from src.dao.models import Watch, Gender, Country, Style, Mechanism, Brand, User, Cart, CartItem, Order
from src.api.schemas.schemas import PaymentStatus


class WatchDao(BaseDao):
    model = Watch

    async def get_watch_gender_filter(self, filters: BaseModel, page: int = 1, limit: int = 4):
        try:
            filter_dict = filters.model_dump(exclude_unset=True) if filters else {}
            gender_name = filter_dict.get("name")
            offset = (page - 1) * limit

            # Базовый запрос (без пагинации) — для count и для данных
            base = (
                select(self.model)
                .where(self.model.is_active == True)
            )

            # Фильтр по гендеру — только если задан и не "Все"
            if gender_name and gender_name != "all":
                base = base.join(self.model.gender).where(Gender.name == gender_name)

            # Общее количество (для totalPages на фронте)
            count_query = select(func.count()).select_from(base.subquery())
            total = await self._session.scalar(count_query)

            # Данные с пагинацией
            query = (
                base
                .options(
                    joinedload(self.model.brand),
                    joinedload(self.model.gender),
                    joinedload(self.model.country),
                    joinedload(self.model.style),
                    joinedload(self.model.mechanism),
                )
                .order_by(self.model.created.desc())
                .offset(offset)
                .limit(limit)
            )
            result = await self._session.execute(query)
            items = result.unique().scalars().all()

            logger.info(
                "Данные из %s получены. page=%s, limit=%s, total=%s",
                self.model.__name__, page, limit, total,
            )

            return {"items": items, "total": total}

        except SQLAlchemyError:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных")
        except Exception:
            logger.exception("Ошибка получения из таблицы %s", self.model)
            raise

    async def get_product_by_id_and_delete(self, filters: BaseModel):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)
            query = select(self.model).filter_by(**filter_dict)
            result = await self._session.execute(query)
            product = result.scalar_one_or_none()  # ← Получаем объект!
            if not product:
                return None

                # 2. Сохраняем данные для ответа и удаления
            image_url = product.image_url
            # 3. Удаляем изображение из S3 (если есть)
            image_service = ImageService()
            image_deleted = await image_service.delete_image(image_url)

            if image_url and not image_deleted:
                # Логируем, но не прерываем удаление из БД
                logger.warning(f"Не удалось удалить изображение для продукта {product_id}: {image_url}")

            await self._session.delete(product)


            return product

        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка удаления продукта")
            raise

    async def get_watches_with_filters(self, filters: BaseModel):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)

            # ===== 1. Базовый запрос с фильтрами (один для count и data) =====
            base = select(self.model).where(self.model.is_active == True)

            # Бренд
            if filter_dict.get("brand"):
                base = base.join(self.model.brand).where(
                    Brand.name.ilike(f"%{filter_dict['brand']}%")
                )
            # Механизм
            if filter_dict.get("mechanism"):
                base = base.join(self.model.mechanism).where(
                    Mechanism.name.ilike(f"%{filter_dict['mechanism']}%")
                )
            # Страна
            if filter_dict.get("country"):
                base = base.join(self.model.country).where(
                    Country.name.ilike(f"%{filter_dict['country']}%")
                )
            # Стиль
            if filter_dict.get("style"):
                base = base.join(self.model.style).where(
                    Style.name.ilike(f"%{filter_dict['style']}%")
                )
            # Пол
            if filter_dict.get("gender"):
                base = base.join(self.model.gender).where(
                    Gender.name.ilike(f"%{filter_dict['gender']}%")
                )
            # Цена
            if filter_dict.get("price_min") is not None:
                base = base.where(self.model.price >= filter_dict["price_min"])
            if filter_dict.get("price_max") is not None:
                base = base.where(self.model.price <= filter_dict["price_max"])

            # ===== 2. Сортировка =====
            sort = filter_dict.get("sort", "new")
            if sort == "price_asc":
                base = base.order_by(self.model.price.asc())
            elif sort == "price_desc":
                base = base.order_by(self.model.price.desc())
            elif sort == "popular":
                base = base.order_by(self.model.is_top.desc(), self.model.created.desc())
            else:  # "new" (по умолчанию)
                base = base.order_by(self.model.created.desc())

            # ===== 3. Общее количество (из base.subquery — без JOIN-дублей) =====
            count_query = select(func.count()).select_from(base.subquery())
            total = await self._session.scalar(count_query) or 0

            # ===== 4. Пагинация + joinedload =====
            offset = filter_dict.get("offset", 0)
            limit = filter_dict.get("limit", 15)

            query = (
                base
                .options(
                    joinedload(self.model.brand),
                    joinedload(self.model.mechanism),
                    joinedload(self.model.style),
                    joinedload(self.model.country),
                    joinedload(self.model.gender),
                )
                .offset(offset)
                .limit(limit)
            )

            result = await self._session.execute(query)
            watches = result.unique().scalars().all()

            # ===== 5. Преобразование в словари =====
            products = []
            for w in watches:
                products.append({
                    "id": w.id,
                    "model": w.model,
                    "price": w.price,
                    "brand": w.brand.name if w.brand else None,
                    "mechanism": w.mechanism.name if w.mechanism else None,
                    "style": w.style.name if w.style else None,
                    "country": w.country.name if w.country else None,
                    "gender": w.gender.name if w.gender else None,
                    "diameter": w.diameter,
                    "water_resistance": w.water_resistance,
                    "image_url": w.image_url,
                    "stock": w.stock,
                    "description": w.description,
                    "is_top": w.is_top,
                    "is_active": w.is_active,
                })

            return {
                "products": products,
                "total": total,
                "offset": offset,
                "limit": limit,
                "has_more": offset + limit < total,
            }

        except SQLAlchemyError:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных")
        except Exception:
            logger.exception("Ошибка фильтрации")
            raise

    async def get_watch_by_id(self, filters: BaseModel):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)
            query = (
                select(self.model)
                .options(
                    joinedload(Watch.brand),
                    joinedload(Watch.gender),
                    joinedload(Watch.country),
                    joinedload(Watch.style),
                    joinedload(Watch.mechanism),
                )
                .join(Watch.gender)  # ← JOIN с таблицей gender
                .where(self.model.id == filter_dict["id"])

            )
            result = await self._session.execute(query)
            logger.info(f"Данные из {self.model.__name__} получены успешно")
            return result.scalar_one_or_none()
        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка получения из таблицы {self.model}")
            raise

    async def delete_watch_by_id(self, filters: BaseModel):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)
            query = delete(self.model).filter_by(**filter_dict)
            await self._session.execute(query)
            logger.info(f"Данные из {self.model.__name__} удалены успешно")
            return {
                "id": filter_dict["id"],
                "success": True
            }
        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"❌ Ошибка удаления из таблицы {self.model}")
            raise

    async def update_product_by_id(self, product_id: int, data : dict, image: UploadFile = None):
        try:
            query = select(self.model).where(self.model.id == product_id)
            result = await self._session.execute(query)
            product = result.scalar_one_or_none()
            if not product:
                return None
            logger.debug(f"Данные товар{product.model}, айди{product_id}, изображение {product.image_url}")
            data["image_url"] = product.image_url
            if image:
                image_service = ImageService()
                if product.image_url:
                    await image_service.delete_image(product.image_url)

                # Загружаем новое изображение
                image_url = await image_service.upload_product_image(image, product.brand_id)
                if image_url:
                    data["image_url"] = image_url
            # 2. Сохраняем старые данные для ответа (как в удалении)
            query = update(self.model).where(self.model.id == product_id).values(**data)
            await self._session.execute(query)
            refreshed = await self._session.get(self.model, product_id)

            # 6. Возвращаем результат (как в удалении)
            logger.info(f"Данные продукта с id {refreshed.id} обновлены успешно")
            return {
                "id": refreshed.id,
                "created": str(refreshed.created),
                "success": True
            }

        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка обновления продукта ID {product_id}")
            raise

    async def get_new_watches(self, filters: BaseModel, page: int = 1, limit: int = 4):
        try:
            filter_dict = filters.model_dump(exclude_unset=True) if filters else {}
            gender_name = filter_dict.get("name")
            offset = (page - 1) * limit

            # Базовый запрос (без пагинации) — для count и для данных
            base = (
                select(self.model)
                .where(self.model.is_active == True)
            )

            # Фильтр по гендеру — только если задан и не "Все"
            if gender_name and gender_name != "all":
                base = base.join(self.model.gender).where(Gender.name == gender_name)

            # Общее количество (для totalPages на фронте)
            count_query = select(func.count()).select_from(base.subquery())
            total = await self._session.scalar(count_query)

            # Данные с пагинацией
            query = (
                base
                .options(
                    joinedload(self.model.brand),
                    joinedload(self.model.gender),
                    joinedload(self.model.country),
                    joinedload(self.model.style),
                    joinedload(self.model.mechanism),
                )
                .order_by(self.model.created.desc())
                .offset(offset)
                .limit(limit)
            )
            result = await self._session.execute(query)
            items = result.unique().scalars().all()

            logger.info(
                "Данные из %s получены. page=%s, limit=%s, total=%s",
                self.model.__name__, page, limit, total,
            )

            return {"items": items, "total": total}

        except SQLAlchemyError:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных")
        except Exception:
            logger.exception("Ошибка получения из таблицы %s", self.model)
            raise

class BrandDao(BaseDao):
    model = Brand

class MechanismDao(BaseDao):
    model = Mechanism

class StyleDao(BaseDao):
    model = Style

class CountryDao(BaseDao):
    model = Country

class GenderDao(BaseDao):
    model = Gender



class OrderDao(BaseDao):
    model = Order

    async def get_order_by_user_id(self, user_id : int):
        try:
            query = select(self.model).options(selectinload(self.model.items)).where(self.model.user_id == user_id)
            result = await self._session.execute(query)
            return result.scalars().all()
        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception("Ошибка получения из таблицы %s", self.model.__name__)
            raise

    async def get_order_by_id(self, order_id: int):
        try:
            query = select(self.model).options(selectinload(self.model.items)).where(self.model.id == order_id)
            result = await self._session.execute(query)
            order = result.scalar_one_or_none()
            return order
        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception("Ошибка получения из таблицы %s", self.model.__name__)
            raise

    async def mark_order_paid_by_payment_id(self, payment_id: str) -> Order | None:
        try:
            query = (
                select(self.model)
                .options(selectinload(self.model.items))
                .where(self.model.payment_id == payment_id)
            )
            result = await self._session.execute(query)
            order = result.scalar_one_or_none()

            if order is None:
                return None

            # ✅ status — строка, сравниваем со строкой
            if order.status == PaymentStatus.CANCELLED:
                logger.warning("Платёж %s для отменённого заказа %s", payment_id, order.id)
                return None

            if order.payment_status == PaymentStatus.PAID:
                return order

            order.payment_status = PaymentStatus.PAID
            order.reserved_until = None

            for item in order.items:
                query_in_watch = select(Watch).where(Watch.id == item.watch_id)
                result = await self._session.execute(query_in_watch)
                watch = result.scalar_one_or_none()

                if not watch:
                    raise HTTPException(400, f"Товар с ID {item.watch_id} не найден")

                if watch.stock >= item.quantity:
                    watch.stock -= item.quantity
                if watch.reserved >= item.quantity:
                    watch.reserved -= item.quantity
                else:
                    logger.error(
                        "Аномалия: watch=%s reserved=%s < quantity=%s (order=%s)",
                        watch.id, watch.reserved, item.quantity, order.id,
                    )

            logger.info("Заказ оплачен, товары списаны %s", order.id)
            return order

        except HTTPException:
            raise
        except SQLAlchemyError:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных")
        except Exception:
            logger.exception("Неожиданная ошибка при обработке платежа")
            raise



    async def get_all_order_by_status(self, status_order : str):
        try:
            query = select(self.model)
            if status_order:
                query = query.where(self.model.status == status_order)
            query = query.options(
                selectinload(self.model.items)
            )
            result = await self._session.execute(query)
            orders = result.scalars().all()
            logger.info(f"✅ Найдено заказов: {len(orders)}")
            return orders

        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка получения заказов")
            raise

    async def updated_order_by_status(self, order_id : int, filters: BaseModel):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)
            query = select(self.model).where(self.model.id == order_id)
            result = await self._session.execute(query)
            order = result.scalar_one_or_none()
            if not order:
                return None
            query = update(self.model).where(self.model.id == order_id).values(**filter_dict)
            await self._session.execute(query)
            logger.info(f"✅ Статус обновлен успешно")
            return {
                "success": True

            }

        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка обновления заказов")
            raise

    async def cancel_order(self, order_id : int, filters: BaseModel, items : List):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)
            logger.debug(items)
            logger.debug(filter_dict)
            query = select(self.model).where(self.model.id == order_id)
            result = await self._session.execute(query)
            order = result.scalar_one_or_none()
            if not order:
                return None
            logger.debug(f"Данные заказа {order.id}")
            query = update(self.model).where(self.model.id == order_id).values(**filter_dict)
            await self._session.execute(query)
            for item in items:
                logger.debug(item.watch_id)
                query = select(Watch).where(Watch.id == item.watch_id)
                result = await self._session.execute(query)
                order = result.scalar_one_or_none()
                order.stock += item.quantity
            logger.info(f"✅ Статус обновлен успешно")
            return True




        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка отмены заказов")
            raise

    async def get_order_by_payment_id(self, payment_id: str) -> Order | None:
        """
        Находит заказ по ID платежа в ЮKassa.
        Нужен в вебхуке: если заказ отменён, а платёж succeeded — вернуть деньги.
        """
        try:
            stmt = (
                select(self.model)
                .options(selectinload(self.model.items))
                .where(self.model.payment_id == payment_id)
            )
            result = await self._session.execute(stmt)
            return result.scalar_one_or_none()

        except SQLAlchemyError:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных")
        except Exception:
            logger.exception("Ошибка получения заказа по payment_id=%s", payment_id)
            raise


class CartItemDao(BaseDao):
    model = CartItem

    async def add_watch_to_cart(self, watch_id: int, quantity: int, price: float, current_user: int):
        try:
            # 1. Проверяем, существует ли товар
            watch_query = select(Watch).where(
                Watch.id == watch_id,
                Watch.is_active == True
            )
            watch_result = await self._session.execute(watch_query)
            watch = watch_result.scalar_one_or_none()

            if not watch:
                return {
                    "success": False,
                    "error": "Товар не найден или неактивен"
                }

            # 2. Проверяем наличие на складе
            if watch.stock < quantity:
                return {
                    "success": False,
                    "error": f"Недостаточно товара на складе. Доступно: {watch.stock}"
                }

            # 3. Находим корзину пользователя
            cart_query = select(Cart).where(Cart.user_id == current_user)
            cart_result = await self._session.execute(cart_query)
            cart = cart_result.scalar_one_or_none()

            # 4. Если корзины нет — создаём
            if not cart:
                cart = Cart(user_id=current_user)
                self._session.add(cart)
                await self._session.flush()  # Получаем ID корзины

            # 5. Проверяем, есть ли уже такой товар в корзине
            item_query = select(self.model).where(
                self.model.cart_id == cart.id,
                self.model.watch_id == watch_id
            )
            item_result = await self._session.execute(item_query)
            existing_item = item_result.scalar_one_or_none()
            max_quantity = watch.stock
            # 6. Если товар уже есть — увеличиваем количество
            if existing_item:
                # Проверяем, не превысит ли новое количество склад

                if watch.stock < existing_item.quantity + quantity:
                    return {
                        "success": False,
                        "error": f"Недостаточно товара на складе. Доступно: {watch.stock}, в корзине: {existing_item.quantity}"
                    }

                existing_item.quantity += quantity
                data = {
                    "success": True,
                    "message": "Количество товара обновлено",
                    "item_id": existing_item.id,
                    "watch_id": watch_id,
                    "max_quantity": max_quantity,
                    "price": existing_item.price,
                    "action": "updated"
                }
                return data

            # 7. Если товара нет — добавляем новый
            else:
                # Если цена не передана, берём из товара
                if price is None:
                    price = watch.price

                cart_item = self.model(
                    cart_id=cart.id,
                    watch_id=watch_id,
                    quantity=quantity,
                    price=price
                )
                self._session.add(cart_item)
                data_2 = {
                    "success": True,
                    "message": "Товар добавлен в корзину",
                    "item_id": cart_item.id,
                    "watch_id": watch_id,
                    "quantity": quantity,
                    "max_quantity": max_quantity,
                    "price": price,
                    "action": "added"
                }
                return data_2


        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка добавления данных в {self.model.__name__}")
            raise

    async def delete_watch_in_cart(self, item_id: int, current_user: int):
        try:
            # 1. Находим CartItem
            query = select(self.model).where(
                self.model.watch_id == item_id,
                self.model.cart.has(Cart.user_id == current_user)
            ).options(
                selectinload(self.model.cart),  # ← загружаем cart
                selectinload(self.model.watch).selectinload(Watch.brand)
            )
            result = await self._session.execute(query)
            cart_item = result.unique().scalar_one_or_none()

            if cart_item is None:
                return None

            # 2. Получаем данные для ответа
            watch = cart_item.watch
            watch_data = {
                "id": watch.id,
                "price": watch.price,
                "model": watch.model,
                "brand": watch.brand.name if watch.brand else None,
            }

            # 3. Получаем корзину, к которой принадлежит товар
            cart = cart_item.cart
            # 4. Удаляем товар из корзины
            await self._session.delete(cart_item)

            # 5. ✅ Проверяем, остались ли товары в корзине
            remaining_items_query = select(self.model).where(self.model.cart_id == cart.id)
            remaining_result = await self._session.execute(remaining_items_query)
            remaining_items = remaining_result.scalars().all()

            # 6. ✅ Если товаров больше нет — удаляем саму корзину
            if not remaining_items:
                await self._session.delete(cart)
                logger.info(f"Корзина пользователя {current_user} удалена (пуста)")

            return watch_data


        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка удаления данных")
            raise

    async def updated_watch_in_cart(self, item_id: int, current_user: int, quantity : int):
        try:
            query = select(self.model).where(
                self.model.watch_id == item_id,
                self.model.cart.has(Cart.user_id == current_user)
            ).options(selectinload(self.model.watch).selectinload(Watch.brand))

            result = await self._session.execute(query)
            cart_item = result.scalar_one_or_none()
            if cart_item is None:
                return None
            # 2. Проверяем наличие на складе
            watch = cart_item.watch
            if watch.stock < quantity:
                return {
                    "success": False,
                    "error": "stock_error",
                    "message": f"Недостаточно товара на складе. Доступно: {watch.stock}",
                    "stock": watch.stock,
                    "requested": quantity
                }

            # 3. Обновляем количество
            cart_item.quantity = quantity
            data = {
                "success": True,
                "message": "Количество обновлено",
                "item_id": item_id,
                "watch_id": cart_item.watch_id,
                "quantity": quantity,
                "max_quantity": watch.stock,
                "price": cart_item.price,
                "watch": {
                    "id": watch.id,
                    "model": watch.model,
                    "brand": watch.brand.name if watch.brand else None,
                    "price": watch.price
                } if watch else None
            }
            logger.info(f"Количество товара {item_id} обновлено до {quantity}")
            return data


        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.error(f"Ошибка удаления данных из {self.model.__name__}:")
            raise

class CartDao(BaseDao):
    model = Cart

    async def cart_sync(self, cart_items: List[Any], user_id: int) -> dict:
        """
        Синхронизация корзины пользователя с проверкой товаров (ОБЪЕДИНЕНИЕ)
        """
        try:
            valid_items = []
            removed_items = []
            out_of_stock = []

            # Проверяем каждый товар из локальной корзины
            for item in cart_items:
                query = select(Watch).where(
                    and_(
                        Watch.id == item.id,
                        Watch.is_active == True
                    )
                )
                result = await self._session.execute(query)
                watch = result.scalar_one_or_none()

                if not watch:
                    removed_items.append(item.id)
                    continue

                if watch.stock < item.quantity:
                    out_of_stock.append({
                        "id": watch.id,
                        "name": watch.model,
                        "available": watch.stock,
                        "requested": item.quantity
                    })
                    # Если товара меньше, чем нужно — берём сколько есть
                    quantity = min(item.quantity, watch.stock)
                    if quantity <= 0:
                        continue
                else:
                    quantity = item.quantity

                valid_items.append({
                    "product_id": watch.id,
                    "quantity": quantity,
                    "price": watch.price
                })

            if not valid_items and (removed_items or out_of_stock):
                return {
                    "message": "Некоторые товары недоступны",
                    "removed_items": removed_items,
                    "out_of_stock": out_of_stock,
                    "valid_items": []
                }

            if valid_items:
                # 1. Находим корзину пользователя
                query = select(Cart).where(Cart.user_id == user_id)
                result = await self._session.execute(query)
                cart = result.scalar_one_or_none()

                if not cart:
                    cart = Cart(user_id=user_id)
                    self._session.add(cart)
                    await self._session.flush()

                # 2. Получаем существующие товары в корзине
                existing_items_query = select(CartItem).where(CartItem.cart_id == cart.id)
                existing_result = await self._session.execute(existing_items_query)
                existing_items = existing_result.scalars().all()

                # 3. Создаём словарь существующих товаров {watch_id: CartItem}
                existing_dict = {item.watch_id: item for item in existing_items}

                # 4. ✅ ОБЪЕДИНЯЕМ: добавляем новые товары или увеличиваем количество существующих
                for valid_item in valid_items:
                    watch_id = valid_item["product_id"]
                    quantity = valid_item["quantity"]
                    price = valid_item["price"]

                    if watch_id in existing_dict:
                        # ✅ Товар уже есть — увеличиваем количество, НЕ заменяем
                        existing_item = existing_dict[watch_id]
                        existing_item.quantity += quantity  # ← суммируем!
                        # existing_item.price = price  # опционально: обновить цену
                    else:
                        # ✅ Новый товар — добавляем
                        new_item = CartItem(
                            cart_id=cart.id,
                            watch_id=watch_id,
                            quantity=quantity,
                            price=price
                        )
                        self._session.add(new_item)

                # 5. ❌ НЕ УДАЛЯЕМ старые товары! Они остаются в корзине



            return {
                "message": "Корзина объединена",
                "valid_items": valid_items,
                "removed_items": removed_items,
                "out_of_stock": out_of_stock,
                "total_items": len(valid_items)
            }

        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в cart_sync")
            raise RuntimeError(f"Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка синхронизации корзины")
            raise


    async def get_cart_by_user_id(self, user_id: int):
        try:
            # 1. Находим корзину пользователя
            query = select(Cart).where(Cart.user_id == user_id)
            result = await self._session.execute(query)
            cart = result.scalar_one_or_none()

            if not cart:
                return {
                    "cart_id": None,
                    "user_id": user_id,
                    "items": [],
                    "total_items": 0,
                    "total_price": 0.0
                }

            # 2. ✅ Получаем товары в корзине с ПРЕДВАРИТЕЛЬНОЙ ЗАГРУЗКОЙ связанных данных
            items_query = (
                select(CartItem)
                .where(CartItem.cart_id == cart.id)
                .options(
                    selectinload(CartItem.watch)  # ← Загружаем объект Watch
                    .selectinload(Watch.brand)  # ← Загружаем объект Brand внутри Watch
                )
            )
            items_result = await self._session.execute(items_query)
            items = items_result.scalars().all()

            # 3. Формируем ответ (все данные уже загружены)
            items_list = []
            total_price = 0.0
            for item in items:
                # Теперь watch и watch.brand уже доступны без дополнительного запроса
                watch = item.watch
                item_data = {
                    "id": item.id,
                    "watch_id": item.watch_id,
                    "quantity": item.quantity,
                    "price": item.price,
                    "max_quantity": watch.stock,
                    "watch": {
                        "id": watch.id if watch else None,
                        "model": watch.model if watch else None,
                        "brand": watch.brand.name if watch and watch.brand else None,
                        "image_url": watch.image_url if watch else None,
                    } if watch else None
                }
                items_list.append(item_data)
                total_price += item.price * item.quantity

            logger.info(f"Корзина пользователя {user_id} получена, товаров: {len(items_list)}")
            return {
                "cart_id": cart.id,
                "user_id": user_id,
                "items": items_list,
                "total_items": len(items_list),
                "total_price": total_price
            }
        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка получения корзины:")
            raise

    async def clear_cart(self, user_id: int):
        try:
            query = select(self.model).where(self.model.user_id == user_id)
            result = await self._session.execute(query)
            cart = result.scalar_one_or_none()

            if cart is None:
                return False

            await self._session.delete(cart)
            return True


        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка очистки корзины")
            raise



class UserDao(BaseDao):
    model = User

    async def get_user_by_name(self, filters: BaseModel | None = None):
        try:
            filter_dict = filters.model_dump(exclude_unset=True) if filters else {}
            query = select(self.model).filter_by(**filter_dict)
            result = await self._session.execute(query)
            logger.info(f"Данные из {self.model.__name__} с параметрами {filters} получены успешно")
            return result.scalar_one_or_none()
        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка получения данных из {self.model.__name__}")
            raise



    async def get_user_by_email(self, filters: BaseModel | None = None):
        try:
            filter_dict = filters.model_dump(exclude_unset=True) if filters else {}
            query = select(self.model).filter_by(**filter_dict)
            result = await self._session.execute(query)
            logger.info(f"Данные из {self.model.__name__} с параметрами {filters} получены успешно")
            return result.scalar_one_or_none()
        except SQLAlchemyError as e:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка получения данных из {self.model.__name__}")
            raise

    async def create_user(self, filters: BaseModel | None = None):
        try:
            filter_dict = filters.model_dump(exclude_unset=True) if filters else {}

            # 1. Создаём объект (не add)
            user = self.model(**filter_dict)

            # 2. Добавляем в сессию
            self._session.add(user)

            # 3. flush — отправляет INSERT в БД, заполняет id (без commit)
            await self._session.flush()

            logger.info("Данные в %s добавлены успешно. ID: %s", self.model.__name__, user.id)

            # 4. Возвращаем id (или объект целиком)
            return user.id  # или return user

        except SQLAlchemyError:
            logger.exception("Ошибка SQLAlchemy в %s", self.model.__name__)
            raise RuntimeError("Ошибка при работе с базой данных")
        except Exception:
            logger.exception("Ошибка добавления в таблицу %s", self.model)
            raise





