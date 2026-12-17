from apscheduler.schedulers.asyncio import AsyncIOScheduler
from loguru import logger

from src.utils import cancel_expired_orders

scheduler = AsyncIOScheduler()


def start_scheduler() -> None:
    scheduler.add_job(
        cancel_expired_orders,
        trigger="interval",
        minutes=1,
        id="cancel_expired_orders_job",
        max_instances=1,
        replace_existing=True,
    )
    scheduler.start()
    logger.info("[Scheduler] Запущен")


def stop_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown()
        logger.info("[Scheduler] Остановлен")