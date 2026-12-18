
import os
import logging
import jwt

from datetime import datetime, timezone, timedelta

from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware

from pymongo.errors import PyMongoError
from bson import ObjectId

from pydantic import BaseModel, EmailStr, Field
from pwdlib import PasswordHash


# --------------------------------------------------
# LOGGING
# --------------------------------------------------

logger = logging.getLogger("uvicorn.error")


# --------------------------------------------------
# LOAD ENVIRONMENT VARIABLES
# --------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(BASE_DIR, ".env")

load_dotenv(ENV_PATH, override=True)


# Import database after loading environment variables
from database import contacts_collection


# --------------------------------------------------
# AUTHENTICATION CONFIGURATION
# --------------------------------------------------

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME")
ADMIN_PASSWORD_HASH = os.getenv("ADMIN_PASSWORD_HASH")
SECRET_KEY = os.getenv("SECRET_KEY")

if not ADMIN_USERNAME or not ADMIN_PASSWORD_HASH or not SECRET_KEY:
    raise ValueError("Authentication settings are missing from .env")


password_hasher = PasswordHash.recommended()
security = HTTPBearer(auto_error=False)


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://garv-arora-portfolio-1.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# PYDANTIC MODELS
# --------------------------------------------------

class ContactMessage(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=100)
    message: str = Field(min_length=10, max_length=1000)


class LoginRequest(BaseModel):
    username: str = Field(min_length=1)
    password: str = Field(min_length=1)


# --------------------------------------------------
# ADMIN AUTHENTICATION
# --------------------------------------------------

def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"}
        )

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=["HS256"]
        )

        username = payload.get("sub")

        if username != ADMIN_USERNAME:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        return username

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )


# --------------------------------------------------
# HOME ROUTE
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "My first backend server is running!",
        "developer": "Garv Arora",
        "project": "Personal Portfolio"
    }


# --------------------------------------------------
# ABOUT ROUTE
# --------------------------------------------------

@app.get("/about")
def about():
    return {
        "name": "Garv Arora",
        "college": "VIT Vellore",
        "course": "B.Tech Computer Science",
        "graduation": 2029
    }


# --------------------------------------------------
# CONTACT FORM SUBMISSION
# --------------------------------------------------

@app.post("/contact", status_code=status.HTTP_201_CREATED)
def receive_contact(data: ContactMessage):

    contact = {
        "name": data.name,
        "email": data.email,
        "subject": data.subject,
        "message": data.message,
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = contacts_collection.insert_one(contact)

        logger.info(
            "Contact message successfully saved. ID: %s",
            result.inserted_id
        )

        return {
            "status": "success",
            "message": "Your message has been saved successfully!",
            "id": str(result.inserted_id)
        }

    except PyMongoError:
        logger.exception("CONTACT FORM DATABASE ERROR")

        raise HTTPException(
            status_code=500,
            detail="Unable to save your message. Please try again later."
        )


# --------------------------------------------------
# GET ALL CONTACT MESSAGES
# --------------------------------------------------

@app.get("/contacts")
def get_contacts(
    admin: str = Depends(get_current_admin)
):

    try:
        contacts = contacts_collection.find().sort(
            "created_at", -1
        ).limit(50)

        result = []

        for contact in contacts:
            result.append({
                "id": str(contact["_id"]),
                "name": contact["name"],
                "email": contact["email"],
                "subject": contact["subject"],
                "message": contact["message"],
                "created_at": contact["created_at"]
            })

        return {
            "status": "success",
            "total": len(result),
            "contacts": result
        }

    except PyMongoError:
        logger.exception("ADMIN DASHBOARD RETRIEVAL ERROR")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve contact messages."
        )


# --------------------------------------------------
# UPDATE CONTACT MESSAGE
# --------------------------------------------------

@app.put("/contacts/{contact_id}")
def update_contact(
    contact_id: str,
    data: ContactMessage,
    admin: str = Depends(get_current_admin)
):

    if not ObjectId.is_valid(contact_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid contact ID"
        )

    updated_data = {
        "name": data.name,
        "email": data.email,
        "subject": data.subject,
        "message": data.message,
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = contacts_collection.update_one(
            {"_id": ObjectId(contact_id)},
            {"$set": updated_data}
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Contact not found"
            )

        return {
            "status": "success",
            "message": "Contact updated successfully!"
        }

    except PyMongoError:
        logger.exception("ADMIN DASHBOARD UPDATE ERROR")

        raise HTTPException(
            status_code=500,
            detail="Unable to update contact message."
        )


# --------------------------------------------------
# DELETE CONTACT MESSAGE
# --------------------------------------------------

@app.delete("/contacts/{contact_id}")
def delete_contact(
    contact_id: str,
    admin: str = Depends(get_current_admin)
):

    if not ObjectId.is_valid(contact_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid contact ID"
        )

    try:
        result = contacts_collection.delete_one(
            {"_id": ObjectId(contact_id)}
        )

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Contact not found"
            )

        return {
            "status": "success",
            "message": "Contact deleted successfully!"
        }

    except PyMongoError:
        logger.exception("ADMIN DASHBOARD DELETE ERROR")

        raise HTTPException(
            status_code=500,
            detail="Unable to delete contact."
        )


# --------------------------------------------------
# ADMIN LOGIN
# --------------------------------------------------

@app.post("/login")
def login(data: LoginRequest):

    if data.username != ADMIN_USERNAME:
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    if not password_hasher.verify(
        data.password,
        ADMIN_PASSWORD_HASH
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    expiration_time = (
        datetime.now(timezone.utc) + timedelta(minutes=30)
    )

    payload = {
        "sub": ADMIN_USERNAME,
        "exp": expiration_time
    }

    access_token = jwt.encode(
        payload,
        SECRET_KEY,
        algorithm="HS256"
    )

    return {
        "status": "success",
        "message": "Login successful!",
        "access_token": access_token,
        "token_type": "bearer"
    }
