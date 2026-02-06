from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from .config import settings

if not settings.DATABASE_URL:
    raise RuntimeError("DATABASE_URL is empty. Set it in .env or environment variables.")

engine = create_engine(
    settings.DATABASE_URL, pool_pre_ping=True, pool_size=10, max_overflow=20
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

def get_db():
    db = SessionLocal()
    try:
        db.execute(text(f"SET search_path TO {settings.DB_SCHEMA}, public;"))
        yield db
    finally:
        db.close()
