
import os
from dotenv import load_dotenv
from pymongo import MongoClient

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(BASE_DIR, ".env")

load_dotenv(ENV_PATH, override=True)

MONGO_URL = os.getenv("MONGO_URL")

if not MONGO_URL:
    raise ValueError("MONGO_URL not found. Check your .env file!")

if not MONGO_URL.startswith("mongodb+srv://"):
    raise ValueError("Your MONGO_URL is not an Atlas connection string!")

print("MongoDB connection URL loaded successfully!")

client = MongoClient(
    MONGO_URL,
    serverSelectionTimeoutMS=5000
)

database = client["portfolio_db"]
contacts_collection = database["contacts"]
