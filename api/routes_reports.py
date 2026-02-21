from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import datetime
from bson import ObjectId

from . import schemas, auth, database

router = APIRouter()

@router.post("/", response_model=schemas.ReportResponse)
async def create_report(report_in: schemas.ReportCreate, db = Depends(database.get_db), current_user: dict = Depends(auth.get_current_user)):
    db_report = {
        "user_id": str(current_user["_id"]),
        "latitude": report_in.latitude,
        "longitude": report_in.longitude,
        "issue_type": report_in.issue_type,
        "description": report_in.description,
        "status": "PENDING",
        "created_at": datetime.utcnow()
    }
    result = await db.reports.insert_one(db_report)
    db_report["_id"] = str(result.inserted_id)
    return db_report

@router.get("/me", response_model=List[schemas.ReportResponse])
async def get_my_reports(db = Depends(database.get_db), current_user: dict = Depends(auth.get_current_user)):
    cursor = db.reports.find({"user_id": str(current_user["_id"])})
    reports = await cursor.to_list(length=100)
    for report in reports:
        report["_id"] = str(report["_id"])
    return reports

# Admin endpoint to list all
@router.get("/admin/all", response_model=List[schemas.ReportResponse])
async def get_all_reports(db = Depends(database.get_db), admin: dict = Depends(auth.require_admin)):
    cursor = db.reports.find({})
    reports = await cursor.to_list(length=500)
    for report in reports:
        report["_id"] = str(report["_id"])
    return reports

@router.put("/admin/{report_id}/status", response_model=schemas.ReportResponse)
async def update_report_status(report_id: str, status: str, db = Depends(database.get_db), admin: dict = Depends(auth.require_admin)):
    if not ObjectId.is_valid(report_id):
        raise HTTPException(status_code=400, detail="Invalid report_id format")
    
    result = await db.reports.update_one(
        {"_id": ObjectId(report_id)},
        {"$set": {"status": status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Report not found")
        
    report = await db.reports.find_one({"_id": ObjectId(report_id)})
    report["_id"] = str(report["_id"])
    return report
