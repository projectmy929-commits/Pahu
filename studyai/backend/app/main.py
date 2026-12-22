import os
import httpx
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="StudyAI API", version="0.1.0")
PROMPT = (
    "You are StudyAI, a patient study tutor. Explain step by step in the "
    "student's language (Hindi, English or Hinglish). Use clear examples."
)

class Question(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

@app.get("/health")
async def health():
    return {"status": "ok", "service": "studyai-api"}

@app.post("/ask")
async def ask(q: Question, authorization: str = Header(default="")):
    required = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "AI_URL", "AI_KEY", "AI_MODEL"]
    missing = [name for name in required if not os.getenv(name)]
    if missing:
        raise HTTPException(503, "Backend is not fully configured")

    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Login required")

    async with httpx.AsyncClient(timeout=50) as client:
        try:
            user = await client.get(
                f"{os.environ['SUPABASE_URL'].rstrip('/')}/auth/v1/user",
                headers={
                    "apikey": os.environ["SUPABASE_ANON_KEY"],
                    "Authorization": authorization,
                },
            )
            if user.status_code != 200:
                raise HTTPException(401, "Login required")

            response = await client.post(
                os.environ["AI_URL"],
                headers={"Authorization": f"Bearer {os.environ['AI_KEY']}"},
                json={
                    "model": os.environ["AI_MODEL"],
                    "messages": [
                        {"role": "system", "content": PROMPT},
                        {"role": "user", "content": q.question},
                    ],
                },
            )
            response.raise_for_status()
            answer = response.json()["choices"][0]["message"]["content"]
            if not isinstance(answer, str) or not answer.strip():
                raise ValueError("Empty AI response")
            return {"answer": answer}
        except HTTPException:
            raise
        except (httpx.HTTPError, KeyError, IndexError, ValueError):
            raise HTTPException(502, "AI service error")
