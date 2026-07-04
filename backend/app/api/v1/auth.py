# backend/app/api/v1/auth.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

# Mock users — replace with DB in Phase 3
MOCK_USERS = {
    "candidate@hireflow.com":   {"password": "candidate123",   "role": "candidate",   "name": "John Candidate"},
    "interviewer@hireflow.com": {"password": "interviewer123", "role": "interviewer", "name": "Sarah Interviewer"},
    "admin@hireflow.com":       {"password": "admin123",       "role": "admin",       "name": "Alex Admin"},
}

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
def login(body: LoginRequest):
    user = MOCK_USERS.get(body.email.lower())
    if not user or user["password"] != body.password:
        raise HTTPException(status_code=401, detail="Invalid credentials.")
    return {
        "access_token": f"mock-token-{body.email}",
        "role": user["role"],
        "name": user["name"],
    }