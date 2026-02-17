"""
Liveness Detection Service
Detects if selfie is from a live person vs photo/video
"""

import cv2
import numpy as np
from typing import Dict, List, Optional, Any
import logging

logger = logging.getLogger(__name__)


class LivenessDetectionService:
    """Service for detecting liveness in selfie images"""
    
    def __init__(self):
        # Load face and eye cascades
        cascade_path = cv2.data.haarcascades
        self.face_cascade = cv2.CascadeClassifier(cascade_path + 'haarcascade_frontalface_default.xml')
        self.eye_cascade = cv2.CascadeClassifier(cascade_path + 'haarcascade_eye.xml')
        
        # Thresholds
        self.liveness_threshold = 75  # 75% confidence required
        self.ear_threshold = 0.2  # Eye aspect ratio for blink detection
    
    def detect_liveness(
        self,
        image: np.ndarray,
        video_frames: Optional[List[np.ndarray]] = None
    ) -> Dict[str, Any]:
        """
        Detect if image is from live person
        
        Args:
            image: Selfie image
            video_frames: Optional video frames for blink detection
            
        Returns:
            Dictionary with liveness results
        """
        try:
            checks = {
                'blink_detected': False,
                'micro_movements': False,
                'depth_analysis': False,
                'texture_analysis': False,
                'not_printed_photo': False,
                'not_screen_replay': False
            }
            
            # 1. Blink Detection (if video frames provided)
            if video_frames and len(video_frames) > 5:
                checks['blink_detected'] = self.detect_blink(video_frames)
                checks['micro_movements'] = self._has_natural_movement(video_frames)
            
            # 2. Depth Analysis
            checks['depth_analysis'] = self._analyze_depth(image)
            
            # 3. Texture Analysis
            checks['texture_analysis'] = self._analyze_texture(image)
            
            # 4. Print Detection
            checks['not_printed_photo'] = self._detect_print(image)
            
            # 5. Screen Replay Detection
            checks['not_screen_replay'] = self._detect_screen_replay(image)
            
            # Calculate overall confidence
            passed_checks = sum(1 for v in checks.values() if v)
            total_checks = len(checks)
            confidence = (passed_checks / total_checks) * 100
            
            is_live = confidence >= self.liveness_threshold
            
            return {
                'is_live': is_live,
                'confidence': round(confidence, 2),
                'indicators': checks,
                'passed_checks': passed_checks,
                'total_checks': total_checks
            }
            
        except Exception as e:
            logger.error(f"Error detecting liveness: {str(e)}")
            return {
                'is_live': False,
                'confidence': 0,
                'indicators': {},
                'error': str(e)
            }
    
    def detect_blink(self, frames: List[np.ndarray]) -> bool:
        """
        Detect eye blink in video frames
        
        Args:
            frames: List of video frames
            
        Returns:
            True if blink detected
        """
        try:
            ear_values = []
            
            for frame in frames:
                ear = self._calculate_eye_aspect_ratio(frame)
                if ear is not None:
                    ear_values.append(ear)
            
            if not ear_values:
                return False
            
            # Check if EAR drops below threshold and rises again (blink pattern)
            min_ear = min(ear_values)
            max_ear = max(ear_values)
            
            # Blink detected if EAR drops significantly and recovers
            blink_detected = min_ear < self.ear_threshold and max_ear > 0.25
            
            return blink_detected
            
        except Exception as e:
            logger.error(f"Error detecting blink: {str(e)}")
            return False
    
    def _calculate_eye_aspect_ratio(self, frame: np.ndarray) -> Optional[float]:
        """
        Calculate Eye Aspect Ratio (EAR) for blink detection
        
        Args:
            frame: Video frame
            
        Returns:
            EAR value or None
        """
        try:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # Detect faces
            faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(faces) == 0:
                return None
            
            # Get first face
            (x, y, w, h) = faces[0]
            face_roi = gray[y:y+h, x:x+w]
            
            # Detect eyes in face region
            eyes = self.eye_cascade.detectMultiScale(face_roi, 1.1, 5)
            
            if len(eyes) < 2:
                return None
            
            # Calculate average eye height/width ratio
            ear_values = []
            for (ex, ey, ew, eh) in eyes:
                ear = eh / ew if ew > 0 else 0
                ear_values.append(ear)
            
            return np.mean(ear_values) if ear_values else None
            
        except Exception as e:
            logger.error(f"Error calculating EAR: {str(e)}")
            return None
    
    def _has_natural_movement(self, frames: List[np.ndarray]) -> bool:
        """
        Check for natural micro-movements in face position
        
        Args:
            frames: List of video frames
            
        Returns:
            True if natural movement detected
        """
        try:
            positions = []
            
            for frame in frames:
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
                
                if len(faces) > 0:
                    (x, y, w, h) = faces[0]
                    center_x = x + w // 2
                    center_y = y + h // 2
                    positions.append((center_x, center_y))
            
            if len(positions) < 3:
                return False
            
            # Calculate movement variance
            positions_array = np.array(positions)
            variance = np.var(positions_array, axis=0)
            
            # Natural movement should have some variance but not too much
            has_movement = np.any(variance > 5) and np.all(variance < 100)
            
            return has_movement
            
        except Exception as e:
            logger.error(f"Error detecting movement: {str(e)}")
            return False
    
    def _analyze_depth(self, image: np.ndarray) -> bool:
        """
        Analyze depth to detect flat surfaces (printed photos)
        
        Args:
            image: Input image
            
        Returns:
            True if realistic depth detected
        """
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Calculate gradient magnitude (edge strength)
            sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
            sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
            gradient_magnitude = np.sqrt(sobelx**2 + sobely**2)
            
            # Real faces have varied depth, printed photos are flat
            gradient_variance = np.var(gradient_magnitude)
            
            # Higher variance indicates depth variation (real face)
            has_depth = gradient_variance > 1000
            
            return has_depth
            
        except Exception as e:
            logger.error(f"Error analyzing depth: {str(e)}")
            return False
    
    def _analyze_texture(self, image: np.ndarray) -> bool:
        """
        Analyze texture to detect printed photos
        
        Args:
            image: Input image
            
        Returns:
            True if realistic texture detected
        """
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Detect faces
            faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(faces) == 0:
                return False
            
            # Get face region
            (x, y, w, h) = faces[0]
            face_region = gray[y:y+h, x:x+w]
            
            # Calculate Local Binary Pattern (LBP) for texture analysis
            lbp = self._calculate_lbp(face_region)
            
            # Real skin has specific texture patterns
            texture_variance = np.var(lbp)
            
            # Good texture variance indicates real skin
            has_realistic_texture = texture_variance > 100
            
            return has_realistic_texture
            
        except Exception as e:
            logger.error(f"Error analyzing texture: {str(e)}")
            return False
    
    def _calculate_lbp(self, image: np.ndarray) -> np.ndarray:
        """
        Calculate Local Binary Pattern for texture analysis
        
        Args:
            image: Grayscale image
            
        Returns:
            LBP image
        """
        rows, cols = image.shape
        lbp = np.zeros((rows-2, cols-2), dtype=np.uint8)
        
        for i in range(1, rows-1):
            for j in range(1, cols-1):
                center = image[i, j]
                code = 0
                
                # Compare with 8 neighbors
                code |= (image[i-1, j-1] > center) << 7
                code |= (image[i-1, j] > center) << 6
                code |= (image[i-1, j+1] > center) << 5
                code |= (image[i, j+1] > center) << 4
                code |= (image[i+1, j+1] > center) << 3
                code |= (image[i+1, j] > center) << 2
                code |= (image[i+1, j-1] > center) << 1
                code |= (image[i, j-1] > center) << 0
                
                lbp[i-1, j-1] = code
        
        return lbp
    
    def _detect_print(self, image: np.ndarray) -> bool:
        """
        Detect if image is from a printed photo
        
        Args:
            image: Input image
            
        Returns:
            True if NOT a printed photo
        """
        try:
            # Convert to LAB color space
            lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
            
            # Printed photos often have limited color range
            l_channel = lab[:, :, 0]
            color_range = np.max(l_channel) - np.min(l_channel)
            
            # Real photos have wider color range
            not_printed = color_range > 100
            
            return not_printed
            
        except Exception as e:
            logger.error(f"Error detecting print: {str(e)}")
            return True  # Assume not printed if error
    
    def _detect_screen_replay(self, image: np.ndarray) -> bool:
        """
        Detect if image is from a screen replay
        
        Args:
            image: Input image
            
        Returns:
            True if NOT a screen replay
        """
        try:
            # Screen replays often have:
            # 1. Moiré patterns
            # 2. Lower contrast
            # 3. Specific frequency patterns
            
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Calculate frequency spectrum
            f_transform = np.fft.fft2(gray)
            f_shift = np.fft.fftshift(f_transform)
            magnitude_spectrum = np.abs(f_shift)
            
            # Screen replays have specific frequency peaks
            # Real images have more distributed frequencies
            spectrum_variance = np.var(magnitude_spectrum)
            
            # Higher variance indicates real image
            not_screen_replay = spectrum_variance > 1e10
            
            return not_screen_replay
            
        except Exception as e:
            logger.error(f"Error detecting screen replay: {str(e)}")
            return True  # Assume not screen replay if error
