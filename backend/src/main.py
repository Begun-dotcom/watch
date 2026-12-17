from contextlib import asynccontextmanager
import uvicorn
from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from src.config import setting
from src.api import watches, cart, admin, user, orders, payments
from src.core.http import create_http_session, close_http_session
from src.core.scheduler import start_scheduler, stop_scheduler
from src.utils import create_initial_data
from src.utils import create_first_admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http_session = await create_http_session()
    try:
        start_scheduler()
        await create_first_admin()
        # await create_initial_data()
        yield
    finally:
        stop_scheduler()
        await close_http_session(app)

app = FastAPI(lifespan=lifespan,title="Watch Store API", version="1.0")


app.add_middleware(
    CORSMiddleware,
    allow_origins=setting.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

app.include_router(user.router)
app.include_router(watches.router)
app.include_router(cart.router)
app.include_router(admin.router)
app.include_router(orders.router)
app.include_router(payments.router)

if __name__ == '__main__':
    uvicorn.run(app, host="0.0.0.0", port=8000)