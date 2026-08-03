from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

from app.models import JobStatus, ApplicationStatus

class JobBase(BaseModel):
    title: str
    description: str
    location: Optional[str] = None


class JobCreate(JobBase):
    pass


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None


class JobOut(JobBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: JobStatus
    created_at: datetime
    updated_at: datetime


class ApplicationCreate(BaseModel):
    candidate_name: str
    candidate_email: str
    resume_url: str


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    job_id: int
    candidate_name: str
    candidate_email: str
    resume_url: str
    status: ApplicationStatus
    created_at: datetime
    updated_at: datetime
    job_title: Optional[str] = None