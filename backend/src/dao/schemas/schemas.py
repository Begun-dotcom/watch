from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Generic


from src.dao.basedao import T

class SCategory(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None

class SCategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    count: int
    items: List[SCategory]

class WatchBase(BaseModel):
    id: int
    brand: str
    model: str
    price: float
    mechanism: Optional[str] = None
    case_material: Optional[str] = None
    diameter: Optional[int] = None
    water_resistance: Optional[int] = None
    image_url: Optional[str] = None
    stock: int = 0
    description: Optional[str] = None
    is_active: Optional[bool] = True
    is_top: Optional[bool] = False
    created: Optional[str] = None
    updated: Optional[str] = None

    class Config:
        from_attributes = True

class Watch(WatchBase):
    id: int
    created: str
    success : bool

    class Config:
        from_attributes = True

class WatchQueryParams(BaseModel):
    page: int = 1
    limit: int = 16
    sort: Optional[str] = None
    brand: Optional[str] = None
    country: Optional[str] = None
    gender: Optional[str] = None
    style: Optional[str] = None
    price_min: Optional[float] = None
    price_max: Optional[float] = None
    mechanism: Optional[str] = None
    is_active : Optional[bool] = None

class AddParams(BaseModel):
    name: str
    description: str
    is_active : Optional[bool] = None

class CartQuantity(BaseModel):
    quantity: int


class WatchCreate(BaseModel):
    brand: str
    model: str
    price: float
    mechanism: Optional[str] = None
    case_material: Optional[str] = None
    diameter: Optional[int] = None
    water_resistance: Optional[int] = None
    image_url: Optional[str] = None
    stock: int = 0
    description: Optional[str] = None
    is_top: Optional[bool] = False

    class Config:
        from_attributes = True





#
# class CartItemBase(BaseModel):
#     watch_id: int
#     quantity: int = 1

class SWatchId(BaseModel):
    id: int

class SGenderName(BaseModel):
     name: str

# class CartItemCreate(CartItemBase):
#     session_id: str
#
#
# class CartItem(CartItemBase):
#     id: int
#
#     class Config:
#         from_attributes = True

class SWatchFilters(BaseModel):
    brand: Optional[str] = None
    price_min: Optional[float] = None
    price_max: Optional[float] = None
    country: Optional[str] = None
    gender: Optional[str] = None
    style: Optional[str] = None
    mechanism: Optional[str] = None  # ← str, не int
    sort : Optional[str] = None
    is_active : Optional[bool] = None
    offset: int = 0
    limit: int = 15


class ResponseFilters(BaseModel):
    brand: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    mechanism: Optional[str] = None

class PaginatedResponse(BaseModel, Generic[T]):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    items: List
    total: int
    page: int
    pages: int
    has_more: bool
    filters: ResponseFilters


# Модель товара (если ещё нет)
class WatchResponse(BaseModel):
    id: int
    brand: str
    model: str
    price: float
    mechanism: Optional[str] = None
    case_material: Optional[str] = None
    diameter: Optional[int] = None
    water_resistance: Optional[int] = None
    image_url: Optional[str] = None
    stock: int

    class Config:
        from_attributes = True


class BrandShort(BaseModel):
    id: int
    name: str
    description: Optional[str] = None


class GenderShort(BaseModel):
    id: int
    name: str


class CountryShort(BaseModel):
    id: int
    name: str


class StyleShort(BaseModel):
    id: int
    name: str


class MechanismShort(BaseModel):
    id: int
    name: str


class WatchWithRelations(BaseModel):
    id: int
    model: str
    price: float
    diameter: Optional[int] = None
    water_resistance: Optional[int] = None
    image_url: Optional[str] = None
    stock: int = 0
    description: Optional[str] = None
    is_active: bool = True
    is_top: bool = False

    # Связи
    brand: Optional[BrandShort] = None
    gender: Optional[GenderShort] = None
    country: Optional[CountryShort] = None
    style: Optional[StyleShort] = None
    mechanism: Optional[MechanismShort] = None

    class Config:
        from_attributes = True

class SWatchWithRelations(BaseModel):
    items: List[WatchWithRelations]  # ← список
    total: int

    class Config:
        from_attributes = True