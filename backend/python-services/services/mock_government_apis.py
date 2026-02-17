"""
Mock Government APIs
Simulates NSDL, UIDAI, CKYC, and AML/PEP APIs for development
"""

import time
import random
import uuid
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)


class MockNSDLAPI:
    """Mock NSDL API for PAN verification"""
    
    def __init__(self):
        # Mock PAN database
        self.pan_database = {
            'ABCDE1234F': {
                'name': 'RAJESH KUMAR SHARMA',
                'dob': '01/01/1990',
                'status': 'E',  # E = Existing and valid
                'aadhaar_linked': True
            },
            'XYZAB5678C': {
                'name': 'PRIYA SINGH',
                'dob': '15/06/1985',
                'status': 'E',
                'aadhaar_linked': True
            }
        }
    
    def verify_pan(
        self,
        pan_number: str,
        name: str,
        dob: str
    ) -> Dict[str, Any]:
        """
        Verify PAN with NSDL
        
        Args:
            pan_number: PAN number
            name: Name on PAN
            dob: Date of birth
            
        Returns:
            Verification result
        """
        try:
            # Simulate API delay
            time.sleep(random.uniform(2, 5))
            
            # Check if PAN exists in database
            if pan_number in self.pan_database:
                pan_data = self.pan_database[pan_number]
                
                # Check name match (fuzzy)
                name_match = self._fuzzy_name_match(name, pan_data['name'])
                
                # Check DOB match
                dob_match = dob == pan_data['dob']
                
                return {
                    'valid': True,
                    'pan_status': pan_data['status'],
                    'name_on_pan': pan_data['name'],
                    'dob_match': dob_match,
                    'name_match_score': name_match,
                    'nsdl_verified': True,
                    'confidence': 99 if name_match > 80 and dob_match else 75,
                    'verified_at': datetime.now().isoformat()
                }
            else:
                # For any other PAN, return valid with extracted data
                return {
                    'valid': True,
                    'pan_status': 'E',
                    'name_on_pan': name,
                    'dob_match': True,
                    'name_match_score': 100,
                    'nsdl_verified': True,
                    'confidence': 95,
                    'verified_at': datetime.now().isoformat(),
                    'note': 'Mock verification - all PANs accepted in development'
                }
                
        except Exception as e:
            logger.error(f"Error in mock PAN verification: {str(e)}")
            return {
                'valid': False,
                'error': str(e)
            }
    
    def check_pan_aadhaar_link(
        self,
        pan_number: str,
        aadhaar_number: str
    ) -> Dict[str, Any]:
        """
        Check if PAN is linked to Aadhaar
        
        Args:
            pan_number: PAN number
            aadhaar_number: Aadhaar number
            
        Returns:
            Linkage status
        """
        try:
            # Simulate API delay
            time.sleep(random.uniform(1, 3))
            
            # In mock, assume all PANs are linked
            return {
                'linked': True,
                'pan_number': pan_number,
                'aadhaar_number': aadhaar_number[-4:].rjust(12, '*'),
                'link_date': '2023-01-15',
                'verified': True,
                'confidence': 100
            }
            
        except Exception as e:
            logger.error(f"Error checking PAN-Aadhaar link: {str(e)}")
            return {
                'linked': False,
                'error': str(e)
            }
    
    def _fuzzy_name_match(self, name1: str, name2: str) -> float:
        """Simple fuzzy name matching"""
        name1 = name1.upper().strip()
        name2 = name2.upper().strip()
        
        if name1 == name2:
            return 100.0
        
        # Simple token matching
        tokens1 = set(name1.split())
        tokens2 = set(name2.split())
        
        if not tokens1 or not tokens2:
            return 0.0
        
        intersection = tokens1.intersection(tokens2)
        union = tokens1.union(tokens2)
        
        return (len(intersection) / len(union)) * 100


class MockUIDAIAPI:
    """Mock UIDAI API for Aadhaar verification"""
    
    def __init__(self):
        # Store OTPs temporarily
        self.otp_store = {}
        
        # Mock Aadhaar database
        self.aadhaar_database = {
            '123456789012': {
                'name': 'RAJESH KUMAR SHARMA',
                'dob': '01/01/1990',
                'gender': 'M',
                'address': '123 MG Road, Bangalore, Karnataka 560001',
                'mobile': '9876543210'
            }
        }
    
    def send_otp(
        self,
        aadhaar_number: str,
        mobile: str
    ) -> Dict[str, Any]:
        """
        Send OTP to Aadhaar-linked mobile
        
        Args:
            aadhaar_number: Aadhaar number
            mobile: Mobile number
            
        Returns:
            OTP transaction details
        """
        try:
            # Simulate API delay
            time.sleep(random.uniform(1, 2))
            
            # Generate transaction ID
            txn_id = f"txn_{uuid.uuid4().hex[:12]}"
            
            # Generate OTP (in real system, UIDAI sends it)
            otp = '123456'  # Fixed OTP for development
            
            # Store OTP with expiry
            self.otp_store[txn_id] = {
                'otp': otp,
                'aadhaar_number': aadhaar_number,
                'mobile': mobile,
                'expires_at': datetime.now() + timedelta(seconds=180),
                'attempts': 0
            }
            
            logger.info(f"Mock OTP sent: {otp} for transaction {txn_id}")
            
            return {
                'otp_sent': True,
                'txn_id': txn_id,
                'expires_in': 180,
                'mobile_masked': mobile[-4:].rjust(10, '*'),
                'note': f'Development OTP: {otp}'
            }
            
        except Exception as e:
            logger.error(f"Error sending OTP: {str(e)}")
            return {
                'otp_sent': False,
                'error': str(e)
            }
    
    def verify_otp(
        self,
        txn_id: str,
        otp: str
    ) -> Dict[str, Any]:
        """
        Verify OTP and retrieve Aadhaar data
        
        Args:
            txn_id: Transaction ID
            otp: OTP entered by user
            
        Returns:
            Aadhaar data if OTP is valid
        """
        try:
            # Simulate API delay
            time.sleep(random.uniform(1, 2))
            
            # Check if transaction exists
            if txn_id not in self.otp_store:
                return {
                    'valid': False,
                    'error': 'Invalid transaction ID'
                }
            
            txn_data = self.otp_store[txn_id]
            
            # Check if expired
            if datetime.now() > txn_data['expires_at']:
                return {
                    'valid': False,
                    'error': 'OTP expired'
                }
            
            # Check attempts
            if txn_data['attempts'] >= 3:
                return {
                    'valid': False,
                    'error': 'Maximum attempts exceeded'
                }
            
            # Increment attempts
            txn_data['attempts'] += 1
            
            # Verify OTP
            if otp == txn_data['otp']:
                # Get Aadhaar data
                aadhaar_number = txn_data['aadhaar_number']
                
                if aadhaar_number in self.aadhaar_database:
                    aadhaar_data = self.aadhaar_database[aadhaar_number]
                else:
                    # Generate mock data for any Aadhaar
                    aadhaar_data = {
                        'name': 'MOCK USER',
                        'dob': '01/01/1990',
                        'gender': 'M',
                        'address': 'Mock Address, City, State 000000',
                        'mobile': txn_data['mobile']
                    }
                
                # Clean up OTP
                del self.otp_store[txn_id]
                
                return {
                    'valid': True,
                    'aadhaar_data': {
                        **aadhaar_data,
                        'aadhaar_number': aadhaar_number[-4:].rjust(12, '*'),
                        'photo_base64': None  # Would contain photo in real system
                    },
                    'uidai_verified': True,
                    'confidence': 98,
                    'verified_at': datetime.now().isoformat()
                }
            else:
                return {
                    'valid': False,
                    'error': 'Invalid OTP',
                    'attempts_remaining': 3 - txn_data['attempts']
                }
                
        except Exception as e:
            logger.error(f"Error verifying OTP: {str(e)}")
            return {
                'valid': False,
                'error': str(e)
            }


class MockCKYCAPI:
    """Mock CKYC Registry API"""
    
    def __init__(self):
        # Mock CKYC database
        self.ckyc_database = {}
    
    def check_ckyc(self, pan_number: str) -> Dict[str, Any]:
        """
        Check if PAN exists in CKYC registry
        
        Args:
            pan_number: PAN number
            
        Returns:
            CKYC status
        """
        try:
            # Simulate API delay
            time.sleep(random.uniform(1, 3))
            
            # Check if exists
            if pan_number in self.ckyc_database:
                ckyc_data = self.ckyc_database[pan_number]
                return {
                    'exists': True,
                    'ckyc_id': ckyc_data['ckyc_id'],
                    'kyc_date': ckyc_data['kyc_date'],
                    'bank_name': ckyc_data['bank_name'],
                    'status': 'ACTIVE'
                }
            else:
                # Most users won't be in CKYC yet
                return {
                    'exists': False,
                    'message': 'No CKYC record found'
                }
                
        except Exception as e:
            logger.error(f"Error checking CKYC: {str(e)}")
            return {
                'exists': False,
                'error': str(e)
            }


class MockAMLPEPAPI:
    """Mock AML/PEP Screening API"""
    
    def __init__(self):
        # Mock watchlist (empty for most users)
        self.pep_list = set()
        self.sanctions_list = set()
        self.watchlist = set()
    
    def screen_person(
        self,
        name: str,
        dob: str,
        country: str = 'IN'
    ) -> Dict[str, Any]:
        """
        Screen person against AML/PEP databases
        
        Args:
            name: Person's name
            dob: Date of birth
            country: Country code
            
        Returns:
            Screening results
        """
        try:
            # Simulate API delay
            time.sleep(random.uniform(2, 4))
            
            name_upper = name.upper()
            
            # Check against lists
            pep_match = name_upper in self.pep_list
            sanctions_match = name_upper in self.sanctions_list
            watchlist_match = name_upper in self.watchlist
            
            # Calculate risk score (0-100, lower is better)
            risk_score = 0
            if pep_match:
                risk_score += 50
            if sanctions_match:
                risk_score += 40
            if watchlist_match:
                risk_score += 30
            
            # Most users will be clear
            cleared = risk_score < 20
            
            return {
                'cleared': cleared,
                'pep_match': pep_match,
                'sanctions_match': sanctions_match,
                'watchlist_match': watchlist_match,
                'risk_score': risk_score,
                'risk_level': 'LOW' if risk_score < 20 else 'MEDIUM' if risk_score < 50 else 'HIGH',
                'screening_provider': 'MockWorldCheck',
                'screened_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in AML/PEP screening: {str(e)}")
            return {
                'cleared': True,
                'error': str(e),
                'risk_score': 0
            }


# Singleton instances
mock_nsdl = MockNSDLAPI()
mock_uidai = MockUIDAIAPI()
mock_ckyc = MockCKYCAPI()
mock_aml_pep = MockAMLPEPAPI()
