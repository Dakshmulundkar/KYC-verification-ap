# KYC AI/ML Services (Python FastAPI)

This service provides AI and ML capabilities for the KYC Document Verification system, including:
- Document quality checking (brightness, blur, corners, rotation)
- OCR data extraction (PAN, Aadhaar)
- Face recognition and matching
- Liveness detection
- Name matching with Indian naming conventions

## Prerequisites

- Python 3.9 or higher
- Tesseract OCR installed on system
- pip (Python package manager)

## Installation

### 1. Install Tesseract OCR

**Windows:**
```bash
# Download and install from: https://github.com/UB-Mannheim/tesseract/wiki
# Add to PATH or set TESSERACT_CMD in .env
```

**Mac:**
```bash
brew install tesseract
```

**Linux:**
```bash
sudo apt-get install tesseract-ocr
sudo apt-get install tesseract-ocr-hin  # For Hindi language support
```

### 2. Install Python Dependencies

```bash
cd backend/python-services
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

## Running the Service

### Development Mode

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload --port 8000
```

### Production Mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### Health Check
- `GET /health` - Service health status

### Quality Check
- `POST /api/quality/check` - Complete quality check
- `POST /api/quality/check/brightness` - Check brightness only
- `POST /api/quality/check/blur` - Check blur only

### OCR Extraction
- `POST /api/ocr/extract/pan` - Extract PAN card data
- `POST /api/ocr/extract/aadhaar` - Extract Aadhaar card data
- `POST /api/ocr/extract` - Extract data based on document type
- `POST /api/ocr/validate/pan` - Validate PAN format

## Testing

```bash
# Test quality check
curl -X POST "http://localhost:8000/api/quality/check" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test_pan.jpg"

# Test OCR extraction
curl -X POST "http://localhost:8000/api/ocr/extract/pan" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test_pan.jpg"
```

## Project Structure

```
python-services/
├── main.py                 # FastAPI application entry point
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── services/              # Business logic services
│   ├── quality_check_service.py
│   ├── ocr_service.py
│   ├── face_recognition_service.py
│   ├── liveness_detection_service.py
│   └── name_matching_service.py
└── routes/                # API route handlers
    ├── quality_routes.py
    ├── ocr_routes.py
    ├── face_routes.py
    └── verification_routes.py
```

## Performance

- Quality check: < 2 seconds
- OCR extraction: < 3 seconds
- Face recognition: < 15 seconds
- Liveness detection: < 10 seconds

## Troubleshooting

### Tesseract not found
```
Error: Tesseract is not installed or not in PATH
Solution: Install Tesseract and add to PATH, or set TESSERACT_CMD in .env
```

### OpenCV import error
```
Error: ImportError: libGL.so.1: cannot open shared object file
Solution (Linux): sudo apt-get install libgl1-mesa-glx
```

### Low OCR accuracy
```
Solution: Ensure good image quality (brightness, focus, resolution)
Consider preprocessing images before OCR
```

## License

MIT
