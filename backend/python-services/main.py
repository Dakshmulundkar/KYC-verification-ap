"""
FastAPI service for AI/ML operations in KYC Document Verification
Handles quality checking, OCR, face recognition, and verification services
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import logging
from dotenv import load_dotenv

# Import routes
from routes import quality_routes, ocr_routes, verification_routes, government_api_routes

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="KYC AI/ML Services",
    description="AI and ML services for document verification",
    version="1.0.0"
)

# Configure CORS for React Native app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(quality_routes.router)
app.include_router(ocr_routes.router)
app.include_router(verification_routes.router)
app.include_router(government_api_routes.router)

# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "KYC AI/ML Services",
        "version": "1.0.0"
    }

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "KYC AI/ML Services API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "quality_check": "/api/quality/check",
            "ocr_extract_pan": "/api/ocr/extract/pan",
            "ocr_extract_aadhaar": "/api/ocr/extract/aadhaar",
            "ocr_extract": "/api/ocr/extract",
            "validate_pan": "/api/ocr/validate/pan",
            "name_match": "/api/verification/name-match",
            "face_match": "/api/verification/face-match",
            "face_match_multiple": "/api/verification/face-match-multiple",
            "liveness_detect": "/api/verification/liveness",
            "detect_faces": "/api/verification/detect-faces",
            "pan_verify": "/api/government/pan/verify",
            "pan_aadhaar_link": "/api/government/pan/check-aadhaar-link",
            "aadhaar_send_otp": "/api/government/aadhaar/send-otp",
            "aadhaar_verify_otp": "/api/government/aadhaar/verify-otp",
            "ckyc_check": "/api/government/ckyc/check",
            "aml_pep_screen": "/api/government/aml-pep/screen"
        }
    }

if __name__ == "__main__":
    port = int(os.getenv("PYTHON_SERVICE_PORT", 8000))
    logger.info(f"Starting KYC AI/ML Services on port {port}")
    logger.info("Available services: Quality Check, OCR, Name Matching, Face Recognition, Liveness Detection")
    uvicorn.run(app, host="0.0.0.0", port=port)
