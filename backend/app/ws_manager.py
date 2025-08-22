from typing import Dict, Set
from fastapi import WebSocket
import json

# In-memory map: project_id -> set of WebSocket connections
project_sockets: Dict[int, Set[WebSocket]] = {}

async def register(project_id: int, ws: WebSocket):
    await ws.accept()
    project_sockets.setdefault(project_id, set()).add(ws)

def unregister(project_id: int, ws: WebSocket):
    try:
        project_sockets.get(project_id, set()).discard(ws)
    except Exception:
        pass

def broadcast_project(project_id: int, message: dict):
    # Fire-and-forget send to connected sockets (non-awaiting, best-effort)
    conns = list(project_sockets.get(project_id, set()))
    data = json.dumps(message)
    for ws in conns:
        try:
            # schedule send_text via background task on event loop
            import anyio
            anyio.from_thread.run(ws.send_text, data)
        except Exception:
            try:
                project_sockets[project_id].discard(ws)
            except Exception:
                pass
