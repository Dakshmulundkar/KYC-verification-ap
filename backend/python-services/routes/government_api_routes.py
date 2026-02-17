"""
Government API Routes
Mock routes for NSDL, UIDAI, CKYC, and AML/PEP APIs
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import logging

from services.mock_government_apis import mock_nsdl, mock_uidai, mock_ckyc, mock_aml_pep

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/government", tags=["government"])


# Request/Response Models
class PANVerificationRequest(BaseModel):
    pan_number: str
    name: str
    dob: str


class PANAadhaarLinkRequest(BaseModel):
    pan_number: str
    aadhaar_number: str


class AadhaarOTPRequest(BaseModel):
    aadhaar_number: str
    mobile: str


class AadhaarOTPVerifyRequest(BaseModel):
    txn_id: str
    otp: str


class CKYCCheckRequest(BaseModel):
    pan_number: str


class AMLPEPScreeningRequest(BaseModel):
    name: str
    dob: str
    country: str = 'IN'


# PAN Verification Endpoints
@router.post("/pan/verify")
async def verify_pan(request: PANVerificationRequest):
    """
    Verify PAN with NSDL (Mock)
    
    Args:
        request: PAN verification details
        
    Returns:
        PAN verification result
    """
    try:
        result = mock_nsdl.verify_pan(
            request.pan_number,
            request.name,
            request.dob
        )
        return result
        
    except Exception as e:
        logger.error(f"Error verifying PAN: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/pan/check-aadhaar-link")
async def check_pan_aadhaar_link(request: PANAadhaarLinkRequest):
    """
    Check if PAN is linked to Aadhaar (Mock)
    
    Args:
        request: PAN and Aadhaar numbers
        
    Returns:
        Linkage status
    """
    try:
        result = mock_nsdl.check_pan_aadhaar_link(
            request.pan_number,
            request.aadhaar_number
        )
        return result
        
    except Exception as e:
        logger.error(f"Error checking PAN-Aadhaar link: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# Aadhaar Verification Endpoints
@router.post("/aadhaar/send-otp")
async def send_aadhaar_otp(request: AadhaarOTPRequest):
    """
    Send OTP to Aadhaar-linked mobile (Mock)
    
    Args:
        request: Aadhaar and mobile number
        
    Returns:
        OTP transaction details
    """
    try:
        result = mock_uidai.send_otp(
            request.aadhaar_number,
            request.mobile
        )
        return result
        
    except Exception as e:
        logger.error(f"Error sending Aadhaar OTP: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/aadhaar/verify-otp")
async def verify_aadhaar_otp(request: AadhaarOTPVerifyRequest):
    """
    Verify Aadhaar OTP and retrieve data (Mock)
    
    Args:
        request: Transaction ID and OTP
        
    Returns:
        Aadhaar data if OTP is valid
    """
    try:
        result = mock_uidai.verify_otp(
            request.txn_id,
            request.otp
        )
        return result
        
    except Exception as e:
        logger.error(f"Error verifying Aadhaar OTP: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# CKYC Endpoints
@router.post("/ckyc/check")
async def check_ckyc(request: CKYCCheckRequest):
    """
    Check CKYC registry (Mock)
    
    Args:
        request: PAN number
        
    Returns:
        CKYC status
    """
    try:
        result = mock_ckyc.check_ckyc(request.pan_number)
        return result
        
    except Exception as e:
        logger.error(f"Error checking CKYC: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# AML/PEP Screening Endpoints
@router.post("/aml-pep/screen")
async def screen_aml_pep(request: AMLPEPScreeningRequest):
    """
    Screen against AML/PEP databases (Mock)
    
    Args:
        request: Person details
        
    Returns:
        Screening results
    """
    try:
        result = mock_aml_pep.screen_person(
            request.name,
            request.dob,
            request.country
        )
        return result
        
    except Exception as e:
        logger.error(f"Error in AML/PEP screening: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
