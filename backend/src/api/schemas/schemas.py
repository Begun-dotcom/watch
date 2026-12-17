from datetime import datetime
import enum
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field, model_validator, ConfigDict
from sqlalchemy import Enum



class SPaymentCreate(BaseModel):
    amount: int
    order_id: int

# ORDER

class OrderUpdated(BaseModel):
    cancel_reason: Optional[str] = None
    # order_items : Optional[List] = None

class SOrderUpdated(BaseModel):
    payment_status : Optional[str] = None
    status: Optional[str] = None
    cancel_reason: Optional[str] = None
    cancelled_by: Optional[str] = None
    cancelled_at : Optional[datetime] = None

class SOrderStatus(BaseModel):
    status: Optional[str] = None
    payment_status: Optional[str] = None

class OrderStatus(str, enum.Enum):
    NEW = "new"  # Новый заказ
    PROCESSING = "processing"  # В обработке
    READY = "ready"
    SHIPPED = "shipped"  # Отправлен
    DELIVERED = "delivered"  # Доставлен
    CANCELLED = "cancelled"  # Отменён
    RETURNED = "returned"  # Возврат

# CART

class CartItemSync(BaseModel):
    id: int
    quantity: int = 1

class CartItemAdd(BaseModel):
    watch_id: int
    quantity: int
    price : float

# USER

class SUserData(BaseModel):
    username: str
    email: str
    role: str

class UserData(BaseModel):
    id: int
    username: str
    email: str
    role: str

class UserUpdatedResponse(BaseModel):
    user: SUserData

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    success: bool
    token: str
    user: UserData          # ← вложенный объект user
    expires_at: str

    class Config:
        from_attributes = True

class UserUpdated(BaseModel):
    name: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class SUserName(BaseModel):
    name: str

class SUserAll(SUserName):
    email : EmailStr
    password_hash : str
    name : str
    role : str

class SUserEmail(BaseModel):
    email: EmailStr

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str

# WATCH

class SNewProductCat(BaseModel):
    name: str
    description: str
    is_active: bool

class CreateProductResponse(BaseModel):
    id: int
    created: str
    success: bool

    class Config:
        from_attributes = True

class SWatchId(BaseModel):
    id: int

class ProductCreate(BaseModel):
    model: str
    price: float
    brand_id: int
    style_id:int
    country_id: int
    mechanism_id: Optional[int] = None
    gender_id: int
    diameter: Optional[int] = None
    water_resistance: Optional[int] = None
    image_url: Optional[str] = None
    description: Optional[str] = None
    stock: int = 0
    is_top: bool = False
    is_active:bool = True

class ProductUpdate(BaseModel):
    model: Optional[str] = None
    price: Optional[float] = None
    brand_id: Optional[int] = None
    category_id: Optional[int] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    stock: Optional[int] = None
    is_top: Optional[bool] = None
    is_active: Optional[bool] = None
    case_material: Optional[str] = None
    diameter: Optional[int] = None
    water_resistance: Optional[int] = None
    mechanism_id: Optional[int] = None

class SProductMinParams(BaseModel):
    id: int
    name: str
    description:Optional[str] = None

    class Config:
        from_attributes = True



class DeliveryMethod(str, enum.Enum):
    COURIER = "courier"  # Курьером
    PICKUP = "pickup"  # Самовывоз
    POST = "post"  # Почтой


class PaymentMethod(str, enum.Enum):
    CARD = "card"  # Картой онлайн
    CASH = "cash"  # Наличными курьеру
    SBP = "sbp"  # СБП


class PaymentStatus(str, enum.Enum):
    PENDING = "pending"  # Ожидает оплаты
    PAID = "paid"  # Оплачен
    FAILED = "failed"  # Ошибка оплаты
    REFUNDED = "refunded"
    NOT_PAID = "not_paid"
    CANCELLED = "cancelled"
    # Возврат средств


# ---------- Customer Data ----------
class CustomerData(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=1, max_length=50)
    id: Optional[int] = None


# ---------- Delivery Data ----------
class DeliveryData(BaseModel):
    method: DeliveryMethod
    address: Optional[str] = Field(None, max_length=500)

    @model_validator(mode='after')
    def validate_address(self):
        if self.method != DeliveryMethod.PICKUP and not self.address:
            raise ValueError('Для курьерской доставки и почты нужен адрес')
        return self


# ---------- Payment Data ----------
class PaymentData(BaseModel):
    method: PaymentMethod


# ---------- Order Item Create ----------
class OrderItemCreate(BaseModel):
    watch_id: int = Field(..., description="ID товара")
    quantity: int = Field(..., ge=1, le=100, description="Количество")
    price: float = Field(..., gt=0, description="Цена за единицу")
    product_name: Optional[str] = Field(None, max_length=255)




# ---------- Order Create ----------
# class OrderCreate(BaseModel):
#     items: List[OrderItemCreate] = Field(..., min_length=1)
#     total_price: float = Field(..., gt=0)
#     customer: CustomerData
#     delivery: DeliveryData
#     payment: PaymentData
#     comment: Optional[str] = Field(None, max_length=1000)
#
#     # Для гостей
#     create_account: bool = False
#     password: Optional[str] = Field(None, min_length=6, max_length=100)
#
#     @model_validator(mode='after')
#     def validate_password(self):
#         if self.create_account and not self.password:
#             raise ValueError('Для создания аккаунта нужен пароль')
#         return self

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    total_price: float
    customer: CustomerData
    delivery: DeliveryData
    payment: PaymentData
    delivery_price : float
    comment: Optional[str] = None
    is_quick_buy: Optional[int] = None

    # ✅ Для гостей, которые хотят создать аккаунт
    create_account: bool = False
    password: Optional[str] = None

# ---------- Order Response ----------
class OrderItemResponse(BaseModel):
    id: int
    order_id: int
    watch_id: Optional[int]
    product_name: str
    product_image: Optional[str]
    quantity: int
    price: float
    total_price: float




class OrderResponse(BaseModel):
    id: int
    order_number: str
    user_id: Optional[int]
    total_price: float
    status: OrderStatus
    created : datetime
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_method: DeliveryMethod
    delivery_address: Optional[str]
    delivery_price : float
    payment_method: PaymentMethod
    payment_status: PaymentStatus
    comment: Optional[str]

    items: List[OrderItemResponse]


    model_config = ConfigDict(from_attributes=True)

class GuestCartItem(BaseModel):
    id: int
    quantity: int
    price: float
    maxquantity: Optional[int] = None
    name: Optional[str] = None
    brand: Optional[str] = None
    image_url: Optional[str] = None


class GuestCartRequest(BaseModel):
    items: List[GuestCartItem]