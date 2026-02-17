"""
Address Normalization Service
Normalizes and compares Indian addresses for consistency checking
"""

import re
from typing import Dict, List, Tuple
from difflib import SequenceMatcher


class AddressNormalizationService:
    """Service for normalizing and comparing Indian addresses"""
    
    # Common abbreviations and their full forms
    ABBREVIATIONS = {
        'rd': 'road',
        'st': 'street',
        'ave': 'avenue',
        'blvd': 'boulevard',
        'apt': 'apartment',
        'bldg': 'building',
        'flr': 'floor',
        'nr': 'near',
        'opp': 'opposite',
        'sec': 'sector',
        'mkt': 'market',
        'nagar': 'nagar',
        'gali': 'gali',
        'marg': 'marg',
        'vihar': 'vihar',
        'colony': 'colony',
        'enclave': 'enclave',
        'extension': 'extension',
        'phase': 'phase',
        'block': 'block',
        'plot': 'plot',
        'house': 'house',
        'flat': 'flat',
        'no': 'number',
        'dist': 'district',
        'tal': 'taluka',
        'teh': 'tehsil',
        'pin': 'pincode',
        'po': 'post office',
        'ps': 'police station'
    }
    
    # State abbreviations
    STATE_ABBR = {
        'mh': 'maharashtra',
        'dl': 'delhi',
        'up': 'uttar pradesh',
        'mp': 'madhya pradesh',
        'tn': 'tamil nadu',
        'ka': 'karnataka',
        'gj': 'gujarat',
        'rj': 'rajasthan',
        'wb': 'west bengal',
        'ap': 'andhra pradesh',
        'ts': 'telangana',
        'pb': 'punjab',
        'hr': 'haryana',
        'br': 'bihar',
        'or': 'odisha',
        'kl': 'kerala',
        'as': 'assam',
        'jh': 'jharkhand',
        'ct': 'chhattisgarh',
        'uk': 'uttarakhand',
        'hp': 'himachal pradesh',
        'ga': 'goa'
    }
    
    def normalize_address(self, address: str) -> Dict[str, any]:
        """
        Normalize an Indian address
        
        Args:
            address: Raw address string
            
        Returns:
            Dictionary with normalized components
        """
        if not address:
            return {
                'normalized': '',
                'tokens': [],
                'pincode': None,
                'state': None,
                'city': None
            }
        
        # Convert to lowercase
        normalized = address.lower().strip()
        
        # Remove extra whitespace
        normalized = re.sub(r'\s+', ' ', normalized)
        
        # Remove special characters but keep commas and hyphens
        normalized = re.sub(r'[^\w\s,\-]', '', normalized)
        
        # Extract pincode
        pincode_match = re.search(r'\b\d{6}\b', normalized)
        pincode = pincode_match.group(0) if pincode_match else None
        
        # Expand abbreviations
        for abbr, full in self.ABBREVIATIONS.items():
            normalized = re.sub(r'\b' + abbr + r'\b', full, normalized)
        
        # Expand state abbreviations
        for abbr, full in self.STATE_ABBR.items():
            normalized = re.sub(r'\b' + abbr + r'\b', full, normalized)
        
        # Extract state (common Indian states)
        state = self._extract_state(normalized)
        
        # Extract city (heuristic: word before state or after comma)
        city = self._extract_city(normalized, state)
        
        # Tokenize
        tokens = [t.strip() for t in normalized.split() if t.strip() and len(t.strip()) > 1]
        
        return {
            'normalized': normalized,
            'tokens': tokens,
            'pincode': pincode,
            'state': state,
            'city': city
        }
    
    def _extract_state(self, address: str) -> str:
        """Extract state from address"""
        states = [
            'maharashtra', 'delhi', 'uttar pradesh', 'madhya pradesh',
            'tamil nadu', 'karnataka', 'gujarat', 'rajasthan', 'west bengal',
            'andhra pradesh', 'telangana', 'punjab', 'haryana', 'bihar',
            'odisha', 'kerala', 'assam', 'jharkhand', 'chhattisgarh',
            'uttarakhand', 'himachal pradesh', 'goa', 'tripura', 'manipur',
            'meghalaya', 'nagaland', 'mizoram', 'arunachal pradesh', 'sikkim'
        ]
        
        for state in states:
            if state in address:
                return state
        
        return None
    
    def _extract_city(self, address: str, state: str) -> str:
        """Extract city from address (heuristic)"""
        # Remove state from address
        if state:
            address = address.replace(state, '')
        
        # Split by comma and take last meaningful part
        parts = [p.strip() for p in address.split(',') if p.strip()]
        
        if len(parts) >= 2:
            # City is usually second-to-last part
            return parts[-2] if len(parts[-2]) > 2 else None
        
        return None
    
    def calculate_similarity(self, address1: str, address2: str) -> Dict[str, any]:
        """
        Calculate similarity between two addresses
        
        Args:
            address1: First address
            address2: Second address
            
        Returns:
            Dictionary with similarity metrics
        """
        # Normalize both addresses
        norm1 = self.normalize_address(address1)
        norm2 = self.normalize_address(address2)
        
        # Calculate string similarity
        string_similarity = SequenceMatcher(
            None,
            norm1['normalized'],
            norm2['normalized']
        ).ratio() * 100
        
        # Calculate token overlap
        tokens1 = set(norm1['tokens'])
        tokens2 = set(norm2['tokens'])
        
        if not tokens1 or not tokens2:
            token_overlap = 0
        else:
            intersection = tokens1.intersection(tokens2)
            union = tokens1.union(tokens2)
            token_overlap = (len(intersection) / len(union)) * 100 if union else 0
        
        # Check pincode match
        pincode_match = (
            norm1['pincode'] == norm2['pincode']
            if norm1['pincode'] and norm2['pincode']
            else None
        )
        
        # Check state match
        state_match = (
            norm1['state'] == norm2['state']
            if norm1['state'] and norm2['state']
            else None
        )
        
        # Check city match
        city_match = (
            norm1['city'] == norm2['city']
            if norm1['city'] and norm2['city']
            else None
        )
        
        # Calculate weighted overall score
        weights = {
            'string': 0.3,
            'token': 0.3,
            'pincode': 0.2,
            'state': 0.1,
            'city': 0.1
        }
        
        overall_score = (
            string_similarity * weights['string'] +
            token_overlap * weights['token']
        )
        
        if pincode_match is not None:
            overall_score += (100 if pincode_match else 0) * weights['pincode']
        else:
            # Redistribute weight if pincode not available
            overall_score += (string_similarity + token_overlap) / 2 * weights['pincode']
        
        if state_match is not None:
            overall_score += (100 if state_match else 0) * weights['state']
        else:
            overall_score += (string_similarity + token_overlap) / 2 * weights['state']
        
        if city_match is not None:
            overall_score += (100 if city_match else 0) * weights['city']
        else:
            overall_score += (string_similarity + token_overlap) / 2 * weights['city']
        
        # Determine match level
        if overall_score >= 85:
            match_level = 'HIGH'
            consistent = True
        elif overall_score >= 70:
            match_level = 'MEDIUM'
            consistent = True
        elif overall_score >= 50:
            match_level = 'LOW'
            consistent = False
        else:
            match_level = 'NO_MATCH'
            consistent = False
        
        return {
            'overall_score': round(overall_score, 2),
            'string_similarity': round(string_similarity, 2),
            'token_overlap': round(token_overlap, 2),
            'pincode_match': pincode_match,
            'state_match': state_match,
            'city_match': city_match,
            'match_level': match_level,
            'consistent': consistent,
            'address1_normalized': norm1,
            'address2_normalized': norm2
        }
    
    def compare_multiple_addresses(self, addresses: List[str]) -> Dict[str, any]:
        """
        Compare multiple addresses and find consensus
        
        Args:
            addresses: List of address strings
            
        Returns:
            Dictionary with comparison results
        """
        if len(addresses) < 2:
            return {
                'consistent': True,
                'message': 'Not enough addresses to compare'
            }
        
        # Compare all pairs
        comparisons = []
        for i in range(len(addresses)):
            for j in range(i + 1, len(addresses)):
                result = self.calculate_similarity(addresses[i], addresses[j])
                comparisons.append({
                    'address1_index': i,
                    'address2_index': j,
                    'score': result['overall_score'],
                    'consistent': result['consistent']
                })
        
        # Calculate average score
        avg_score = sum(c['score'] for c in comparisons) / len(comparisons)
        
        # All addresses consistent if average score >= 85
        all_consistent = avg_score >= 85
        
        return {
            'consistent': all_consistent,
            'average_score': round(avg_score, 2),
            'comparisons': comparisons,
            'total_addresses': len(addresses)
        }
