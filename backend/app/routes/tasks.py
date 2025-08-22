from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
from ..ws_manager import broadcast_project

router = APIRouter(prefix="/projects/{project_id}/tasks", tags=["tasks"])

def _ensure_project(db, user_id, project_id):
    proj = db.query(models.Project).filter(models.Project.id == project_id, models.Project.owner_id == user_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    return proj

@router.get("/", response_model=List[schemas.TaskOut])
def list_tasks(project_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    _ensure_project(db, user.id, project_id)
    return db.query(models.Task).filter(models.Task.project_id == project_id).all()

@router.post("/", response_model=schemas.TaskOut)
def create_task(project_id: int, t: schemas.TaskCreate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    _ensure_project(db, user.id, project_id)
    task = models.Task(title=t.title, description=t.description or "", status=t.status, project_id=project_id)
    db.add(task); db.commit(); db.refresh(task)
    broadcast_project(project_id, {"event": "task_created", "task": schemas.TaskOut.model_validate(task).model_dump()})
    return task

@router.patch("/{task_id}", response_model=schemas.TaskOut)
def update_task(project_id: int, task_id: int, t: schemas.TaskUpdate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    _ensure_project(db, user.id, project_id)
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.project_id == project_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if t.title is not None: task.title = t.title
    if t.description is not None: task.description = t.description
    if t.status is not None: task.status = t.status
    db.commit(); db.refresh(task)
    broadcast_project(project_id, {"event": "task_updated", "task": schemas.TaskOut.model_validate(task).model_dump()})
    return task

@router.delete("/{task_id}")
def delete_task(project_id: int, task_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    _ensure_project(db, user.id, project_id)
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.project_id == project_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task); db.commit()
    broadcast_project(project_id, {"event": "task_deleted", "task_id": task_id})
    return {"ok": True}
