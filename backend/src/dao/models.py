from datetime import datetime

from typing import List
from sqlalchemy import String, Float, Integer, ForeignKey, Text, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.base import Base
from src.api.schemas.schemas import OrderStatus, DeliveryMethod, PaymentMethod, PaymentStatus


class Watch(Base):
    model: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    diameter: Mapped[int | None] = mapped_column(Integer)
    water_resistance: Mapped[int | None] = mapped_column(Integer)
    image_url: Mapped[str | None] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)
    stock: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_top: Mapped[bool | None] = mapped_column(Boolean, default=False, index=True)
    reserved: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    # Внешние ключи
    brand_id: Mapped[int] = mapped_column(Integer, ForeignKey("brands.id"), nullable=False, index=True)
    style_id: Mapped[int] = mapped_column(Integer, ForeignKey("styles.id"), nullable=False, index=True)
    country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False, index=True)
    mechanism_id: Mapped[int] = mapped_column(Integer, ForeignKey("mechanisms.id"), nullable=False, index=True)
    gender_id: Mapped[int] = mapped_column(Integer, ForeignKey("genders.id"), nullable=False, index=True)
    # Связи (relations)
    brand: Mapped["Brand"] = relationship("Brand", back_populates="watches")
    style: Mapped["Style"] = relationship("Style", back_populates="watches")
    country: Mapped["Country"] = relationship("Country", back_populates="watches")
    mechanism: Mapped["Mechanism"] = relationship("Mechanism", back_populates="watches")
    gender: Mapped["Gender"] = relationship("Gender", back_populates="watches")
    cart_items: Mapped[List["CartItem"]] = relationship("CartItem",back_populates="watch",cascade="all, delete-orphan")
    order_items: Mapped[List["OrderItem"]] = relationship("OrderItem", back_populates="watch")

    @property
    def available(self) -> int:
        """Доступно для покупки"""
        return self.stock - self.reserved

    def __repr__(self) -> str:
        return f"<Watch(id={self.id}, model={self.model}, brand={self.brand.name if self.brand else 'Unknown'})>"

class Brand(Base):
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    image: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    watches: Mapped[List["Watch"]] = relationship("Watch", back_populates="brand", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Brand(id={self.id}, name={self.name})>"


class Style(Base):
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    image: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    watches: Mapped[List["Watch"]] = relationship("Watch", back_populates="style", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Style(id={self.id}, name={self.name})>"


class Country(Base):
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(String(10))
    image: Mapped[str | None] = mapped_column(String(50))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    watches: Mapped[List["Watch"]] = relationship("Watch", back_populates="country", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Country(id={self.id}, name={self.name})>"


class Mechanism(Base):
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    image: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool | None] = mapped_column(Boolean, default=True)
    watches: Mapped[List["Watch"]] = relationship("Watch", back_populates="mechanism", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Mechanism(id={self.id}, name={self.name})>"


class Gender(Base):
    name: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


    # Связь с часами
    watches: Mapped[List["Watch"]] = relationship("Watch", back_populates="gender")

    def __repr__(self) -> str:
        return f"<Gender(id={self.id}, name={self.name})>"

class User(Base):
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)  # Добавляем телефон
    address: Mapped[str | None] = mapped_column(String(500), nullable=True)  # Добавляем адрес
    role: Mapped[str] = mapped_column(String(50), default="user", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    cart: Mapped["Cart"] = relationship("Cart", back_populates="user", uselist=False)
    orders: Mapped[List["Order"]] = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    def __repr__(self) -> str:
        return f"<User(email={self.email}, role={self.role})>"


class Cart(Base):
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    user: Mapped["User"] = relationship("User", back_populates="cart")
    items: Mapped[List["CartItem"]] = relationship("CartItem", back_populates="cart", cascade="all, delete-orphan")


class CartItem(Base):
    cart_id: Mapped[int] = mapped_column(Integer, ForeignKey("carts.id", ondelete="CASCADE"), nullable=False,
                                         index=True)
    watch_id: Mapped[int] = mapped_column(Integer, ForeignKey("watchs.id", ondelete="CASCADE"), nullable=False,
                                          index=True)
    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=False)  # цена на момент добавления (фиксируется)


    # Связи
    cart: Mapped["Cart"] = relationship("Cart", back_populates="items")
    watch: Mapped["Watch"] = relationship("Watch", back_populates="cart_items")

    def __repr__(self) -> str:
        return f"<CartItem(id={self.id}, watch_id={self.watch_id}, quantity={self.quantity}, price={self.price})>"





# ---------- Модель Order ----------
class Order(Base):
    user_id: Mapped[int | None] = mapped_column(Integer,ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    order_number: Mapped[str] = mapped_column(String(50),unique=True,nullable=False,index=True)
    total_price: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[OrderStatus] = mapped_column(String(50),default=OrderStatus.NEW,nullable=False)
    cancelled_by: Mapped[str | None] = mapped_column(String(50), nullable=True)
    cancel_reason: Mapped[str | None] = mapped_column(Text, nullable=True)

# ---------- Информация о покупателе ----------
    customer_name: Mapped[str] = mapped_column(String(100), nullable=False)
    customer_email: Mapped[str] = mapped_column(String(100), nullable=False)
    customer_phone: Mapped[str] = mapped_column(String(20), nullable=False)
 # ---------- Доставка ----------
    delivery_method: Mapped[DeliveryMethod] = mapped_column(String(50),default=DeliveryMethod.COURIER.value,nullable=False)
    delivery_address: Mapped[str | None] = mapped_column(String(500), nullable=True)
    delivery_price: Mapped[float] = mapped_column(Float, default=0.0)
    delivery_tracking_number: Mapped[str | None] = mapped_column(String(100), nullable=True)
    delivery_date: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # ---------- Оплата ----------
    payment_method: Mapped[PaymentMethod] = mapped_column(String(50),default=PaymentMethod.CARD.value,nullable=False)
    payment_status: Mapped[PaymentStatus] = mapped_column(String(50),default=PaymentStatus.PENDING.value,nullable=False)
    payment_id: Mapped[str | None] = mapped_column(String(100), nullable=True)  # ID транзакции

    # ---------- Дополнительно ----------
    comment: Mapped[str | None] = mapped_column(Text, nullable=True)
    discount: Mapped[float] = mapped_column(Float, default=0.0)
    promo_code: Mapped[str | None] = mapped_column(String(50), nullable=True)
    processed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    shipped_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    reserved_until: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    # ---------- Связи ----------
    user: Mapped["User"] = relationship("User", back_populates="orders")
    items: Mapped[List["OrderItem"]] = relationship("OrderItem",back_populates="order",cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Order(id={self.id}, order_number={self.order_number}, status={self.status})>"

    @property
    def items_count(self) -> int:
        """Количество товаров в заказе"""
        return sum(item.quantity for item in self.items) if self.items else 0

    @property
    def is_paid(self) -> bool:
        """Проверка оплаты"""
        return self.payment_status == PaymentStatus.PAID

    @property
    def can_cancel(self) -> bool:
        """Можно ли отменить заказ"""
        return self.status in [OrderStatus.NEW, OrderStatus.PROCESSING]

    @property
    def can_return(self) -> bool:
        """Можно ли вернуть заказ"""
        return self.status == OrderStatus.DELIVERED


# ---------- Модель OrderItem ----------
class OrderItem(Base):
    order_id: Mapped[int] = mapped_column(Integer,ForeignKey("orders.id", ondelete="CASCADE"),nullable=False,index=True)
    watch_id: Mapped[int | None] = mapped_column(Integer,ForeignKey("watchs.id", ondelete="SET NULL"),nullable=True,index=True)
    # ---------- Информация о товаре (сохраняем на момент заказа) ----------
    product_name: Mapped[str] = mapped_column(String(255), nullable=False)
    product_image: Mapped[str | None] = mapped_column(String(500), nullable=True)
    product_sku: Mapped[str | None] = mapped_column(String(100), nullable=True)

    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=False)  # Цена за единицу на момент заказа
    comment: Mapped[str | None] = mapped_column(Text, nullable=True)
    discount: Mapped[float] = mapped_column(Float, default=0.0)
    promo_code: Mapped[str | None] = mapped_column(String(50), nullable=True)
    total_price: Mapped[float] = mapped_column(Float, nullable=False)  # quantity * price - discount

    # ---------- Связи ----------
    order: Mapped["Order"] = relationship("Order", back_populates="items")
    watch: Mapped["Watch"] = relationship("Watch", back_populates="order_items")

    def __repr__(self) -> str:
        return f"<OrderItem(id={self.id}, product={self.product_name}, quantity={self.quantity})>"

    @property
    def subtotal(self) -> float:
        """Сумма без скидки"""
        return self.quantity * self.price

    @property
    def discount_amount(self) -> float:
        """Сумма скидки"""
        return self.subtotal - self.total_price