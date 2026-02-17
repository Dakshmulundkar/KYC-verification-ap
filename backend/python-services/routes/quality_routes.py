"""
Quality Check API Routes
"""

from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
import cv2
import numpy as np
import logging

from services.quality_check_service import QualityCheckService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/quality", tags=["quality"])

# Initialize service
quality_service = QualityCheckService()


class QualityCheckResponse(BaseModel):
    score: int
    issues: list
    can_proceed: bool
    checks: Dict[str, Any]


@router.post("/check", response_model=QualityCheckResponse)
async def check_quality(file: UploadFile = File(...)):
    """
    Check document image quality
    
    Args:
        file: Uploaded image file
        
    Returns:
        Quality check results with score and issues
    """
    try:
        # Read image file
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Perform quality check
        result = quality_service.check_document_quality(image)
        
        return result
        
    except Exception as e:
        logger.error(f"Error in quality check: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/check/brightness")
async def check_brightness(file: UploadFile = File(...)):
    """Check only brightness of image"""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        result = quality_service.check_brightness(image)
        return result
        
    except Exception as e:
        logger.error(f"Error checking brightness: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/check/blur")
async def check_blur(file: UploadFile = File(...)):
    """Check only blur of image"""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        result = quality_service.check_blur(image)
        return result
        
    except Exception as e:
        logger.error(f"Error checking blur: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
