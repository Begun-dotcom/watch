from fastapi import APIRouter, HTTPException, Depends
from loguru import logger
from starlette import status

from src.core.database import SessionDep
from src.dao.dao import UserDao, CartDao
from src.api.schemas.schemas import TokenResponse, LoginRequest, RegisterRequest, SUserEmail, SUserAll, UserData, \
    UserUpdated, CartItemSync, UserUpdatedResponse, SUserData
from src.api.utils import create_access_token, verify_password, get_password_hash, get_current_user

router = APIRouter(prefix="/api/user", tags=["User"])

@router.post("/register")
async def register(request: RegisterRequest, session: SessionDep):
    try:
        existing_user = await UserDao(session=session).get_user_by_email(SUserEmail(email=request.email))
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Пользователь с таким email уже существует"
            )
        hashed_password = get_password_hash(request.password)
        user = await UserDao(session=session).create_user(SUserAll(
            email=request.email,
            password_hash=hashed_password,
            name=request.name,
            role="user")
        )
        token, expires_at = create_access_token(
            data={"sub": request.email, "role": 'user'}
        )
        user_data = UserData(
            id=user,
            username=request.name,
            email=str(request.email),
            role="user"
        )

        return TokenResponse(
            success=True,
            token=token,
            user=user_data,
            expires_at=expires_at.isoformat()
        )
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка регистрации")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )

@router.get("/me")
async def get_user(session: SessionDep, current_user = Depends(get_current_user)):
    try:

        existing_user = await UserDao(session=session).get_user_by_email(SUserEmail(email=current_user.email))
        if existing_user is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Пользователь с таким email не существует"
            )
        return {
            "user": existing_user
        }
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения пользователя")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )
@router.get("/me/cart")
async def get_user(session: SessionDep, current_user = Depends(get_current_user)):
    try:

        existing_user = await UserDao(session=session).get_user_by_email(SUserEmail(email=current_user.email))
        if existing_user is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Пользователь с таким email не существует"
            )
        return {
            "user": existing_user
        }
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения пользователя")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )

@router.put("/me/update")
async def get_user(user_updated : UserUpdated, session: SessionDep, current_user = Depends(get_current_user)):
    try:
        await UserDao(session).put_by_id(current_user.id, user_updated)
        user_data = SUserData(
            username=current_user.name,
            email=current_user.email,
            role=current_user.role
        )
        return UserUpdatedResponse(
            user=user_data
        )

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка обновления пользователя")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )

@router.get("/verify")
async def verify_auth(current_user = Depends(get_current_user)):
    try:
        return {
            "valid": True,
            "user": {
                "id": current_user.id,
                "username": current_user.name,
                "email" : current_user.email,# ← или current_user.name
                "role": current_user.role,
            }
        }
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка верификации")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )

@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, session: SessionDep):
    try:
        # 1. Ищем пользователя по логину (email или name)
        user = await UserDao(session=session).get_user_by_email(SUserEmail(email=request.email))
        # 2. Проверяем: существует ли пользователь и правильный ли пароль
        if not user or not verify_password(request.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Неверный логин или пароль"
            )

        # 3. Генерируем токен
        token, expires_at = create_access_token(
            data={"sub": user.email, "role": user.role}
        )
        user_data = UserData(
            id=user.id,
            username=user.name,
            email=user.email,
            role=user.role
        )

        return TokenResponse(
            success=True,
            token=token,
            user=user_data,
            expires_at=expires_at.isoformat()
        )

    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка при входе")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )


@router.post("/cart/sync")
async def cart_sync(items: list[CartItemSync], session: SessionDep, current_user = Depends(get_current_user)):
    try:
        cart_dao = CartDao(session)
        result = await cart_dao.cart_sync(items, current_user.id)

        return result
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка синхронизации корзины")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )

@router.get("/cart")
async def get_cart(session: SessionDep, current_user = Depends(get_current_user)):
    try:
        cart_dao = CartDao(session)
        result = await cart_dao.get_cart_by_user_id(current_user.id)
        user = {
            "username": current_user.name,
            "email": current_user.email,  # ← или current_user.name
            "role": current_user.role,
        }
        result["user"] = user
        return result
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(503, "База данных временно недоступна")
    except Exception:
        logger.exception(f"Ошибка получения корзины")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Внутренняя ошибка сервера"
        )