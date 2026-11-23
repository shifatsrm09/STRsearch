from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import clients, recommendations, feedback, markets

app = FastAPI(
    title="STR Search - Acquisitions Desk API",
    description="Underwriting, recommendation engine, and market guidance for STR Search acquisitions reps.",
    version="1.0.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(clients.router)
app.include_router(recommendations.router)
app.include_router(feedback.router)
app.include_router(markets.router)

@app.get("/health")
def health_check():
    return {"status": "ok", "app": "STR Search Match Desk", "version": "1.0.0"}
