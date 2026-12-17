import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ALLOWED_ORIGINS: str
    LOCAL_DB : str = 'postgresql+asyncpg://postgres:dmitrysorokin@localhost:5432/bot'
    SECRET_KEY: str
    ALGORITHM: str
    ENDPOINT_URL: str
    BUCKET_NAME: str
    BUCKET_UUID: str
    ACCESS_KEY: str
    SECRET_KEY_S3: str
    S3_REGION: str

    DB_HOST: str
    DB_PORT: int
    DB_NAME: str
    DB_USER: str
    DB_PASSWORD: str

    YOOKASSA_SHOP_ID:int
    YOOKASSA_SECRET_KEY:str
    YOOKASSA_BASE_URL : str

    FRONTEND_URL : str
    TEST_FRONTEND_URL : str

    SMTP_HOST : str
    SMTP_PORT : int
    SMTP_USER : str
    SMTP_PASSWORD : str
    ADMIN_EMAIL : str
    ADMIN_PASSWORD : str
    ADMIN_NAME : str

    @property
    def get_url(self):
        return (f'postgresql+asyncpg://{self.DB_USER}:{self.DB_PASSWORD}@'
                f'{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}')

    @property
    def get_url_s3(self):
        return f"https://{self.BUCKET_UUID}.s3.ru-7.storage.selcloud.ru"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]




    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".env")
    )


setting = Settings()