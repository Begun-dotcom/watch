import random
import string

from loguru import logger

from src.config import setting
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, status, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt

from src.core.database import SessionDep
from src.dao.dao import UserDao
from passlib.context import CryptContext

from src.dao.models import User
from src.api.schemas.schemas import SUserEmail

SECRET_KEY = setting.SECRET_KEY
ALGORITHM = setting.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24
security = HTTPBearer()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def generate_order_number() -> str:
    """Генерация номера заказа: ORD-20241215-7834"""
    now = datetime.now()
    date_part = now.strftime("%Y%m%d")  # 20241215
    random_part = ''.join(random.choices(string.digits, k=4))  # 7834
    return f"ORD-{date_part}-{random_part}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


async def get_current_user(
        session: SessionDep,
        credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        # 1. Извлекаем токен
        token = credentials.credentials
        # 2. Проверяем валидность токена
        payload = verify_token(token)
        if payload is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Неверный токен. Авторизируйтесь заново"
            )
        # 3. Извлекаем username из payload
        username = payload.get("sub")
        if not username:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Пользователь не найден"
            )
        # 4. Ищем пользователя в БД
        user = await UserDao(session=session).get_user_by_email(SUserEmail(email=username))
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Пользователь не найден"
            )

        return user

    except HTTPException:
        raise
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Токен просрочен"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Невалидный токен"
        )
    except Exception as e:
        logger.error(f"Ошибка в get_current_user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )


# ✅ ОПЦИОНАЛЬНАЯ авторизация (возвращает User или None)
async def get_current_user_optional(
        session: SessionDep,
        credentials: HTTPAuthorizationCredentials = Depends(security),
) :
    """
    Получение текущего пользователя. НЕ ТРЕБУЕТ авторизацию.
    Если токен есть и валидный - возвращает User.
    Если токена нет или он невалидный - возвращает None.
    """
    # ✅ Если токена нет - возвращаем None (не ошибка!)
    if credentials is None:
        return None

    try:
        # 1. Извлекаем токен
        token = credentials.credentials

        # 2. Проверяем валидность токена
        payload = verify_token(token)
        if payload is None:
            # ✅ Не выбрасываем ошибку, а возвращаем None
            return None

        # 3. Извлекаем email из payload
        email = payload.get("sub")
        if not email:
            return None

        # 4. Ищем пользователя в БД
        user = await UserDao(session=session).get_user_by_email(SUserEmail(email=email))
        if not user:
            return None

        return user

    except jwt.ExpiredSignatureError:
        # ✅ Токен просрочен - просто возвращаем None
        logger.warning("Токен просрочен, пользователь не авторизован")
        return None
    except jwt.InvalidTokenError:
        # ✅ Невалидный токен - просто возвращаем None
        logger.warning("Невалидный токен, пользователь не авторизован")
        return None
    except Exception as e:
        # ✅ Любая ошибка - возвращаем None
        logger.error(f"Ошибка в get_current_user_optional: {e}")
        return None

async def require_admin(current_user: User = Depends(get_current_user)):
    if not current_user or current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только для администраторов"
        )
    return current_user

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            return None
        return payload
    except jwt.PyJWTError:
        return None

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    # 1. Берем данные пользователя
    to_encode = data.copy()

    # 2. Устанавливаем время жизни токена (24 часа)
    #expire = datetime.utcnow() + timedelta(hours=24)
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    # 3. Добавляем время истечения в токен
    to_encode.update({"exp": expire})

    # 4. Создаем JWT токен
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt, expire