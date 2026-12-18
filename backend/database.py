
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(BASE_DIR, ".env")

# Render environment variables take priority over .env
load_dotenv(ENV_PATH, override=False)

MONGO_URL = os.getenv("MONGO_URL")

if not MONGO_URL:
    raise ValueError("MONGO_URL is missing from environment variables!")

if not MONGO_URL.startswith("mongodb+srv://"):
    raise ValueError("Invalid MongoDB Atlas connection URL!")

try:
    client = MongoClient(
        MONGO_URL,
        serverSelectionTimeoutMS=10000,
        connectTimeoutMS=10000,
        socketTimeoutMS=10000
    )

    # Verify MongoDB authentication and connection
    client.admin.command("ping")

    print("MongoDB Atlas connected successfully!")

    database = client["portfolio_db"]
    contacts_collection = database["contacts"]

except PyMongoError:
    print("MongoDB Atlas connection failed!")
    raise
