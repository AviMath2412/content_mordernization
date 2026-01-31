import os
import psycopg2
from urllib.parse import urlparse

def get_db_connection():
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        raise ValueError("DATABASE_URL environment variable is not set")

    conn = psycopg2.connect(db_url, sslmode="require")
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS moderations(
        id SERIAL PRIMARY KEY,
        text TEXT NOT NULL,
        toxicity_score FLOAT NOT NULL,
        verdict VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
    )
    """)
    conn.commit()
    cursor.close()
    conn.close()
    print("Database initialized successfully")