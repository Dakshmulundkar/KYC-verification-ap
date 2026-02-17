"""
Verification API Routes
Routes for name matching, face recognition, and liveness detection
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
import cv2
import numpy as np
import logging

from services.name_matching_service import NameMatchingService
from services.face_recognition_service import FaceRecognitionService
from services.liveness_detection_service import LivenessDetectionService
from services.address_normalization_service import AddressNormalizationService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/verification", tags=["verification"])

# Initialize services
name_service = NameMatchingService()
face_service = FaceRecognitionService()
liveness_service = LivenessDetectionService()
address_service = AddressNormalizationService()


class NameMatchRequest(BaseModel):
    name1: str
    name2: str


class NameMatchResponse(BaseModel):
    match_score: float
    match_level: str
    explanation: str
    can_auto_approve: bool
    recommendation: str


@router.post("/name-match", response_model=NameMatchResponse)
async def match_names(request: NameMatchRequest):
    """
    Match two names with Indian naming conventions
    
    Args:
        request: Names to compare
        
    Returns:
        Name matching results
    """
    try:
        result = name_service.match_names(request.name1, request.name2)
        return result
        
    except Exception as e:
        logger.error(f"Error matching names: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/face-match")
async def match_faces(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...)
):
    """
    Compare two face images
    
    Args:
        file1: First face image
        file2: Second face image
        
    Returns:
        Face matching results
    """
    try:
        # Read images
        contents1 = await file1.read()
        contents2 = await file2.read()
        
        nparr1 = np.frombuffer(contents1, np.uint8)
        nparr2 = np.frombuffer(contents2, np.uint8)
        
        image1 = cv2.imdecode(nparr1, cv2.IMREAD_COLOR)
        image2 = cv2.imdecode(nparr2, cv2.IMREAD_COLOR)
        
        if image1 is None or image2 is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Compare faces
        result = face_service.compare_faces(image1, image2)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error matching faces: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/face-match-multiple")
async def match_multiple_faces(
    pan_image: Optional[UploadFile] = File(None),
    aadhaar_image: Optional[UploadFile] = File(None),
    selfie_image: Optional[UploadFile] = File(None)
):
    """
    Match multiple faces (PAN, Aadhaar, Selfie)
    
    Args:
        pan_image: PAN card image
        aadhaar_image: Aadhaar card image
        selfie_image: Selfie image
        
    Returns:
        Multiple face matching results
    """
    try:
        faces = []
        
        # Load PAN image
        if pan_image:
            contents = await pan_image.read()
            nparr = np.frombuffer(contents, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if image is not None:
                # Extract face from document
                face = face_service.extract_face_from_document(image)
                if face is not None:
                    faces.append(('pan', face))
        
        # Load Aadhaar image
        if aadhaar_image:
            contents = await aadhaar_image.read()
            nparr = np.frombuffer(contents, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if image is not None:
                face = face_service.extract_face_from_document(image)
                if face is not None:
                    faces.append(('aadhaar', face))
        
        # Load Selfie image
        if selfie_image:
            contents = await selfie_image.read()
            nparr = np.frombuffer(contents, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if image is not None:
                faces.append(('selfie', image))
        
        if len(faces) < 2:
            raise HTTPException(
                status_code=400,
                detail="At least 2 images required for comparison"
            )
        
        # Match all faces
        result = face_service.match_multiple_faces(faces)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error matching multiple faces: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/liveness")
async def detect_liveness(
    image: UploadFile = File(...),
    video_frames: Optional[List[UploadFile]] = File(None)
):
    """
    Detect liveness in selfie image
    
    Args:
        image: Selfie image
        video_frames: Optional video frames for blink detection
        
    Returns:
        Liveness detection results
    """
    try:
        # Read main image
        contents = await image.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Read video frames if provided
        frames = None
        if video_frames:
            frames = []
            for frame_file in video_frames:
                frame_contents = await frame_file.read()
                frame_nparr = np.frombuffer(frame_contents, np.uint8)
                frame = cv2.imdecode(frame_nparr, cv2.IMREAD_COLOR)
                if frame is not None:
                    frames.append(frame)
        
        # Detect liveness
        result = liveness_service.detect_liveness(img, frames)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error detecting liveness: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/detect-faces")
async def detect_faces(file: UploadFile = File(...)):
    """
    Detect faces in image
    
    Args:
        file: Image file
        
    Returns:
        List of detected face bounding boxes
    """
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        faces = face_service.detect_faces(image)
        
        return {
            'faces_detected': len(faces),
            'bounding_boxes': [
                {'x': x, 'y': y, 'width': w, 'height': h}
                for x, y, w, h in faces
            ]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error detecting faces: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))



class AddressCompareRequest(BaseModel):
    address1: str
    address2: str


class AddressCompareMultipleRequest(BaseModel):
    addresses: List[str]


@router.post("/address-compare")
async def compare_addresses(request: AddressCompareRequest):
    """
    Compare two addresses for similarity
    
    Args:
        request: Two addresses to compare
        
    Returns:
        Address comparison results
    """
    try:
        result = address_service.calculate_similarity(
            request.address1,
            request.address2
        )
        return result
        
    except Exception as e:
        logger.error(f"Error comparing addresses: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/address-compare-multiple")
async def compare_multiple_addresses(request: AddressCompareMultipleRequest):
    """
    Compare multiple addresses for consistency
    
    Args:
        request: List of addresses to compare
        
    Returns:
        Multiple address comparison results
    """
    try:
        result = address_service.compare_multiple_addresses(request.addresses)
        return result
        
    except Exception as e:
        logger.error(f"Error comparing multiple addresses: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
