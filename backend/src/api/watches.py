from typing import List

from fastapi import APIRouter, Query, HTTPException, Depends
from loguru import logger
from sqlalchemy import select
from starlette import status

from src.api.schemas.schemas import SProductMinParams
from src.core.database import SessionDep
from src.dao.dao import WatchDao, GenderDao, BrandDao, StyleDao, CountryDao, MechanismDao
from src.dao.models import Brand, Mechanism, Style, Country, Gender, User
from src.api.utils import require_admin
from src.dao.schemas import schemas
from src.dao.schemas.schemas import PaginatedResponse, SWatchFilters, WatchResponse, ResponseFilters, SWatchId, \
    WatchQueryParams, SCategory, SGenderName, WatchWithRelations, SWatchWithRelations, SCategoryResponse

router = APIRouter(prefix="/api/watch", tags=["watches"])


@router.get("/category", response_model=SCategoryResponse)
async def get_home_data(session: SessionDep,
                        type: str = Query(..., description="brands, mechanisms, styles, countries, genders")):
    try:
        tables = {
            "brands": Brand,
            "mechanisms": Mechanism,
            "styles": Style,
            "countries": Country,
            "genders": Gender,
        }
        if type not in tables:
            raise HTTPException(400, f"Неизвестный тип: {type}")

        result = await session.execute(select(tables[type]))
        items = result.scalars().all()
        request = {"count" : len(items),
                   "items" : items}
        return request
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения категорий")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )
@router.get("/brands", response_model=List[SProductMinParams])
async def get_brands(session: SessionDep):
    try:
        dao = await BrandDao(session).get()
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении списка брэндов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.get("/styles", response_model=List[SProductMinParams])
async def get_styles(session: SessionDep):
    try:
        dao = await StyleDao(session).get()
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении списка стилей")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.get("/countries", response_model=List[SProductMinParams])
async def get_country(session: SessionDep):
    try:
        dao = await CountryDao(session).get()
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении списка стран")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.get("/mechanisms", response_model=List[SProductMinParams])
async def get_mechanism(session: SessionDep):
    try:
        dao = await MechanismDao(session).get()
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении списка механизмов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.get("/genders", response_model=List[SProductMinParams])
async def get_genders(session: SessionDep):
    try:
        dao = await GenderDao(session).get()
        return dao
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception("Ошибка при получении гендер")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера. Попробуйте позже."
        )

@router.get("/hits", response_model=SWatchWithRelations)
async def get_hits(session: SessionDep,
                        type: str = Query(..., description="Мужские, Женские"),
                           page: int = Query(1, ge=1),
                           limit: int = Query(4, ge=1, le=50),
                   ):
    try:
        result = await WatchDao(session=session).get_watch_gender_filter(SGenderName(name=type),
                                                                                            page=page,
                                                                                            limit=limit)
        if not result:
            raise HTTPException(404, f"Неизвестный тип: {type}")

        return result
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения хитов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )



@router.get("/new", response_model=SWatchWithRelations)
async def get_new_watches(session: SessionDep,
                        type: str = Query(..., description="Мужские, Женские"),
                           page: int = Query(1, ge=1),
                           limit: int = Query(4, ge=1, le=50),):
    try:

        watches = await WatchDao(session=session).get_new_watches(SGenderName(name=type),
                                                                                page=page,
                                                                                limit=limit)
        return watches

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения новинок")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )




@router.get("/", response_model=PaginatedResponse[WatchResponse])
async def get_watches(session: SessionDep,
                      params: WatchQueryParams = Depends(),

):
    try:
        logger.debug(params)
        offset = (params.page - 1) * params.limit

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
        logger.exception(f"Ошибка получения часов")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )


@router.get("/{watch_id}")
async def get_watch(watch_id: int,session: SessionDep):
    try:
        watch = await WatchDao(session).get_watch_by_id(SWatchId(id=watch_id))

        if not watch:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Watch with id {watch_id} not found"
            )

        return watch

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения часов с ID {watch_id}:")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )


# @router.post("/", response_model=schemas.Watch)
# async def create_watch(watch: schemas.WatchCreate, session: SessionDep, current_user: User = Depends(require_admin)):
#     try:
#         result = await WatchDao(session).add(watch)
#
#         if not result or not result.get("success"):
#             raise HTTPException(
#                 status_code=status.HTTP_400_BAD_REQUEST,
#                 detail=result.get("error", "Ошибка при создании часов")
#             )
#
#         return result
#
#     except HTTPException:
#         raise
#     except RuntimeError:
#         raise HTTPException(503, "База данных временно недоступна")
#     except Exception:
#         logger.exception(f"Ошибка создания часов")
#         raise HTTPException(
#             status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
#             detail="Внутренняя ошибка сервера"
#         )


# @router.delete("/{watch_id}")
# async def delete_watch(watch_id: int,session: SessionDep, current_user: User = Depends(require_admin)):
#     try:
#         deleted_watch = await WatchDao(session).get_product_by_id_and_delete(SWatchId(id=watch_id))
#
#         if not deleted_watch:
#             raise HTTPException(
#                 status_code=status.HTTP_404_NOT_FOUND,
#                 detail=f"Watch with id {watch_id} not found"
#             )
#
#         return {
#             "message": "Watch deleted successfully",
#             "id": watch_id,
#             "watch": deleted_watch  # опционально
#         }
#
#     except HTTPException:
#         raise
#     except RuntimeError:
#         raise HTTPException(503, "База данных временно недоступна")
#     except Exception:
#         logger.exception(f"Ошибка удаления часов с ID {watch_id}")
#         raise HTTPException(
#             status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
#             detail="Внутренняя ошибка сервера"
#         )