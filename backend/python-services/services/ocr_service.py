"""
OCR Service for Document Data Extraction
Extracts structured data from PAN, Aadhaar, and other documents
"""

import cv2
import numpy as np
import pytesseract
import re
from typing import Dict, Optional, Any
import logging

logger = logging.getLogger(__name__)


class OCRService:
    """Service for extracting data from document images using OCR"""
    
    def __init__(self, tesseract_cmd: Optional[str] = None):
        """
        Initialize OCR service
        
        Args:
            tesseract_cmd: Path to tesseract executable (optional)
        """
        if tesseract_cmd:
            pytesseract.pytesseract.tesseract_cmd = tesseract_cmd
    
    def extract_pan_data(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Extracts PAN number, name, DOB from PAN card
        
        Args:
            image: Input PAN card image
            
        Returns:
            Dictionary with extracted PAN data
        """
        try:
            # Preprocess image
            preprocessed = self.preprocess_image(image)
            
            # Run OCR
            text = pytesseract.image_to_string(preprocessed, lang='eng+hin')
            
            # Extract PAN number
            pan_number = self._extract_pan_number(text)
            
            # Extract name
            name = self._extract_name(text)
            
            # Extract DOB
            dob = self._extract_dob(text)
            
            # Detect signature
            signature_detected = self._detect_signature(image)
            
            # Calculate confidence
            confidence = self._calculate_confidence(pan_number, name, dob)
            
            return {
                'pan_number': pan_number,
                'name': name,
                'dob': dob,
                'signature_detected': signature_detected,
                'confidence': confidence,
                'raw_text': text
            }
            
        except Exception as e:
            logger.error(f"Error extracting PAN data: {str(e)}")
            return {
                'pan_number': None,
                'name': None,
                'dob': None,
                'signature_detected': False,
                'confidence': 0,
                'error': str(e)
            }
    
    def extract_aadhaar_data(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Extracts Aadhaar number, name, DOB, address from Aadhaar card
        
        Args:
            image: Input Aadhaar card image
            
        Returns:
            Dictionary with extracted Aadhaar data
        """
        try:
            # Preprocess image
            preprocessed = self.preprocess_image(image)
            
            # Run OCR
            text = pytesseract.image_to_string(preprocessed, lang='eng+hin')
            
            # Extract Aadhaar number
            aadhaar_number = self._extract_aadhaar_number(text)
            
            # Extract name
            name = self._extract_name(text)
            
            # Extract DOB
            dob = self._extract_dob(text)
            
            # Extract gender
            gender = self._extract_gender(text)
            
            # Extract address
            address = self._extract_address(text)
            
            # Calculate confidence
            confidence = self._calculate_confidence(aadhaar_number, name, dob, address)
            
            return {
                'aadhaar_number': aadhaar_number,
                'name': name,
                'dob': dob,
                'gender': gender,
                'address': address,
                'confidence': confidence,
                'raw_text': text
            }
            
        except Exception as e:
            logger.error(f"Error extracting Aadhaar data: {str(e)}")
            return {
                'aadhaar_number': None,
                'name': None,
                'dob': None,
                'gender': None,
                'address': None,
                'confidence': 0,
                'error': str(e)
            }
    
    def preprocess_image(self, image: np.ndarray) -> np.ndarray:
        """
        Preprocesses image for better OCR accuracy
        
        Args:
            image: Input image
            
        Returns:
            Preprocessed image
        """
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply bilateral filter to reduce noise while keeping edges sharp
        denoised = cv2.bilateralFilter(gray, 9, 75, 75)
        
        # Apply adaptive thresholding
        thresh = cv2.adaptiveThreshold(
            denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY, 11, 2
        )
        
        # Dilation and erosion to remove noise
        kernel = np.ones((1, 1), np.uint8)
        processed = cv2.dilate(thresh, kernel, iterations=1)
        processed = cv2.erode(processed, kernel, iterations=1)
        
        return processed
    
    def _extract_pan_number(self, text: str) -> Optional[str]:
        """
        Extracts PAN number from text
        PAN format: [A-Z]{5}[0-9]{4}[A-Z]
        """
        pan_pattern = r'[A-Z]{5}[0-9]{4}[A-Z]'
        match = re.search(pan_pattern, text.upper())
        return match.group() if match else None
    
    def _extract_aadhaar_number(self, text: str) -> Optional[str]:
        """
        Extracts Aadhaar number from text
        Aadhaar format: 12 digits (may have spaces)
        """
        # Remove all non-digits
        digits = re.sub(r'\D', '', text)
        
        # Look for 12 consecutive digits
        aadhaar_pattern = r'\d{12}'
        match = re.search(aadhaar_pattern, digits)
        
        if match:
            aadhaar = match.group()
            # Format as XXXX XXXX XXXX
            return f"{aadhaar[:4]} {aadhaar[4:8]} {aadhaar[8:]}"
        
        return None
    
    def _extract_name(self, text: str) -> Optional[str]:
        """
        Extracts name from text
        Looks for patterns like "Name: JOHN DOE" or just capitalized words
        """
        # Try to find name after "Name" keyword
        name_patterns = [
            r'(?:Name|NAME|name)[:\s]*([A-Z][A-Z\s]+)',
            r'(?:Name|NAME|name)[:\s]*([A-Za-z][A-Za-z\s]+)'
        ]
        
        for pattern in name_patterns:
            match = re.search(pattern, text)
            if match:
                name = match.group(1).strip()
                # Clean up the name
                name = re.sub(r'\s+', ' ', name)
                if len(name) > 3:  # Minimum name length
                    return name
        
        # Fallback: Look for lines with only capital letters
        lines = text.split('\n')
        for line in lines:
            line = line.strip()
            if re.match(r'^[A-Z\s]{5,50}$', line):
                return line
        
        return None
    
    def _extract_dob(self, text: str) -> Optional[str]:
        """
        Extracts date of birth from text
        Supports formats: DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY
        """
        dob_patterns = [
            r'(\d{2}[/-]\d{2}[/-]\d{4})',
            r'(\d{2}\.\d{2}\.\d{4})',
            r'(?:DOB|dob|Date of Birth)[:\s]*(\d{2}[/-]\d{2}[/-]\d{4})'
        ]
        
        for pattern in dob_patterns:
            match = re.search(pattern, text)
            if match:
                dob = match.group(1) if 'DOB' not in pattern else match.group(1)
                # Normalize to DD/MM/YYYY format
                dob = dob.replace('-', '/').replace('.', '/')
                return dob
        
        return None
    
    def _extract_gender(self, text: str) -> Optional[str]:
        """
        Extracts gender from text
        """
        gender_pattern = r'(?:Gender|GENDER|Sex|SEX)[:\s]*(Male|Female|M|F|MALE|FEMALE)'
        match = re.search(gender_pattern, text, re.IGNORECASE)
        
        if match:
            gender = match.group(1).upper()
            if gender in ['MALE', 'M']:
                return 'M'
            elif gender in ['FEMALE', 'F']:
                return 'F'
        
        return None
    
    def _extract_address(self, text: str) -> Optional[str]:
        """
        Extracts address from text
        """
        # Look for address after "Address" keyword
        address_pattern = r'(?:Address|ADDRESS|address)[:\s]*(.+?)(?:\n\n|\Z)'
        match = re.search(address_pattern, text, re.DOTALL)
        
        if match:
            address = match.group(1).strip()
            # Clean up address
            address = re.sub(r'\s+', ' ', address)
            address = re.sub(r'\n', ', ', address)
            if len(address) > 10:
                return address
        
        # Fallback: Look for PIN code and extract surrounding text
        pin_pattern = r'(\d{6})'
        pin_match = re.search(pin_pattern, text)
        
        if pin_match:
            pin_index = pin_match.start()
            # Get text before PIN code (likely address)
            address_text = text[max(0, pin_index - 200):pin_index + 6]
            lines = address_text.split('\n')
            # Take last few lines as address
            address = ' '.join(lines[-3:]).strip()
            if len(address) > 10:
                return address
        
        return None
    
    def _detect_signature(self, image: np.ndarray) -> bool:
        """
        Detects if signature is present in image
        Simple heuristic based on edge density in lower portion
        """
        height, width = image.shape[:2]
        
        # Check bottom 20% of image for signature
        signature_region = image[int(height * 0.8):, :]
        
        # Convert to grayscale
        gray = cv2.cvtColor(signature_region, cv2.COLOR_BGR2GRAY)
        
        # Apply edge detection
        edges = cv2.Canny(gray, 50, 150)
        
        # Calculate edge density
        edge_density = np.sum(edges > 0) / edges.size
        
        # If edge density is above threshold, signature likely present
        return edge_density > 0.05
    
    def _calculate_confidence(self, *fields) -> int:
        """
        Calculates overall confidence score based on extracted fields
        
        Args:
            *fields: Variable number of extracted field values
            
        Returns:
            Confidence score (0-100)
        """
        non_none_fields = sum(1 for field in fields if field is not None)
        total_fields = len(fields)
        
        if total_fields == 0:
            return 0
        
        confidence = int((non_none_fields / total_fields) * 100)
        return confidence
    
    def validate_pan_format(self, pan: str) -> bool:
        """
        Validates PAN format
        
        Args:
            pan: PAN number string
            
        Returns:
            True if valid format, False otherwise
        """
        if not pan:
            return False
        
        pan_pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]$'
        return bool(re.match(pan_pattern, pan.upper()))
