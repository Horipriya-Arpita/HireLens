from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Job, Application, JobStatus
from app.schemas import ApplicationCreate, ApplicationStatusUpdate, ApplicationOut

router = APIRouter(tags=["applications"])


@router.post("/jobs/{job_id}/applications", response_model=ApplicationOut, status_code=201)
def apply_to_job(job_id: int, payload: ApplicationCreate, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status == JobStatus.closed:
        raise HTTPException(status_code=400, detail="This job is closed for applications")

    application = Application(job_id=job_id, **payload.model_dump())
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get("/jobs/{job_id}/applications", response_model=list[ApplicationOut])
def list_applications_for_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return (
        db.query(Application)
        .filter(Application.job_id == job_id)
        .order_by(Application.created_at.desc())
        .all()
    )


@router.patch("/applications/{application_id}/status", response_model=ApplicationOut)
def update_application_status(application_id: int, payload: ApplicationStatusUpdate, db: Session = Depends(get_db)):
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    application.status = payload.status
    db.commit()
    db.refresh(application)
    return application


@router.get("/applications/track", response_model=list[ApplicationOut])
def track_applications_by_email(email: str, db: Session = Depends(get_db)):
    applications = (
        db.query(Application)
        .filter(Application.candidate_email == email)
        .order_by(Application.created_at.desc())
        .all()
    )
    result = []
    for a in applications:
        out = ApplicationOut.model_validate(a)
        out.job_title = a.job.title
        result.append(out)
    return result