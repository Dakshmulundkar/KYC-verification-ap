"""
Name Matching Service for Indian Names
Handles fuzzy matching with Indian naming conventions
"""

import re
from typing import Dict, List, Tuple, Any
import logging
from difflib import SequenceMatcher
import jellyfish

logger = logging.getLogger(__name__)


class NameMatchingService:
    """Service for matching Indian names with fuzzy logic"""
    
    def __init__(self):
        # Common Indian honorifics to remove
        self.honorifics = [
            'Shri', 'Smt', 'Kumari', 'Dr', 'Mr', 'Mrs', 'Ms', 'Miss',
            'Prof', 'Late', 'Sri', 'Srimati', 'Shrimati'
        ]
        
        # Common Indian name initials and their expansions
        self.common_initials = {
            'A': ['Anil', 'Amit', 'Ajay', 'Anand', 'Ashok', 'Arun'],
            'B': ['Bala', 'Bharat', 'Babu'],
            'C': ['Chandra', 'Chand'],
            'D': ['Dev', 'Devi', 'Dinesh'],
            'G': ['Gopal', 'Gopi'],
            'H': ['Hari', 'Harish'],
            'J': ['Jai', 'Jaya'],
            'K': ['Kumar', 'Krishna', 'Kiran', 'Kishore'],
            'L': ['Lal', 'Lata'],
            'M': ['Mohan', 'Mani'],
            'N': ['Nath', 'Nath'],
            'P': ['Prasad', 'Prakash', 'Priya'],
            'R': ['Rajesh', 'Ramesh', 'Ravi', 'Rahul', 'Ram'],
            'S': ['Sharma', 'Singh', 'Suresh', 'Sanjay', 'Shri'],
            'V': ['Vijay', 'Vinod', 'Vimal']
        }
        
        # Common Indian surnames
        self.common_surnames = [
            'Sharma', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Rao', 'Nair',
            'Iyer', 'Gupta', 'Verma', 'Agarwal', 'Jain', 'Mehta', 'Shah'
        ]
    
    def match_names(self, name1: str, name2: str) -> Dict[str, Any]:
        """
        Compare two names accounting for Indian conventions
        
        Args:
            name1: First name to compare
            name2: Second name to compare
            
        Returns:
            Dictionary with match score, level, and explanation
        """
        try:
            # Normalize both names
            norm1 = self.normalize_name(name1)
            norm2 = self.normalize_name(name2)
            
            # Check exact match
            if norm1 == norm2:
                return {
                    'match_score': 100,
                    'match_level': 'EXACT',
                    'explanation': 'Names match exactly',
                    'can_auto_approve': True,
                    'recommendation': 'AUTO_APPROVE'
                }
            
            # Check initial patterns (R K Sharma vs Rajesh Kumar Sharma)
            if self._matches_initial_pattern(norm1, norm2):
                return {
                    'match_score': 90,
                    'match_level': 'HIGH_CONFIDENCE',
                    'explanation': 'Names match with initial pattern (e.g., R K = Rajesh Kumar)',
                    'can_auto_approve': True,
                    'recommendation': 'AUTO_APPROVE'
                }
            
            # Calculate various similarity scores
            lev_score = self._levenshtein_similarity(norm1, norm2)
            jw_score = self._jaro_winkler_similarity(norm1, norm2)
            phonetic_score = self._phonetic_similarity(norm1, norm2)
            token_score = self._token_similarity(norm1, norm2)
            
            # Weighted average (prioritize token matching for Indian names)
            final_score = (
                lev_score * 0.25 +
                jw_score * 0.25 +
                phonetic_score * 0.20 +
                token_score * 0.30
            )
            
            # Determine match level
            if final_score >= 85:
                match_level = 'HIGH_CONFIDENCE'
                can_auto_approve = True
                recommendation = 'AUTO_APPROVE'
                explanation = f'Names are very similar (score: {final_score:.1f}%)'
            elif final_score >= 70:
                match_level = 'MEDIUM_CONFIDENCE'
                can_auto_approve = False
                recommendation = 'MANUAL_REVIEW'
                explanation = f'Names are somewhat similar (score: {final_score:.1f}%). Manual review recommended.'
            else:
                match_level = 'LOW_CONFIDENCE'
                can_auto_approve = False
                recommendation = 'REJECT'
                explanation = f'Names differ significantly (score: {final_score:.1f}%)'
            
            return {
                'match_score': round(final_score, 2),
                'match_level': match_level,
                'explanation': explanation,
                'can_auto_approve': can_auto_approve,
                'recommendation': recommendation,
                'details': {
                    'levenshtein': round(lev_score, 2),
                    'jaro_winkler': round(jw_score, 2),
                    'phonetic': round(phonetic_score, 2),
                    'token': round(token_score, 2)
                }
            }
            
        except Exception as e:
            logger.error(f"Error matching names: {str(e)}")
            return {
                'match_score': 0,
                'match_level': 'ERROR',
                'explanation': f'Error during name matching: {str(e)}',
                'can_auto_approve': False,
                'recommendation': 'MANUAL_REVIEW'
            }
    
    def normalize_name(self, name: str) -> str:
        """
        Normalize name by removing honorifics, extra spaces, and standardizing case
        
        Args:
            name: Name to normalize
            
        Returns:
            Normalized name
        """
        if not name:
            return ''
        
        # Convert to uppercase
        normalized = name.upper()
        
        # Remove honorifics
        for honorific in self.honorifics:
            pattern = r'\b' + honorific.upper() + r'\b\.?'
            normalized = re.sub(pattern, '', normalized)
        
        # Remove special characters except spaces and dots
        normalized = re.sub(r'[^A-Z\s\.]', '', normalized)
        
        # Replace multiple spaces with single space
        normalized = re.sub(r'\s+', ' ', normalized)
        
        # Remove dots
        normalized = normalized.replace('.', '')
        
        # Trim
        normalized = normalized.strip()
        
        return normalized
    
    def _matches_initial_pattern(self, name1: str, name2: str) -> bool:
        """
        Check if names match with initial pattern
        E.g., "R K SHARMA" matches "RAJESH KUMAR SHARMA"
        """
        parts1 = name1.split()
        parts2 = name2.split()
        
        # If same number of parts, not an initial pattern
        if len(parts1) == len(parts2):
            return False
        
        # Ensure shorter name has initials
        if len(parts1) < len(parts2):
            short_parts = parts1
            long_parts = parts2
        else:
            short_parts = parts2
            long_parts = parts1
        
        # Check if all short parts are either initials or match long parts
        for i, short_part in enumerate(short_parts):
            if i >= len(long_parts):
                return False
            
            long_part = long_parts[i]
            
            # Check if it's an initial (single letter)
            if len(short_part) == 1:
                # Initial should match first letter of long part
                if short_part != long_part[0]:
                    return False
            else:
                # Full word should match
                if short_part != long_part:
                    return False
        
        return True
    
    def _levenshtein_similarity(self, name1: str, name2: str) -> float:
        """Calculate Levenshtein distance-based similarity"""
        distance = jellyfish.levenshtein_distance(name1, name2)
        max_len = max(len(name1), len(name2))
        
        if max_len == 0:
            return 100.0
        
        similarity = (1 - distance / max_len) * 100
        return max(0, similarity)
    
    def _jaro_winkler_similarity(self, name1: str, name2: str) -> float:
        """Calculate Jaro-Winkler similarity"""
        similarity = jellyfish.jaro_winkler_similarity(name1, name2)
        return similarity * 100
    
    def _phonetic_similarity(self, name1: str, name2: str) -> float:
        """Calculate phonetic similarity using Soundex"""
        try:
            # Split into parts and compare each
            parts1 = name1.split()
            parts2 = name2.split()
            
            if not parts1 or not parts2:
                return 0.0
            
            matches = 0
            total = max(len(parts1), len(parts2))
            
            for i in range(min(len(parts1), len(parts2))):
                soundex1 = jellyfish.soundex(parts1[i])
                soundex2 = jellyfish.soundex(parts2[i])
                
                if soundex1 == soundex2:
                    matches += 1
            
            return (matches / total) * 100
            
        except Exception:
            return 0.0
    
    def _token_similarity(self, name1: str, name2: str) -> float:
        """
        Calculate token-based similarity
        Good for Indian names where order might differ
        """
        tokens1 = set(name1.split())
        tokens2 = set(name2.split())
        
        if not tokens1 or not tokens2:
            return 0.0
        
        # Calculate Jaccard similarity
        intersection = tokens1.intersection(tokens2)
        union = tokens1.union(tokens2)
        
        jaccard = len(intersection) / len(union)
        
        # Also check if one is subset of other (for initials)
        if tokens1.issubset(tokens2) or tokens2.issubset(tokens1):
            jaccard = max(jaccard, 0.8)  # Boost score for subset matches
        
        return jaccard * 100
    
    def expand_initials(self, name: str) -> List[str]:
        """
        Generate possible expansions for initials
        
        Args:
            name: Name with possible initials
            
        Returns:
            List of possible expanded names
        """
        parts = name.split()
        expansions = []
        
        for i, part in enumerate(parts):
            if len(part) == 1 and part in self.common_initials:
                # This is an initial
                possible_expansions = self.common_initials[part]
                
                # Generate combinations
                for expansion in possible_expansions:
                    new_parts = parts.copy()
                    new_parts[i] = expansion
                    expansions.append(' '.join(new_parts))
        
        return expansions if expansions else [name]
