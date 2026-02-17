"""
Face Recognition Service
Matches faces across documents using FaceNet/DeepFace
"""

import cv2
import numpy as np
from typing import Dict, List, Tuple, Any, Optional
import logging

logger = logging.getLogger(__name__)

# Try to import deepface, fallback to basic implementation if not available
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
except ImportError:
    logger.warning("DeepFace not available. Using basic face detection.")
    DEEPFACE_AVAILABLE = False


class FaceRecognitionService:
    """Service for face recognition and matching"""
    
    def __init__(self):
        self.model_name = 'Facenet' if DEEPFACE_AVAILABLE else 'basic'
        self.distance_metric = 'cosine'
        self.similarity_threshold = 70  # 70% similarity required
        
        # Load face cascade for basic detection
        cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        self.face_cascade = cv2.CascadeClassifier(cascade_path)
    
    def compare_faces(
        self,
        face1_img: np.ndarray,
        face2_img: np.ndarray
    ) -> Dict[str, Any]:
        """
        Compare two face images
        
        Args:
            face1_img: First face image
            face2_img: Second face image
            
        Returns:
            Dictionary with match results
        """
        try:
            if DEEPFACE_AVAILABLE:
                return self._compare_with_deepface(face1_img, face2_img)
            else:
                return self._compare_basic(face1_img, face2_img)
                
        except Exception as e:
            logger.error(f"Error comparing faces: {str(e)}")
            return {
                'match_score': 0,
                'same_person': False,
                'confidence': 0,
                'error': str(e)
            }
    
    def match_multiple_faces(
        self,
        faces: List[Tuple[str, np.ndarray]]
    ) -> Dict[str, Any]:
        """
        Match multiple faces (PAN, Aadhaar, Selfie)
        
        Args:
            faces: List of tuples (source_name, image)
            
        Returns:
            Dictionary with all pairwise comparisons
        """
        try:
            results = {}
            
            # Compare all pairs
            for i in range(len(faces)):
                for j in range(i + 1, len(faces)):
                    source1, img1 = faces[i]
                    source2, img2 = faces[j]
                    
                    comparison_key = f"{source1}_{source2}_match"
                    comparison = self.compare_faces(img1, img2)
                    
                    results[comparison_key] = comparison['match_score']
            
            # Calculate overall confidence
            if results:
                overall_confidence = sum(results.values()) / len(results)
                same_person = overall_confidence >= self.similarity_threshold
            else:
                overall_confidence = 0
                same_person = False
            
            return {
                **results,
                'same_person': same_person,
                'overall_confidence': round(overall_confidence, 2),
                'method': self.model_name
            }
            
        except Exception as e:
            logger.error(f"Error matching multiple faces: {str(e)}")
            return {
                'same_person': False,
                'overall_confidence': 0,
                'error': str(e)
            }
    
    def extract_face_embedding(self, image: np.ndarray) -> Optional[np.ndarray]:
        """
        Extract face embedding using FaceNet
        
        Args:
            image: Input image
            
        Returns:
            Face embedding vector or None
        """
        try:
            if not DEEPFACE_AVAILABLE:
                return None
            
            # DeepFace expects image path or numpy array
            embedding = DeepFace.represent(
                img_path=image,
                model_name=self.model_name,
                enforce_detection=False
            )
            
            return np.array(embedding[0]['embedding'])
            
        except Exception as e:
            logger.error(f"Error extracting face embedding: {str(e)}")
            return None
    
    def detect_faces(self, image: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """
        Detect faces in image
        
        Args:
            image: Input image
            
        Returns:
            List of face bounding boxes (x, y, w, h)
        """
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(30, 30)
            )
            
            return [(int(x), int(y), int(w), int(h)) for x, y, w, h in faces]
            
        except Exception as e:
            logger.error(f"Error detecting faces: {str(e)}")
            return []
    
    def _compare_with_deepface(
        self,
        face1_img: np.ndarray,
        face2_img: np.ndarray
    ) -> Dict[str, Any]:
        """Compare faces using DeepFace"""
        try:
            result = DeepFace.verify(
                img1_path=face1_img,
                img2_path=face2_img,
                model_name=self.model_name,
                distance_metric=self.distance_metric,
                enforce_detection=False
            )
            
            # Convert distance to similarity (0-100)
            distance = result['distance']
            
            # For cosine distance: 0 = identical, 1 = completely different
            # Convert to similarity percentage
            similarity = (1 - distance) * 100
            similarity = max(0, min(100, similarity))  # Clamp to 0-100
            
            same_person = similarity >= self.similarity_threshold
            
            return {
                'match_score': round(similarity, 2),
                'same_person': same_person,
                'confidence': round(similarity, 2),
                'distance': round(distance, 4),
                'method': self.model_name
            }
            
        except Exception as e:
            logger.error(f"DeepFace comparison error: {str(e)}")
            raise
    
    def _compare_basic(
        self,
        face1_img: np.ndarray,
        face2_img: np.ndarray
    ) -> Dict[str, Any]:
        """
        Basic face comparison using histogram correlation
        (Fallback when DeepFace is not available)
        """
        try:
            # Detect faces
            faces1 = self.detect_faces(face1_img)
            faces2 = self.detect_faces(face2_img)
            
            if not faces1 or not faces2:
                return {
                    'match_score': 0,
                    'same_person': False,
                    'confidence': 0,
                    'error': 'No faces detected',
                    'method': 'basic'
                }
            
            # Extract face regions
            x1, y1, w1, h1 = faces1[0]
            x2, y2, w2, h2 = faces2[0]
            
            face1_region = face1_img[y1:y1+h1, x1:x1+w1]
            face2_region = face2_img[y2:y2+h2, x2:x2+w2]
            
            # Resize to same size
            size = (100, 100)
            face1_resized = cv2.resize(face1_region, size)
            face2_resized = cv2.resize(face2_region, size)
            
            # Convert to grayscale
            gray1 = cv2.cvtColor(face1_resized, cv2.COLOR_BGR2GRAY)
            gray2 = cv2.cvtColor(face2_resized, cv2.COLOR_BGR2GRAY)
            
            # Calculate histogram correlation
            hist1 = cv2.calcHist([gray1], [0], None, [256], [0, 256])
            hist2 = cv2.calcHist([gray2], [0], None, [256], [0, 256])
            
            correlation = cv2.compareHist(hist1, hist2, cv2.HISTCMP_CORREL)
            
            # Convert correlation to percentage
            similarity = correlation * 100
            same_person = similarity >= self.similarity_threshold
            
            return {
                'match_score': round(similarity, 2),
                'same_person': same_person,
                'confidence': round(similarity, 2),
                'method': 'basic_histogram',
                'note': 'Using basic comparison. Install deepface for better accuracy.'
            }
            
        except Exception as e:
            logger.error(f"Basic comparison error: {str(e)}")
            return {
                'match_score': 0,
                'same_person': False,
                'confidence': 0,
                'error': str(e),
                'method': 'basic'
            }
    
    def extract_face_from_document(self, image: np.ndarray) -> Optional[np.ndarray]:
        """
        Extract face region from document image
        
        Args:
            image: Document image
            
        Returns:
            Cropped face image or None
        """
        try:
            faces = self.detect_faces(image)
            
            if not faces:
                return None
            
            # Get largest face
            largest_face = max(faces, key=lambda f: f[2] * f[3])
            x, y, w, h = largest_face
            
            # Add padding
            padding = int(w * 0.2)
            x = max(0, x - padding)
            y = max(0, y - padding)
            w = min(image.shape[1] - x, w + 2 * padding)
            h = min(image.shape[0] - y, h + 2 * padding)
            
            # Extract face region
            face_region = image[y:y+h, x:x+w]
            
            return face_region
            
        except Exception as e:
            logger.error(f"Error extracting face: {str(e)}")
            return None
