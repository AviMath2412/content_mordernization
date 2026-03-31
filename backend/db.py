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
    CREATE TABLE IF NOT EXISTS users(
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW()
    )
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS moderations(
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) REFERENCES users(id),
        text TEXT NOT NULL,
        toxicity_score FLOAT NOT NULL,
        verdict VARCHAR(20) NOT NULL,
        explanation TEXT,
        suggestion TEXT,
        created_at TIMESTAMP DEFAULT NOW()
    )
    """)
    # Migration for existing tables
    cursor.execute("SELECT column_name FROM information_schema.columns WHERE table_name='moderations'")
    columns = [row[0] for row in cursor.fetchall()]
    if 'explanation' not in columns:
        cursor.execute("ALTER TABLE moderations ADD COLUMN explanation TEXT")
    if 'suggestion' not in columns:
        cursor.execute("ALTER TABLE moderations ADD COLUMN suggestion TEXT")
    if 'user_id' not in columns:
        cursor.execute("ALTER TABLE moderations ADD COLUMN user_id VARCHAR(255) REFERENCES users(id)")
    conn.commit()
    cursor.close()
    conn.close()
    print("Database initialized successfully")