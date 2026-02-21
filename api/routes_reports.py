from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from . import models_db, schemas, auth, database

router = APIRouter()

@router.post("/", response_model=schemas.ReportResponse)
def create_report(report_in: schemas.ReportCreate, db: Session = Depends(database.get_db), current_user: models_db.User = Depends(auth.get_current_user)):
    db_report = models_db.Report(
        user_id=current_user.id,
        latitude=report_in.latitude,
        longitude=report_in.longitude,
        issue_type=report_in.issue_type,
        description=report_in.description
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return db_report

@router.get("/me", response_model=List[schemas.ReportResponse])
def get_my_reports(db: Session = Depends(database.get_db), current_user: models_db.User = Depends(auth.get_current_user)):
    return db.query(models_db.Report).filter(models_db.Report.user_id == current_user.id).all()

# Admin endpoint to list all
@router.get("/admin/all", response_model=List[schemas.ReportResponse])
def get_all_reports(db: Session = Depends(database.get_db), admin: models_db.User = Depends(auth.require_admin)):
    return db.query(models_db.Report).all()

@router.put("/admin/{report_id}/status", response_model=schemas.ReportResponse)
def update_report_status(report_id: int, status: str, db: Session = Depends(database.get_db), admin: models_db.User = Depends(auth.require_admin)):
    report = db.query(models_db.Report).filter(models_db.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    report.status = status
    db.commit()
    db.refresh(report)
    return report
