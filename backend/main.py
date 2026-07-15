"""
AI Suite Backend — FastAPI server
Powers: Blog Writer, Email Writer, Chat Assistant, Social Captions, Summarizer

Setup:
    pip install -r requirements.txt
    cp .env.example .env   # add your ANTHROPIC_API_KEY
    uvicorn main:app --reload --port 8000
"""

import os
import sqlite3
import uuid
import time
from contextlib import contextmanager
from datetime import datetime, timedelta

from dotenv import load_dotenv
load_dotenv()

import anthropic
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from passlib.context import CryptContext
from jose import jwt, JWTError

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
JWT_SECRET = os.environ.get("JWT_SECRET", "change-this-secret-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24 * 7  # 7 days
MODEL = "claude-sonnet-4-6"
DB_PATH = os.environ.get("DB_PATH", "ai_suite.db")

# Free-tier daily usage cap per user (you can tie this to paid plans later)
FREE_DAILY_LIMIT = 30

client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI(title="AI Suite API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your real frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Database (SQLite for simplicity — swap for Postgres when you scale)
# ---------------------------------------------------------------------------

@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                plan TEXT DEFAULT 'free',
                created_at TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS generations (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                tool TEXT NOT NULL,
                input_summary TEXT,
                output TEXT,
                created_at TEXT NOT NULL
            )
        """)


init_db()

# ---------------------------------------------------------------------------
# Auth helpers
# ---------------------------------------------------------------------------

def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def get_current_user(authorization: str = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload["sub"]
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def check_and_log_usage(user_id: str, tool: str, input_summary: str, output: str):
    today = datetime.utcnow().strftime("%Y-%m-%d")
    with get_db() as conn:
        row = conn.execute(
            "SELECT plan FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        plan = row["plan"] if row else "free"

        if plan == "free":
            count = conn.execute(
                "SELECT COUNT(*) as c FROM generations WHERE user_id = ? AND created_at LIKE ?",
                (user_id, f"{today}%"),
            ).fetchone()["c"]
            if count >= FREE_DAILY_LIMIT:
                raise HTTPException(
                    status_code=429,
                    detail=f"Daily free limit ({FREE_DAILY_LIMIT}) reached. Upgrade your plan to continue.",
                )

        conn.execute(
            "INSERT INTO generations (id, user_id, tool, input_summary, output, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (str(uuid.uuid4()), user_id, tool, input_summary[:200], output[:500], datetime.utcnow().isoformat()),
        )

# ---------------------------------------------------------------------------
# Claude call helper
# ---------------------------------------------------------------------------

def call_claude(system_prompt: str, user_prompt: str, max_tokens: int = 1500) -> str:
    if not ANTHROPIC_API_KEY:
        raise HTTPException(status_code=500, detail="Server misconfigured: ANTHROPIC_API_KEY not set")
    try:
        response = client.messages.create(
            model=MODEL,
            max_tokens=max_tokens,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
        )
        return "".join(block.text for block in response.content if block.type == "text")
    except anthropic.APIError as e:
        raise HTTPException(status_code=502, detail=f"AI provider error: {str(e)}")

# ---------------------------------------------------------------------------
# Auth routes
# ---------------------------------------------------------------------------

class SignupRequest(BaseModel):
    email: str
    password: str = Field(min_length=6)


class LoginRequest(BaseModel):
    email: str
    password: str


@app.post("/auth/signup")
def signup(req: SignupRequest):
    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (req.email,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        user_id = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO users (id, email, password_hash, plan, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_id, req.email, pwd_context.hash(req.password), "free", datetime.utcnow().isoformat()),
        )
    return {"token": create_token(user_id), "email": req.email}


@app.post("/auth/login")
def login(req: LoginRequest):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (req.email,)).fetchone()
    if not row or not pwd_context.verify(req.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"token": create_token(row["id"]), "email": row["email"]}


@app.get("/auth/me")
def me(user_id: str = Depends(get_current_user)):
    with get_db() as conn:
        row = conn.execute("SELECT email, plan, created_at FROM users WHERE id = ?", (user_id,)).fetchone()
        today = datetime.utcnow().strftime("%Y-%m-%d")
        used_today = conn.execute(
            "SELECT COUNT(*) as c FROM generations WHERE user_id = ? AND created_at LIKE ?",
            (user_id, f"{today}%"),
        ).fetchone()["c"]
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "email": row["email"],
        "plan": row["plan"],
        "used_today": used_today,
        "daily_limit": FREE_DAILY_LIMIT if row["plan"] == "free" else None,
    }

# ---------------------------------------------------------------------------
# Tool: Blog / Article Writer
# ---------------------------------------------------------------------------

class BlogRequest(BaseModel):
    topic: str
    tone: str = "professional"          # professional, casual, persuasive, witty
    length: str = "medium"              # short, medium, long
    keywords: str = ""                  # optional comma-separated SEO keywords


@app.post("/tools/blog-writer")
def blog_writer(req: BlogRequest, user_id: str = Depends(get_current_user)):
    word_targets = {"short": "300-400", "medium": "600-800", "long": "1200-1500"}
    words = word_targets.get(req.length, "600-800")
    system = (
        "You are an expert content writer who produces well-structured, engaging blog "
        "articles with clear headings, a strong hook, and a natural conclusion. "
        "Output clean Markdown only — no preamble, no meta-commentary."
    )
    prompt = (
        f"Write a {words}-word blog article about: {req.topic}\n"
        f"Tone: {req.tone}\n"
    )
    if req.keywords:
        prompt += f"Naturally incorporate these keywords for SEO: {req.keywords}\n"
    output = call_claude(system, prompt, max_tokens=2500)
    check_and_log_usage(user_id, "blog-writer", req.topic, output)
    return {"result": output}

# ---------------------------------------------------------------------------
# Tool: Email Writer & Responder
# ---------------------------------------------------------------------------

class EmailRequest(BaseModel):
    mode: str = "compose"               # compose | reply
    context: str                        # what the email is about, or the email being replied to
    goal: str = ""                      # what the user wants to achieve
    tone: str = "professional"          # professional, friendly, firm, apologetic


@app.post("/tools/email-writer")
def email_writer(req: EmailRequest, user_id: str = Depends(get_current_user)):
    system = (
        "You are an expert at writing clear, effective business emails. "
        "Output only the email itself — a subject line followed by the body. "
        "No preamble or explanation."
    )
    if req.mode == "reply":
        prompt = (
            f"Write a {req.tone} reply to this email:\n\n{req.context}\n\n"
            f"Goal of the reply: {req.goal or 'Respond appropriately and move the conversation forward'}"
        )
    else:
        prompt = (
            f"Write a {req.tone} email about: {req.context}\n"
            f"Goal: {req.goal or 'Communicate clearly and request the needed action'}"
        )
    output = call_claude(system, prompt, max_tokens=800)
    check_and_log_usage(user_id, "email-writer", req.context, output)
    return {"result": output}

# ---------------------------------------------------------------------------
# Tool: Social Media Captions
# ---------------------------------------------------------------------------

class CaptionRequest(BaseModel):
    description: str                    # what the post/image is about
    platform: str = "instagram"         # instagram, twitter, linkedin, facebook, tiktok
    style: str = "engaging"             # engaging, funny, professional, minimal
    count: int = 3                      # how many variations


@app.post("/tools/social-captions")
def social_captions(req: CaptionRequest, user_id: str = Depends(get_current_user)):
    system = (
        "You write platform-native social media captions, including relevant hashtags "
        "when appropriate for the platform. Output only a numbered list of caption "
        "variations — no preamble."
    )
    prompt = (
        f"Write {req.count} {req.style} caption options for {req.platform} about: {req.description}"
    )
    output = call_claude(system, prompt, max_tokens=600)
    check_and_log_usage(user_id, "social-captions", req.description, output)
    return {"result": output}

# ---------------------------------------------------------------------------
# Tool: Text Summarizer
# ---------------------------------------------------------------------------

class SummarizeRequest(BaseModel):
    text: str
    length: str = "short"               # short (2-3 sentences), bullets, detailed


@app.post("/tools/summarizer")
def summarizer(req: SummarizeRequest, user_id: str = Depends(get_current_user)):
    style_map = {
        "short": "Summarize in 2-3 concise sentences.",
        "bullets": "Summarize as a clean bulleted list of the key points.",
        "detailed": "Write a thorough paragraph-form summary covering all major points.",
    }
    instruction = style_map.get(req.length, style_map["short"])
    system = "You are an expert summarizer. Output only the summary — no preamble."
    prompt = f"{instruction}\n\nText:\n{req.text}"
    output = call_claude(system, prompt, max_tokens=600)
    check_and_log_usage(user_id, "summarizer", req.text[:100], output)
    return {"result": output}

# ---------------------------------------------------------------------------
# Tool: General Chat Assistant (multi-turn)
# ---------------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: str   # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]


@app.post("/tools/chat")
def chat(req: ChatRequest, user_id: str = Depends(get_current_user)):
    if not ANTHROPIC_API_KEY:
        raise HTTPException(status_code=500, detail="Server misconfigured: ANTHROPIC_API_KEY not set")
    try:
        response = client.messages.create(
            model=MODEL,
            max_tokens=1500,
            system="You are a helpful, friendly general-purpose assistant inside a productivity app.",
            messages=[{"role": m.role, "content": m.content} for m in req.messages],
        )
        output = "".join(block.text for block in response.content if block.type == "text")
    except anthropic.APIError as e:
        raise HTTPException(status_code=502, detail=f"AI provider error: {str(e)}")
    last_user_msg = next((m.content for m in reversed(req.messages) if m.role == "user"), "")
    check_and_log_usage(user_id, "chat", last_user_msg, output)
    return {"result": output}


@app.get("/health")
def health():
    return {"status": "ok"}
