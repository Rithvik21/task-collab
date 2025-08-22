from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .config import CORS_ORIGINS
from .routes import users, projects, tasks, ws

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Task Collaboration API")

origins = [o.strip() for o in CORS_ORIGINS.split(",")] if isinstance(CORS_ORIGINS, str) else ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(ws.router)

@app.get("/health")
def health():
    return {"status": "ok"}
