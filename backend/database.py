
import os
from pathlib import Path
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"

# Never overwrite Render environment variables
load_dotenv(ENV_PATH, override=False)

MONGO_URL = os.getenv("MONGO_URL")

if not MONGO_URL:
    raise ValueError("MONGO_URL environment variable is missing.")

try:
    client = MongoClient(
        MONGO_URL,
        serverSelectionTimeoutMS=10000,
        connectTimeoutMS=10000
    )

    client.admin.command("ping")

    database = client["portfolio_db"]
    contacts_collection = database["contacts"]

    print("MongoDB Atlas connected successfully!")

except PyMongoError as error:
    print("MongoDB connection failed:", str(error))
    raise
