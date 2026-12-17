import asyncio
import smtplib
from datetime import datetime, timezone
from email.message import EmailMessage

from loguru import logger
from sqlalchemy.orm import selectinload
from src.config import setting
from src.core.database import async_session_maker
from sqlalchemy import select, update, func
from src.dao.models import Brand, Country, Style, Mechanism, Watch, Gender, Order
from src.api.schemas.schemas import PaymentStatus


import os
from sqlalchemy import select
from loguru import logger

from src.dao.models import User
from src.api.utils import get_password_hash  # ваш импорт хеширования
from src.config import setting

async def create_first_admin() -> None:
    """
    Создаёт первого администратора, если в БД ещё нет ни одного админа.
    Безопасно вызывать при каждом запуске — если админ есть, ничего не делает.
    """
    async with async_session_maker() as session:
        try:
            # Проверяем, есть ли хоть один админ
            result = await session.execute(
                select(User).where(User.role == "admin")
            )
            existing_admin = result.scalar_one_or_none()

            if existing_admin:
                logger.info("✅ Администратор уже существует, пропускаем создание")
                return

            # Данные из переменных окружения (чтобы не хардкодить пароль)
            admin_email = setting.ADMIN_EMAIL
            admin_password = setting.ADMIN_PASSWORD
            admin_name = setting.ADMIN_NAME

            # Проверяем, нет ли пользователя с таким email (на случай, если он гость)
            result = await session.execute(
                select(User).where(User.email == admin_email)
            )
            existing_user = result.scalar_one_or_none()

            if existing_user:
                # Если пользователь есть, но не админ — повышаем до админа
                existing_user.role = "admin"
                logger.info("✅ Пользователь %s повышен до администратора", admin_email)
            else:
                # Создаём нового админа
                admin = User(
                    email=admin_email,
                    name=admin_name,
                    phone="",
                    password_hash=get_password_hash(admin_password),
                    is_active=True,
                    role="admin",
                )
                session.add(admin)
                logger.info("✅ Первый администратор создан: %s", admin_email)

            await session.commit()

        except Exception:
            await session.rollback()
            logger.exception("Ошибка добавления администратора")
            raise

async def cancel_expired_orders():
    """
    Фоновая задача: находит просроченные неоплаченные заказы,
    отменяет их и снимает бронь с товаров.
    """
    async with async_session_maker() as session:
        try:
            now = datetime.now(timezone.utc)

            # 1. Находим заказы с истёкшей бронью и статусом PENDING
            stmt = (
                select(Order)
                .options(selectinload(Order.items))
                .where(
                    Order.payment_status == PaymentStatus.PENDING,
                    Order.reserved_until < now,
                )
                .with_for_update()
            )
            result = await session.execute(stmt)
            expired_orders = result.scalars().all()

            if not expired_orders:
                logger.debug("[Scheduler] Просроченных заказов нет")
                return

            # 2. Отменяем каждый заказ и снимаем бронь
            for order in expired_orders:
                order.status = "cancelled"
                order.payment_status = PaymentStatus.NOT_PAID

                for item in order.items:
                    stmt_update = (
                        update(Watch)
                        .where(Watch.id == item.watch_id)
                        .values(
                            # не уходим в минус, если reserved < quantity
                            reserved=func.greatest(
                                Watch.reserved - item.quantity, 0
                            )
                        )
                    )
                    await session.execute(stmt_update)

            await session.commit()
            logger.info(
                "[Scheduler] Отменено просроченных заказов: %s",
                len(expired_orders),
            )

        except Exception:
            await session.rollback()
            logger.exception("[Scheduler] Ошибка отмены просроченных заказов")
            raise



async def send_admin_notification(order_number: str, total: float, customer_name: str):
        smtp_host = setting.SMTP_HOST
        smtp_port = setting.SMTP_PORT
        smtp_user = setting.SMTP_USER
        smtp_password = setting.SMTP_PASSWORD
        admin_email = setting.ADMIN_EMAIL

        text = f"Новый заказ #{order_number} на сумму {total:.2f} ₽ от {customer_name}."
        html = (
            f"<html><body>"
            f"<h2>Новый заказ</h2>"
            f"<p>#{order_number}</p>"
            f"<p>Сумма: {total:.2f} ₽</p>"
            f"<p>Клиент: {customer_name}</p>"
            f"</body></html>"
        )

        msg = EmailMessage()
        msg["Subject"] = f"🛒 Новый заказ #{order_number}"
        msg["From"] = smtp_user           # ← без @yandex.ru (уже полный email)
        msg["To"] = admin_email
        msg.set_content(text)
        msg.add_alternative(html, subtype="html")

        def _send():
            try:
                with smtplib.SMTP_SSL(smtp_host, smtp_port) as server:
                    server.login(smtp_user, smtp_password)
                    server.send_message(msg)
                logger.info("✅ Уведомление админу отправлено: заказ %s", order_number)
            except Exception:
                logger.exception("❌ Ошибка отправки уведомления админу: заказ %s", order_number)
                # не пробрасываем — заказ важнее

        await asyncio.to_thread(_send)



async def create_initial_data():
    """Создание всех начальных данных для магазина часов"""
    try:
        async with async_session_maker() as session:

            # ========== 1. БРЕНДЫ ==========
            brands_data = [
                {"name": "Rolex", "logo": "/rolex.png", "description": "Швейцарская элита"},
                {"name": "Omega", "logo": "/omega.png", "description": "Космическая точность"},
                {"name": "Tag Heuer", "logo": "/tag.png", "description": "Спортивный стиль"},
                {"name": "Seiko", "logo": "/seiko.png", "description": "Японское качество"},
                {"name": "Casio", "logo": "/casio.png", "description": "Цифровые инновации"},
            ]

            brands = {}
            for brand_data in brands_data:
                result = await session.execute(
                    select(Brand).where(Brand.name == brand_data["name"])
                )
                brand = result.scalar_one_or_none()
                if not brand:
                    brand = Brand(**brand_data)
                    session.add(brand)
                    print(f"✅ Добавлен бренд: {brand_data['name']}")
                else:
                    print(f"⏩ Бренд уже существует: {brand_data['name']}")
                brands[brand_data["name"]] = brand

            await session.flush()  # Получаем ID без коммита

            # ========== 2. СТРАНЫ ==========
            countries_data = [
                {"name": "Швейцария", "code": "CH", "flag": "🇨🇭"},
                {"name": "Япония", "code": "JP", "flag": "🇯🇵"},
                {"name": "Германия", "code": "DE", "flag": "🇩🇪"},
                {"name": "США", "code": "US", "flag": "🇺🇸"},
                {"name": "Китай", "code": "CN", "flag": "🇨🇳"},
            ]

            countries = {}
            for country_data in countries_data:
                result = await session.execute(
                    select(Country).where(Country.name == country_data["name"])
                )
                country = result.scalar_one_or_none()
                if not country:
                    country = Country(**country_data)
                    session.add(country)
                    print(f"✅ Добавлена страна: {country_data['name']}")
                else:
                    print(f"⏩ Страна уже существует: {country_data['name']}")
                countries[country_data["name"]] = country

            await session.flush()

            # ========== 3. СТИЛИ ==========
            styles_data = [
                {"name": "Классические", "description": "Элегантный стиль для любых ситуаций"},
                {"name": "Спортивные", "description": "Для активного образа жизни"},
                {"name": "Дайверские", "description": "Подводные приключения"},
                {"name": "Хронографы", "description": "Точный хронометраж"},
                {"name": "Авиационные", "description": "Стиль пилотов"},
            ]

            styles = {}
            for style_data in styles_data:
                result = await session.execute(
                    select(Style).where(Style.name == style_data["name"])
                )
                style = result.scalar_one_or_none()
                if not style:
                    style = Style(**style_data)
                    session.add(style)
                    print(f"✅ Добавлен стиль: {style_data['name']}")
                else:
                    print(f"⏩ Стиль уже существует: {style_data['name']}")
                styles[style_data["name"]] = style

            await session.flush()

            # ========== 4. МЕХАНИЗМЫ ==========
            mechanisms_data = [
                {"name": "Автоматические", "description": "Самостоятельный завод"},
                {"name": "Кварцевые", "description": "Батарейка"},
                {"name": "Механические", "description": "Ручной завод"},
                {"name": "Солнечные", "description": "Энергия света"},
            ]

            mechanisms = {}
            for mechanism_data in mechanisms_data:
                result = await session.execute(
                    select(Mechanism).where(Mechanism.name == mechanism_data["name"])
                )
                mechanism = result.scalar_one_or_none()
                if not mechanism:
                    mechanism = Mechanism(**mechanism_data)
                    session.add(mechanism)
                    print(f"✅ Добавлен механизм: {mechanism_data['name']}")
                else:
                    print(f"⏩ Механизм уже существует: {mechanism_data['name']}")
                mechanisms[mechanism_data["name"]] = mechanism

            await session.flush()

            # ========== 5. ✅ ГЕНДЕРЫ ==========
            genders_data = [
                {"name": "Мужские", "description": "Для мужчин"},
                {"name": "Женские", "description": "Для женщин"},
                {"name": "Унисекс", "description": "Подходят для всех"},
            ]

            genders = {}
            for gender_data in genders_data:
                result = await session.execute(
                    select(Gender).where(Gender.name == gender_data["name"])
                )
                gender = result.scalar_one_or_none()
                if not gender:
                    gender = Gender(**gender_data)
                    session.add(gender)
                    print(f"✅ Добавлен гендер: {gender_data['name']}")
                else:
                    print(f"⏩ Гендер уже существует: {gender_data['name']}")
                genders[gender_data["name"]] = gender

            await session.flush()

            # ========== 5. ЧАСЫ ==========
            watches_data = [
                {
                    "brand_name": "Rolex",
                    "model": "Submariner Date",
                    "price": 8500.00,
                    "mechanism_name": "Автоматические",
                    "style_name": "Дайверские",
                    "country_name": "Швейцария",
                    "diameter": 41,
                    "water_resistance": 300,
                    "image_url": "https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=500",
                    "stock": 3,
                    "description": "Легендарные дайверские часы",
                    "is_top": True,
                    "gender_name": "Мужские",  # ✅ добавляем гендер
                },
                {
                    "brand_name": "Omega",
                    "model": "Speedmaster Professional",
                    "price": 6200.00,
                    "mechanism_name": "Механические",
                    "style_name": "Классические",
                    "country_name": "Швейцария",
                    "diameter": 42,
                    "water_resistance": 50,
                    "image_url": "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500",
                    "stock": 5,
                    "description": "Первые часы на Луне",
                    "is_top": True,
                    "gender_name": "Женские",  # ✅ добавляем гендер
                },
                {
                    "brand_name": "Tag Heuer",
                    "model": "Carrera",
                    "price": 4500.00,
                    "mechanism_name": "Автоматические",
                    "style_name": "Хронографы",
                    "country_name": "Швейцария",
                    "diameter": 44,
                    "water_resistance": 100,
                    "image_url": "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500",
                    "stock": 7,
                    "description": "Гоночный стиль",
                    "is_top": True,
                    "gender_name": "Мужские",  # ✅ добавляем гендер
                },
                {
                    "brand_name": "Seiko",
                    "model": "Presage",
                    "price": 1200.00,
                    "mechanism_name": "Автоматические",
                    "style_name": "Классические",
                    "country_name": "Япония",
                    "diameter": 40,
                    "water_resistance": 100,
                    "image_url": "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500",
                    "stock": 10,
                    "description": "Японская элегантность",
                    "is_top": True,
                    "gender_name": "Женские",  # ✅ добавляем гендер
                },
                {
                    "brand_name": "Casio",
                    "model": "G-Shock",
                    "price": 150.00,
                    "mechanism_name": "Кварцевые",
                    "style_name": "Спортивные",
                    "country_name": "Япония",
                    "diameter": 48,
                    "water_resistance": 200,
                    "image_url": "https://images.unsplash.com/photo-1601506521937-0120a3b9d0b0?w=500",
                    "stock": 15,
                    "description": "Ударопрочная классика",
                    "is_top": True,
                    "gender_name": "Мужские",  # ✅ добавляем гендер
                },
                {
                    "brand_name": "Rolex",
                    "model": "Daytona",
                    "price": 12000.00,
                    "mechanism_name": "Автоматические",
                    "style_name": "Хронографы",
                    "country_name": "Швейцария",
                    "diameter": 40,
                    "water_resistance": 100,
                    "image_url": "https://images.unsplash.com/photo-1585123334904-845d60e6b9a0?w=500",
                    "stock": 2,
                    "description": "Культовый хронограф",
                    "is_top": True,
                    "gender_name": "Женские",  # ✅ добавляем гендер
                },
            ]

            added_count = 0
            for watch_data in watches_data:
                # Проверяем, есть ли уже такие часы
                result = await session.execute(
                    select(Watch).where(
                        Watch.brand_id == brands[watch_data["brand_name"]].id,
                        Watch.model == watch_data["model"]
                    )
                )
                existing_watch = result.scalar_one_or_none()

                if not existing_watch:
                    # Создаём часы с реальными ID
                    watch = Watch(
                        model=watch_data["model"],
                        price=watch_data["price"],
                        diameter=watch_data["diameter"],
                        water_resistance=watch_data["water_resistance"],
                        image_url=watch_data["image_url"],
                        stock=watch_data["stock"],
                        description=watch_data["description"],
                        brand_id=brands[watch_data["brand_name"]].id,
                        style_id=styles[watch_data["style_name"]].id,
                        country_id=countries[watch_data["country_name"]].id,
                        mechanism_id=mechanisms[watch_data["mechanism_name"]].id,
                        gender_id=genders[watch_data["gender_name"]].id,
                        is_top=watch_data["is_top"]
                    )
                    session.add(watch)
                    added_count += 1
                    print(f"✅ Добавлены часы: {watch_data['brand_name']} {watch_data['model']}")
                else:
                    print(f"⏩ Часы уже существуют: {watch_data['brand_name']} {watch_data['model']}")

            print(f"✅ Успешно добавлено {added_count} новых часов!")
            print("✅ Инициализация базы данных завершена!")

    except Exception as e:
        print(f"❌ Ошибка: {e}")
        raise