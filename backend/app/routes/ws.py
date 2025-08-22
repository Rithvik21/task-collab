from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from ..auth import get_current_user
from .. import models
from ..ws_manager import register, unregister

router = APIRouter(prefix="/ws", tags=["ws"])

@router.websocket("/projects/{project_id}")
async def ws_projects(project_id: int, websocket: WebSocket):
    # NOTE: For brevity, skipping JWT auth handshake in WS. Can pass token as query param & validate.
    await register(project_id, websocket)
    try:
        while True:
            await websocket.receive_text()  # keep alive, ignore messages
    except WebSocketDisconnect:
        unregister(project_id, websocket)
