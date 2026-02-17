"""
Quality Check Service for Document Images
Performs real-time quality validation using computer vision
"""

import cv2
import numpy as np
from typing import Dict, List, Tuple, Any
import logging

logger = logging.getLogger(__name__)


class QualityCheckService:
    """Service for checking document image quality"""
    
    def __init__(self):
        self.min_quality_score = 70
        
    def check_document_quality(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Analyzes document image quality
        
        Args:
            image: Input image as numpy array (BGR format)
            
        Returns:
            Dictionary with quality metrics and overall score
        """
        try:
            results = {
                'score': 100,
                'issues': [],
                'can_proceed': True,
                'checks': {}
            }
            
            # 1. Brightness Check
            brightness_result = self.check_brightness(image)
            results['checks']['brightness'] = brightness_result
            if not brightness_result['passed']:
                results['score'] -= brightness_result['penalty']
                results['issues'].append(brightness_result['message'])
            
            # 2. Blur Detection
            blur_result = self.check_blur(image)
            results['checks']['blur'] = blur_result
            if not blur_result['passed']:
                results['score'] -= blur_result['penalty']
                results['issues'].append(blur_result['message'])
            
            # 3. Corner Detection
            corner_result = self.check_corners(image)
            results['checks']['corners'] = corner_result
            if not corner_result['passed']:
                results['score'] -= corner_result['penalty']
                results['issues'].append(corner_result['message'])
            
            # 4. Rotation Check
            rotation_result = self.detect_rotation(image)
            results['checks']['rotation'] = rotation_result
            if not rotation_result['passed']:
                results['score'] -= rotation_result['penalty']
                results['issues'].append(rotation_result['message'])
            
            # 5. Text Region Detection
            text_result = self.detect_text_regions(image)
            results['checks']['text_readable'] = text_result
            if not text_result['passed']:
                results['score'] -= text_result['penalty']
                results['issues'].append(text_result['message'])
            
            # Determine if can proceed
            results['can_proceed'] = results['score'] >= self.min_quality_score
            
            return results
            
        except Exception as e:
            logger.error(f"Error in quality check: {str(e)}")
            raise
    
    def check_brightness(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Checks if image brightness is adequate
        
        Args:
            image: Input image
            
        Returns:
            Dictionary with brightness check results
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        brightness = np.mean(gray)
        
        result = {
            'passed': True,
            'score': 100,
            'brightness_value': round(float(brightness), 2),
            'penalty': 0,
            'message': 'Brightness: Good'
        }
        
        if brightness < 40:
            result['passed'] = False
            result['score'] = 40
            result['penalty'] = 30
            result['message'] = 'Too dark - move to brighter area'
        elif brightness > 200:
            result['passed'] = False
            result['score'] = 60
            result['penalty'] = 20
            result['message'] = 'Too bright - avoid direct sunlight'
        elif brightness < 60:
            result['score'] = 70
            result['message'] = 'Slightly dark - consider better lighting'
        elif brightness > 180:
            result['score'] = 80
            result['message'] = 'Slightly bright - adjust lighting'
        
        return result
    
    def check_blur(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Detects blur using Laplacian variance
        
        Args:
            image: Input image
            
        Returns:
            Dictionary with blur check results
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        result = {
            'passed': True,
            'score': 100,
            'blur_value': round(float(blur_score), 2),
            'penalty': 0,
            'message': 'Focus: Sharp'
        }
        
        if blur_score < 100:
            result['passed'] = False
            result['score'] = 50
            result['penalty'] = 25
            result['message'] = 'Image blurry - hold phone steady'
        elif blur_score < 200:
            result['score'] = 75
            result['message'] = 'Slightly blurry - try to hold steadier'
        
        return result
    
    def check_corners(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Checks if all document corners are visible
        
        Args:
            image: Input image
            
        Returns:
            Dictionary with corner detection results
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply edge detection
        edges = cv2.Canny(gray, 50, 150)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        result = {
            'passed': True,
            'score': 100,
            'corners_detected': 0,
            'penalty': 0,
            'message': 'All corners visible'
        }
        
        if len(contours) == 0:
            result['passed'] = False
            result['score'] = 50
            result['penalty'] = 20
            result['message'] = 'Document not clearly visible'
            return result
        
        # Find largest contour (assumed to be document)
        largest_contour = max(contours, key=cv2.contourArea)
        
        # Approximate contour to polygon
        epsilon = 0.02 * cv2.arcLength(largest_contour, True)
        approx = cv2.approxPolyDP(largest_contour, epsilon, True)
        
        corners_detected = len(approx)
        result['corners_detected'] = corners_detected
        
        if corners_detected < 4:
            result['passed'] = False
            result['score'] = 60
            result['penalty'] = 20
            result['message'] = 'Document corners not fully visible'
        elif corners_detected > 4:
            result['score'] = 85
            result['message'] = 'Document edges detected'
        
        return result
    
    def detect_rotation(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Detects rotation angle of document
        
        Args:
            image: Input image
            
        Returns:
            Dictionary with rotation detection results
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply edge detection
        edges = cv2.Canny(gray, 50, 150)
        
        # Detect lines using Hough transform
        lines = cv2.HoughLines(edges, 1, np.pi / 180, 200)
        
        result = {
            'passed': True,
            'score': 100,
            'angle': 0.0,
            'penalty': 0,
            'message': 'Document aligned'
        }
        
        if lines is None:
            return result
        
        # Calculate average angle
        angles = []
        for line in lines[:10]:  # Use first 10 lines
            rho, theta = line[0]
            angle = np.degrees(theta) - 90
            if abs(angle) < 45:  # Filter out vertical lines
                angles.append(angle)
        
        if angles:
            avg_angle = np.mean(angles)
            result['angle'] = round(float(avg_angle), 2)
            
            if abs(avg_angle) > 5:
                result['passed'] = False
                result['score'] = 80
                result['penalty'] = 10
                result['message'] = f'Slightly tilted ({abs(avg_angle):.1f}°)'
            elif abs(avg_angle) > 2:
                result['score'] = 90
                result['message'] = f'Minor tilt ({abs(avg_angle):.1f}°)'
        
        return result
    
    def detect_text_regions(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Detects text regions in the document
        
        Args:
            image: Input image
            
        Returns:
            Dictionary with text region detection results
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply morphological operations to detect text regions
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (30, 5))
        morph = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)
        
        # Threshold
        _, thresh = cv2.threshold(morph, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Find contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Filter contours by size
        text_regions = [c for c in contours if cv2.contourArea(c) > 100]
        
        result = {
            'passed': True,
            'score': 100,
            'regions_detected': len(text_regions),
            'penalty': 0,
            'message': 'Text clearly visible'
        }
        
        if len(text_regions) < 3:
            result['passed'] = False
            result['score'] = 70
            result['penalty'] = 15
            result['message'] = 'Text not clearly visible'
        elif len(text_regions) < 5:
            result['score'] = 85
            result['message'] = 'Some text regions detected'
        
        return result
