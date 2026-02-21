import sys
import os
import time
import logging
from dotenv import load_dotenv

# Load .env variables before anything else
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# Allow importing from base directories
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from api.routes import router
from api.routes_auth import router as auth_router
from api.routes_reports import router as reports_router
from api.database import connect_to_mongo, close_mongo_connection

# Setup production-style logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("api")

# Fastapi app setup

app = FastAPI(
    title="Smart City Road Safety Portal",
    description="Production-grade AI risk intelligence and citizen reporting platform.",
    version="2.0.0"
)

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()
    logger.info("Connected to MongoDB!")

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()
    logger.info("Closed MongoDB connection.")

from starlette.middleware.base import BaseHTTPMiddleware

# Simple Rate Limiting Middleware (hackathon MVP grade)
ip_record = {}

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        # clean expired (older than 1 minute)
        ip_record[client_ip] = [t for t in ip_record.get(client_ip, []) if now - t < 60]
        
        if len(ip_record[client_ip]) >= 100:
            logger.warning(f"Rate limit exceeded for IP: {client_ip}")
            return JSONResponse(status_code=429, content={"detail": "Too many requests"})
            
        ip_record[client_ip].append(now)
        
        # Simple Request Logging
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        logger.info(f"{request.method} {request.url.path} - {response.status_code} - {process_time:.3f}s")
        
        return response

app.add_middleware(RateLimitMiddleware)

# CORS enabled (Must be added last so it's the outermost middleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(reports_router, prefix="/api/v1/reports", tags=["Reports"])
app.include_router(router, prefix="/api/v1", tags=["Safety Intelligence"])

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

