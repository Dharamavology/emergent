from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta, timezone
import jwt
import hashlib
import pymongo
from geopy.distance import geodesic

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# Security
security = HTTPBearer()

# Password hashing - Simple approach for MVP
import secrets

# Job Categories
JOB_CATEGORIES = [
    "Construction & Labor", "Cleaning Services", "Delivery & Transportation", 
    "Home Services & Maintenance", "Food Service & Hospitality", "Administrative Support",
    "Retail & Sales", "Healthcare Support", "Education & Tutoring", "IT & Technical Support",
    "Creative & Design", "Personal Care Services", "Pet Care", "Event Services",
    "Moving & Storage", "Landscaping & Gardening"
]

# Define Models
class Address(BaseModel):
    street: str
    city: str
    state: str
    zip_code: str
    country: str = "USA"
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class UserRegistration(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    user_type: str  # "worker" or "employer"
    job_category: str
    hourly_rate: float
    address: Address
    phone: Optional[str] = None
    bio: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    full_name: str
    user_type: str
    job_category: str
    hourly_rate: float
    address: Address
    phone: Optional[str] = None
    bio: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class Job(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    employer_id: str
    title: str
    description: str
    job_category: str
    hourly_rate: float
    address: Address
    requirements: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    applications_count: int = 0

class JobCreate(BaseModel):
    title: str
    description: str
    job_category: str
    hourly_rate: float
    address: Address
    requirements: Optional[str] = None

class JobResponse(BaseModel):
    id: str
    employer_id: str
    employer_name: str
    title: str
    description: str
    job_category: str
    hourly_rate: float
    address: Address
    requirements: Optional[str] = None
    is_active: bool
    created_at: datetime
    applications_count: int
    distance_km: Optional[float] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Utility Functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return user_id
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

def hash_password(password: str) -> str:
    """Simple password hashing for MVP"""
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.sha256((password + salt).encode()).hexdigest()
    return f"{salt}${pwd_hash}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    try:
        salt, stored_hash = hashed_password.split('$')
        pwd_hash = hashlib.sha256((plain_password + salt).encode()).hexdigest()
        return pwd_hash == stored_hash
    except:
        return False

def calculate_distance(addr1: Address, addr2: Address) -> Optional[float]:
    """Calculate distance between two addresses in kilometers"""
    if not all([addr1.latitude, addr1.longitude, addr2.latitude, addr2.longitude]):
        return None
    
    coords1 = (addr1.latitude, addr1.longitude)
    coords2 = (addr2.latitude, addr2.longitude)
    return geodesic(coords1, coords2).kilometers

def prepare_for_mongo(data: dict) -> dict:
    """Prepare data for MongoDB storage"""
    if isinstance(data.get('created_at'), datetime):
        data['created_at'] = data['created_at'].isoformat()
    return data

def parse_from_mongo(item: dict) -> dict:
    """Parse data from MongoDB"""
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    return item

# Authentication Routes
@api_router.post("/auth/register", response_model=Token)
async def register_user(user_data: UserRegistration):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate job category
    if user_data.job_category not in JOB_CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid job category")
    
    # Validate user type
    if user_data.user_type not in ["worker", "employer"]:
        raise HTTPException(status_code=400, detail="Invalid user type")
    
    # Hash password
    hashed_password = hash_password(user_data.password)
    
    # Create user
    user_dict = user_data.dict()
    user_dict.pop('password')
    user_obj = User(**user_dict)
    
    # Store in MongoDB
    user_storage = user_obj.dict()
    user_storage['password'] = hashed_password
    user_storage = prepare_for_mongo(user_storage)
    
    await db.users.insert_one(user_storage)
    
    # Create token
    access_token = create_access_token(data={"sub": user_obj.id})
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.post("/auth/login", response_model=Token)
async def login_user(user_data: UserLogin):
    # Find user
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not user.get('is_active', True):
        raise HTTPException(status_code=401, detail="Account is deactivated")
    
    # Parse user data
    user = parse_from_mongo(user)
    user_obj = User(**user)
    
    # Create token
    access_token = create_access_token(data={"sub": user_obj.id})
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_current_user(user_id: str = Depends(verify_token)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = parse_from_mongo(user)
    return User(**user)

# Job Routes
@api_router.post("/jobs", response_model=Job)
async def create_job(job_data: JobCreate, user_id: str = Depends(verify_token)):
    # Verify user is an employer
    user = await db.users.find_one({"id": user_id})
    if not user or user.get('user_type') != 'employer':
        raise HTTPException(status_code=403, detail="Only employers can create jobs")
    
    # Validate job category
    if job_data.job_category not in JOB_CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid job category")
    
    # Create job
    job_dict = job_data.dict()
    job_dict['employer_id'] = user_id
    job_obj = Job(**job_dict)
    
    # Store in MongoDB
    job_storage = prepare_for_mongo(job_obj.dict())
    await db.jobs.insert_one(job_storage)
    
    return job_obj

@api_router.get("/jobs", response_model=List[JobResponse])
async def get_jobs(user_id: str = Depends(verify_token), category: Optional[str] = None):
    # Get user info for location-based matching
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = parse_from_mongo(user)
    
    # Build query
    query = {"is_active": True}
    if category:
        query["job_category"] = category
    
    # For workers, filter by their job category
    if user.get('user_type') == 'worker':
        query["job_category"] = user.get('job_category')
    
    # Get jobs
    jobs = await db.jobs.find(query).to_list(100)
    
    # Get employer info and calculate distances
    job_responses = []
    for job in jobs:
        job = parse_from_mongo(job)
        
        # Get employer info
        employer = await db.users.find_one({"id": job['employer_id']})
        employer_name = employer.get('full_name', 'Unknown') if employer else 'Unknown'
        
        # Calculate distance for workers
        distance = None
        if user.get('user_type') == 'worker':
            user_address = Address(**user['address'])
            job_address = Address(**job['address'])
            distance = calculate_distance(user_address, job_address)
        
        job_response = JobResponse(
            **job,
            employer_name=employer_name,
            distance_km=distance
        )
        job_responses.append(job_response)
    
    # Sort by distance for workers
    if user.get('user_type') == 'worker':
        job_responses.sort(key=lambda x: x.distance_km or float('inf'))
    
    return job_responses

@api_router.get("/jobs/my", response_model=List[Job])
async def get_my_jobs(user_id: str = Depends(verify_token)):
    # Get user's posted jobs (for employers)
    user = await db.users.find_one({"id": user_id})
    if not user or user.get('user_type') != 'employer':
        raise HTTPException(status_code=403, detail="Only employers can view their jobs")
    
    jobs = await db.jobs.find({"employer_id": user_id}).to_list(100)
    return [Job(**parse_from_mongo(job)) for job in jobs]

@api_router.get("/categories")
async def get_job_categories():
    return {"categories": JOB_CATEGORIES}

# Status Routes
@api_router.get("/")
async def root():
    return {"message": "WorkLink API - Job Marketplace Platform"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    status_storage = prepare_for_mongo(status_obj.dict())
    await db.status_checks.insert_one(status_storage)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**parse_from_mongo(status_check)) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db():
    # Create geospatial index for location-based queries
    try:
        await db.jobs.create_index([("address.latitude", pymongo.ASCENDING), ("address.longitude", pymongo.ASCENDING)])
        logger.info("Created geospatial index for jobs collection")
    except Exception as e:
        logger.error(f"Failed to create geospatial index: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()