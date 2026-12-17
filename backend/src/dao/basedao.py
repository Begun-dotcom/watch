from typing import TypeVar, Generic
from loguru import logger
from pydantic import BaseModel
from sqlalchemy import select,update, delete
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession


from src.core.base import Base


T = TypeVar("T", bound=Base)


class BaseDao(Generic[T]):
    model: type[T]

    def __init__(self, session: AsyncSession):
        self._session = session

    async def add(self, data):
        try:
            new_instance = self.model(**data)
            self._session.add(new_instance)
            await self._session.flush()

            logger.info(f"✅ Данные в {self.model.__name__} добавлены успешно. ID: {new_instance.id}")

            return {
                "id": new_instance.id,
                "created": new_instance.created,
                "success": True
            }

        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"❌ Ошибка добавления в таблицу {self.model.__name__}")
            raise

    async def get(self,):
        try:
            query = select(self.model)
            result = await self._session.execute(query)
            product = result.scalars().all()
            logger.info(f"✅ Данные из {self.model.__name__} получены успешно.")
            return product
        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"❌ Ошибка добавления в таблицу {self.model.__name__}")
            raise







    # async def get_categories(self, filters: BaseModel):
    #     try:
    #         filter_dict = filters.model_dump(exclude_unset=True)
    #         query = select(self.model).filter_by(**filter_dict)
    #         result = await self._session.execute(query)
    #         logger.info(f"Данные из {self.model.__name__} получены успешно")
    #         return result.scalars().all()
    #     except SQLAlchemyError as e:
    #         logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
    #         raise RuntimeError("Ошибка при работе с базой данных") from e
    #     except Exception:
    #         logger.exception(f"Ошибка получения из таблицы {self.model}")
    #         raise


    async def delete_by_id(self, product_id : int):
        try:
            query = delete(self.model).where(self.model.id == product_id)
            await self._session.execute(query)
            logger.info(f"Данные из {self.model.__name__} удалены успешно")
            return {
                "success": True
            }
        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка удаления из таблицы {self.model}")
            raise

    async def put_by_id(self, product_id : int, filters : BaseModel):
        try:
            filter_dict = filters.model_dump(exclude_unset=True)
            query = update(self.model).where(self.model.id == product_id).values(**filter_dict)
            await self._session.execute(query)
            logger.info(f"Данные в {self.model.__name__} обновлены успешно")

        except SQLAlchemyError as e:
            logger.exception(f"❌ Ошибка SQLAlchemy в {self.model.__name__}")
            raise RuntimeError("Ошибка при работе с базой данных") from e
        except Exception:
            logger.exception(f"Ошибка удаления из таблицы {self.model}")
            raise


