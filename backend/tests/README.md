# KYC Backend Tests

This directory contains integration tests for the KYC backend services.

## Test Structure

```
tests/
├── integration/
│   ├── verification.test.ts      # Verification workflow tests
│   └── document-upload.test.ts   # Document upload tests
└── README.md                      # This file
```

## Prerequisites

Before running tests, ensure:

1. **MongoDB** is running on `localhost:27017`
2. **Python FastAPI service** is running on `http://localhost:8000`
3. **Node.js backend** is running on `http://localhost:3000`

## Running Tests

### Install Test Dependencies

```bash
cd backend
npm install --save-dev jest ts-jest @types/jest
```

### Run All Tests

```bash
npm test
```

### Run Specific Test Suite

```bash
npm test -- verification.test.ts
npm test -- document-upload.test.ts
```

### Run Tests with Coverage

```bash
npm test -- --coverage
```

### Run Tests in Watch Mode

```bash
npm test -- --watch
```

## Test Scenarios

### Integration Tests

#### Verification Workflow (`verification.test.ts`)
- ✅ Module A → Module B data flow
- ✅ Document retrieval for verification
- ✅ Verification orchestration
- ✅ Status polling
- ✅ Verification completion
- ✅ Python AI/ML services (name matching, address comparison)
- ✅ Mock government APIs (PAN, Aadhaar)

#### Document Upload (`document-upload.test.ts`)
- ✅ Quality check service
- ✅ OCR service
- ✅ Document upload API
- ✅ Document requirements
- ✅ Document listing
- ✅ Module A → Module B communication

## Test Data

Tests use mock data and don't require real documents. The test user ID is generated dynamically:

```typescript
userId = `test_user_${Date.now()}`;
```

## Expected Results

All tests should pass when both services are running. Some tests may be skipped if:
- No documents are uploaded (verification tests)
- Services are not accessible (connection tests)

## Troubleshooting

### Tests Fail with Connection Error

**Problem**: Cannot connect to backend services

**Solution**:
1. Start MongoDB: `mongod`
2. Start Python service: `cd backend/python-services && uvicorn main:app --reload`
3. Start Node.js backend: `cd backend && npm run dev`

### Tests Timeout

**Problem**: Tests take too long to complete

**Solution**:
- Increase timeout in `jest.config.js`
- Check if services are responding slowly
- Verify network connectivity

### Mock API Tests Fail

**Problem**: Government API mock tests fail

**Solution**:
- Ensure Python service is running
- Check that government API routes are loaded
- Verify `main.py` includes `government_api_routes`

## Adding New Tests

To add new integration tests:

1. Create a new file in `tests/integration/`
2. Import test utilities:
   ```typescript
   import axios from 'axios';
   const NODE_BACKEND_URL = 'http://localhost:3000';
   ```
3. Write test suites using Jest syntax
4. Run tests to verify

## CI/CD Integration

These tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run Integration Tests
  run: |
    docker-compose up -d mongodb
    npm run start:python &
    npm run start:backend &
    sleep 10
    npm test
```

## Coverage Goals

- **Target**: 80% code coverage
- **Current**: Run `npm test -- --coverage` to see current coverage
- **Focus**: Critical paths (verification workflow, document upload)

## Notes

- Tests use real HTTP requests to services
- No mocking of external services (tests actual integration)
- Tests are idempotent (can be run multiple times)
- Test data is cleaned up automatically (uses unique user IDs)
