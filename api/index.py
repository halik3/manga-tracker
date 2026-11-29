from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum

from .routers import import_xlsx, manga

app = FastAPI(
    title="Manga Tracker API",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  
        "http://localhost:4173", 
        "https://manga-tracker-dusky.vercel.app", 
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(manga.router)
app.include_router(import_xlsx.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}

handler = Mangum(app, lifespan="off")