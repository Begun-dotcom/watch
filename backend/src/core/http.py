import aiohttp
from aiohttp import TCPConnector, ClientTimeout
from fastapi import FastAPI
from loguru import logger


async def create_http_session() -> aiohttp.ClientSession:
    connector = TCPConnector(
        limit=100,
        limit_per_host=20,
        ttl_dns_cache=300,
    )
    timeout = ClientTimeout(total=30, connect=10, sock_read=15)
    return aiohttp.ClientSession(connector=connector, timeout=timeout)


async def close_http_session(app: FastAPI) -> None:
    session: aiohttp.ClientSession | None = getattr(app.state, "http_session", None)
    if session and not session.closed:
        await session.close()
        logger.info("[HTTP] Сессия закрыта")