"""
OCR API Routes
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from pydantic import BaseModel
from typing import Dict, Any, Optional
import cv2
import numpy as np
import logging

from services.ocr_service import OCRService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/ocr", tags=["ocr"])

# Initialize service
ocr_service = OCRService()


class PANDataResponse(BaseModel):
    pan_number: Optional[str]
    name: Optional[str]
    dob: Optional[str]
    signature_detected: bool
    confidence: int
    raw_text: Optional[str] = None


class AadhaarDataResponse(BaseModel):
    aadhaar_number: Optional[str]
    name: Optional[str]
    dob: Optional[str]
    gender: Optional[str]
    address: Optional[str]
    confidence: int
    raw_text: Optional[str] = None


@router.post("/extract/pan", response_model=PANDataResponse)
async def extract_pan(file: UploadFile = File(...)):
    """
    Extract data from PAN card image
    
    Args:
        file: Uploaded PAN card image
        
    Returns:
        Extracted PAN data
    """
    try:
        # Read image file
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Extract PAN data
        result = ocr_service.extract_pan_data(image)
        
        return result
        
    except Exception as e:
        logger.error(f"Error extracting PAN data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/extract/aadhaar", response_model=AadhaarDataResponse)
async def extract_aadhaar(file: UploadFile = File(...)):
    """
    Extract data from Aadhaar card image
    
    Args:
        file: Uploaded Aadhaar card image
        
    Returns:
        Extracted Aadhaar data
    """
    try:
        # Read image file
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Extract Aadhaar data
        result = ocr_service.extract_aadhaar_data(image)
        
        return result
        
    except Exception as e:
        logger.error(f"Error extracting Aadhaar data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/extract")
async def extract_document(
    file: UploadFile = File(...),
    document_type: str = Form(...)
):
    """
    Extract data from document based on type
    
    Args:
        file: Uploaded document image
        document_type: Type of document (pan, aadhaar_front, aadhaar_back)
        
    Returns:
        Extracted document data
    """
    try:
        # Read image file
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Extract based on document type
        if document_type == "pan":
            result = ocr_service.extract_pan_data(image)
        elif document_type in ["aadhaar_front", "aadhaar_back"]:
            result = ocr_service.extract_aadhaar_data(image)
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported document type: {document_type}"
            )
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error extracting document data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/validate/pan")
async def validate_pan(pan_number: str = Form(...)):
    """
    Validate PAN number format
    
    Args:
        pan_number: PAN number to validate
        
    Returns:
        Validation result
    """
    try:
        is_valid = ocr_service.validate_pan_format(pan_number)
        
        return {
            "pan_number": pan_number,
            "valid": is_valid,
            "format": "[A-Z]{5}[0-9]{4}[A-Z]"
        }
        
    except Exception as e:
        logger.error(f"Error validating PAN: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
