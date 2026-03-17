# backend/app/services/background_jobs.py
"""
Background Jobs Service
Handles async export jobs with status tracking.
"""

import asyncio
import uuid
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional, Callable, Any
from enum import Enum
from dataclasses import dataclass, field

logger = logging.getLogger(__name__)


class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class ExportJob:
    """Represents an export job."""
    job_id: str
    status: JobStatus = JobStatus.PENDING
    presentation_title: str = ""
    export_format: str = ""
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    download_url: Optional[str] = None
    expires_at: Optional[datetime] = None
    error_message: Optional[str] = None
    progress: int = 0
    result: Optional[bytes] = None
    

class BackgroundJobManager:
    """
    Manages background export jobs with async processing.
    """
    
    def __init__(self, job_timeout: int = 300):
        self._jobs: dict[str, ExportJob] = {}
        self._job_timeout = job_timeout
        self._cleanup_interval = 300
    
    def create_job(
        self,
        presentation_title: str,
        export_format: str
    ) -> ExportJob:
        """Create a new export job."""
        job_id = str(uuid.uuid4())[:12]
        
        job = ExportJob(
            job_id=job_id,
            status=JobStatus.PENDING,
            presentation_title=presentation_title,
            export_format=export_format,
            created_at=datetime.now(timezone.utc),
            expires_at=datetime.now(timezone.utc) + timedelta(hours=24)
        )
        
        self._jobs[job_id] = job
        logger.info(f"Created job {job_id} for {export_format} export")
        
        return job
    
    def get_job(self, job_id: str) -> Optional[ExportJob]:
        """Get a job by ID."""
        return self._jobs.get(job_id)
    
    def get_job_status(self, job_id: str) -> Optional[dict]:
        """Get job status for API response."""
        job = self._jobs.get(job_id)
        if not job:
            return None
        
        return {
            "job_id": job.job_id,
            "status": job.status.value,
            "presentation_title": job.presentation_title,
            "export_format": job.export_format,
            "progress": job.progress,
            "created_at": job.created_at.isoformat(),
            "started_at": job.started_at.isoformat() if job.started_at else None,
            "completed_at": job.completed_at.isoformat() if job.completed_at else None,
            "expires_at": job.expires_at.isoformat() if job.expires_at else None,
            "download_url": job.download_url if job.status == JobStatus.COMPLETED else None,
            "error": job.error_message
        }
    
    async def process_job(
        self,
        job_id: str,
        process_func: Callable,
        *args,
        **kwargs
    ):
        """
        Process a job asynchronously.
        
        Args:
            job_id: The job ID
            process_func: Async function to execute
            *args, **kwargs: Arguments to pass to the function
        """
        job = self._jobs.get(job_id)
        if not job:
            logger.error(f"Job {job_id} not found")
            return
        
        try:
            job.status = JobStatus.PROCESSING
            job.started_at = datetime.now(timezone.utc)
            
            logger.info(f"Processing job {job_id}")
            
            if asyncio.iscoroutinefunction(process_func):
                result = await process_func(*args, **kwargs)
            else:
                result = process_func(*args, **kwargs)
            
            job.result = result
            job.status = JobStatus.COMPLETED
            job.completed_at = datetime.now(timezone.utc)
            job.progress = 100
            
            logger.info(f"Job {job_id} completed successfully")
            
        except Exception as e:
            job.status = JobStatus.FAILED
            job.completed_at = datetime.now(timezone.utc)
            job.error_message = str(e)
            
            logger.error(f"Job {job_id} failed: {e}")
    
    def update_progress(self, job_id: str, progress: int):
        """Update job progress."""
        job = self._jobs.get(job_id)
        if job:
            job.progress = min(100, max(0, progress))
    
    def cleanup_expired_jobs(self):
        """Remove expired jobs from memory."""
        now = datetime.now(timezone.utc)
        expired = [
            job_id for job_id, job in self._jobs.items()
            if job.expires_at and job.expires_at < now
        ]
        
        for job_id in expired:
            del self._jobs[job_id]
            logger.info(f"Cleaned up expired job {job_id}")
    
    def list_jobs(self, status: Optional[JobStatus] = None) -> list[dict]:
        """List all jobs, optionally filtered by status."""
        jobs = self._jobs.values()
        
        if status:
            jobs = [j for j in jobs if j.status == status]
        
        return [
            {
                "job_id": j.job_id,
                "status": j.status.value,
                "presentation_title": j.presentation_title,
                "export_format": j.export_format,
                "progress": j.progress,
                "created_at": j.created_at.isoformat()
            }
            for j in jobs
        ]


job_manager = BackgroundJobManager()


async def export_with_progress(
    job_id: str,
    presentation,
    export_func: Callable,
    format: str,
    **kwargs
) -> bytes:
    """
    Run export with progress updates.
    
    Args:
        job_id: Job ID for tracking
        presentation: Presentation object
        export_func: Export function to call
        format: Export format
        **kwargs: Additional arguments
        
    Returns:
        Export file bytes
    """
    job_manager.update_progress(job_id, 0)
    
    try:
        result = await export_func(presentation, **kwargs)
        job_manager.update_progress(job_id, 100)
        
        return result
        
    except Exception as e:
        logger.error(f"Export with progress failed: {e}")
        raise


def create_export_job(
    presentation_title: str,
    export_format: str
) -> ExportJob:
    """Create a new export job."""
    return job_manager.create_job(presentation_title, export_format)


def get_export_job(job_id: str) -> Optional[dict]:
    """Get export job status."""
    return job_manager.get_job_status(job_id)


async def process_export_job_async(
    job_id: str,
    export_func: Callable,
    *args,
    **kwargs
):
    """Process an export job in background."""
    await job_manager.process_job(job_id, export_func, *args, **kwargs)
