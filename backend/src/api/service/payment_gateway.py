import uuid
from base64 import b64encode
from fastapi import HTTPException
from loguru import logger
from src.config import setting
import aiohttp

class YooKassaGateway:
    def __init__(self, session: aiohttp.ClientSession):
        self.base_url = setting.YOOKASSA_BASE_URL
        self.session = session
        # Basic Auth заголовок формируем один раз
        auth_str = f"{setting.YOOKASSA_SHOP_ID}:{setting.YOOKASSA_SECRET_KEY}"
        self.auth_header = b64encode(auth_str.encode()).decode()

    def _headers(self, idempotence_key: str | None = None) -> dict:
        """Общие заголовки для всех запросов."""
        headers = {
            "Authorization": f"Basic {self.auth_header}",
            "Content-Type": "application/json",
        }
        if idempotence_key:
            headers["Idempotence-Key"] = idempotence_key
        return headers

    async def cancel_payment(self, payment_id: str) -> dict:
        """Отмена платежа в ЮKassa (pending / waiting_for_capture)."""
        idempotence_key = str(uuid.uuid4())

        async with self.session.post(
                f"{self.base_url}/payments/{payment_id}/cancel",
                headers=self._headers(idempotence_key),
                timeout=15,
        ) as response:
            data = await response.json()
            logger.warning(data)
            if response.status not in (200, 201):
                logger.error("ЮKassa cancel error: status=%s, body=%s", response.status, data)
                raise HTTPException(400, f"Не удалось отменить платёж: {data.get('description', '')}")
            return data

    async def create_payment(
        self,
        amount: float,
        order_id: int,
        description: str,
        return_url: str,
        customer_email: str,
        items: list[dict],
        delivery_price: float = 0,  # ← добавьте эту строку
    ) -> dict:
        idempotence_key = str(uuid.uuid4())

        # Формируем items для чека (словари, не ORM)
        receipt_items = [
            {
                "description": item["product_name"],
                "quantity": item["quantity"],
                "amount": {
                    "value": f"{float(item['price'] or 0):.2f}",
                    "currency": "RUB",
                },
                "vat_code": 1,  # без НДС (УСН/патент)
                "payment_mode": "full_payment",
                "payment_subject": "commodity",
            }
            for item in items
        ]

        logger.debug(f"in func {receipt_items}")

        if delivery_price > 0:
            receipt_items.append({
                "description": "Доставка",
                "quantity": 1,
                "amount": {"value": f"{float(delivery_price):.2f}", "currency": "RUB"},
                "vat_code": 1,  # тот же, что и для товаров
                "payment_mode": "full_payment",
                "payment_subject": "service",  # ← для услуги
            })

        payload = {
            "amount": {"value": f"{amount:.2f}", "currency": "RUB"},
            "confirmation": {"type": "redirect", "return_url": return_url},
            "capture": True,
            "description": description,
            "metadata": {"order_id": order_id},
            "receipt": {
                "customer": {"email": customer_email},
                "items": receipt_items,
            },
        }
        # Пример
        # in payload
        # {'amount': {'value': '1132.00', 'currency': 'RUB'},
        #  'confirmation': {'type': 'redirect', 'return_url': 'http://localhost:5173/order-confirmation/286'},
        #  'capture': True,
        #  'description': 'Оплата заказа #ORD-20261208-4020',
        #  'metadata': {'order_id': 286},
        #  'receipt':
        #       {'customer': {'email': 'Dsorokin@yandex.ru'},
        #       'items': [
            #      {'description': '452', 'quantity': 1, 'amount': {'value': '563.00', 'currency': 'RUB'}, 'vat_code': 1,
            #       'payment_mode': 'full_payment', 'payment_subject': 'commodity'},
            #      {'description': 'ц', 'quantity': 3, 'amount': {'value': '23.00', 'currency': 'RUB'}, 'vat_code': 1,
            #       'payment_mode': 'full_payment', 'payment_subject': 'commodity'},
            #      {'description': 'Доставка', 'quantity': 1, 'amount': {'value': '500.00', 'currency': 'RUB'}, 'vat_code': 1,
            #       'payment_mode': 'full_payment', 'payment_subject': 'service'}]}}



        try:
            async with self.session.post(f"{self.base_url}/payments",json=payload,headers=self._headers(idempotence_key),timeout=15,
            ) as response:
                data = await response.json()

                if response.status not in (200, 201):
                    logger.error("ЮKassa create_payment error: status=%s, body=%s", response.status, data)
                    # 4xx — наша ошибка (неверные данные), 5xx — ошибка ЮKassa
                    if 400 <= response.status < 500:
                        raise HTTPException(400, f"Ошибка платёжных данных: {data.get('description', '')}")
                    raise HTTPException(502, "Платёжный сервис вернул ошибку")

                return {
                    "id": data["id"],
                    "status": data["status"],
                    "confirmation_url": data["confirmation"]["confirmation_url"],
                }

        except aiohttp.ClientError:
            logger.exception("Сетевая ошибка при создании платежа")
            raise HTTPException(503, "Платёжный сервис временно недоступен")

    async def get_payment(self, payment_id: str) -> dict:
        """
        Получает информацию о платеже из API ЮKassa.
        Возвращает словарь с полями: id, status, paid, amount и т.д.
        """
        try:
            async with self.session.get(
                f"{self.base_url}/payments/{payment_id}",
                headers=self._headers(),   # ← Authorization + Content-Type, БЕЗ Idempotence-Key
                timeout=10,
            ) as response:
                if response.status == 200:
                    return await response.json()

                body = await response.text()
                logger.error(
                    "Ошибка API ЮKassa при получении платежа %s: status=%s, body=%s",
                    payment_id, response.status, body,
                )

                if response.status == 404:
                    raise HTTPException(404, f"Платёж {payment_id} не найден в ЮKassa")

                raise HTTPException(502, f"Ошибка платёжного сервиса: {response.status}")

        except aiohttp.ClientError:
            logger.exception("Сетевая ошибка при запросе платежа %s", payment_id)
            raise HTTPException(503, "Платёжный сервис временно недоступен")

    async def create_refund(self, payment_id: str, amount: float, receipt: dict | None = None,) -> dict:
        """Создание возврата в ЮKassa."""
        idempotence_key = str(uuid.uuid4())

        payload = {
            "payment_id": payment_id,
            "amount": {"value": f"{amount:.2f}", "currency": "RUB"},
        }

        # ✅ Для полного возврата receipt НЕ добавляем
        if receipt:
            payload["receipt"] = receipt

        logger.debug(f"in refunds {payload}")

        try:
            async with self.session.post(
                f"{self.base_url}/refunds",
                json=payload,
                headers=self._headers(idempotence_key),
                timeout=15,
            ) as response:
                data = await response.json()

                if response.status not in (200, 201):
                    logger.error("ЮKassa refund error: status=%s, body=%s", response.status, data)
                    if 400 <= response.status < 500:
                        raise HTTPException(400, f"Ошибка возврата: {data.get('description', '')}")
                    raise HTTPException(502, "Платёжный сервис вернул ошибку")

                return data

        except aiohttp.ClientError:
            logger.exception("Сетевая ошибка при создании возврата")
            raise HTTPException(503, "Платёжный сервис временно недоступен")
