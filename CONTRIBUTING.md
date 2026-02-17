# Contributing Guide

Thank you for your interest in contributing to the KYC Document Verification app!

## Getting Started

1. Read [SETUP.md](SETUP.md) to set up your development environment
2. Review [PROJECT-STATUS.md](PROJECT-STATUS.md) to understand what's implemented
3. Check [QUICK-REFERENCE.md](QUICK-REFERENCE.md) for common commands and APIs

## Development Workflow

### 1. Set Up Your Environment

```bash
# Clone and install
npm install
npm run backend:install

# Verify setup
npm run verify

# Start development
npm run backend    # Terminal 1
npm start          # Terminal 2
```

### 2. Make Your Changes

#### Adding a New Screen

1. Create screen file in `src/screens/YourScreen.tsx`
2. Add navigation type in `src/types/navigation.ts`
3. Register in `App.tsx` navigation
4. Add translations in `src/i18n/locales/*.json`

#### Adding a New API Endpoint

1. Add method in appropriate controller (`backend/src/controllers/`)
2. Register route in appropriate route file (`backend/src/routes/`)
3. Add service logic if needed (`backend/src/services/`)
4. Update API documentation in README.md

#### Adding a New Language

1. Create translation file in `src/i18n/locales/[code].json`
2. Copy structure from `en.json`
3. Translate all keys
4. Add language option in `SettingsScreen.tsx`
5. Update documentation

### 3. Test Your Changes

```bash
# Frontend
npm start -- -c    # Clear cache and restart

# Backend
npm run backend    # Restart backend server

# Verify
npm run verify     # Check setup still works
```

### 4. Code Style

#### TypeScript
- Use TypeScript for all new code
- Define proper types and interfaces
- Avoid `any` type when possible
- Use meaningful variable names

#### React Native
- Use functional components with hooks
- Follow React Native best practices
- Use React Native Paper components for consistency
- Keep components small and focused

#### Backend
- Use async/await for asynchronous operations
- Handle errors properly with try/catch
- Return consistent error responses
- Add proper logging

#### Comments
- Add comments for complex logic
- Document function parameters and return types
- Explain "why" not "what"

### 5. Commit Guidelines

Use clear, descriptive commit messages:

```bash
# Good
git commit -m "Add face recognition service for verification"
git commit -m "Fix camera permission handling on Android"
git commit -m "Update Hindi translations for document upload"

# Bad
git commit -m "fix bug"
git commit -m "update"
git commit -m "changes"
```

## Project Structure

### Frontend (`src/`)
```
src/
├── components/       # Reusable UI components
├── screens/          # Full screen components
├── i18n/            # Internationalization
│   ├── config.ts    # i18next configuration
│   └── locales/     # Translation files
└── types/           # TypeScript type definitions
```

### Backend (`backend/src/`)
```
backend/src/
├── controllers/     # Request handlers (thin layer)
├── services/        # Business logic (thick layer)
├── routes/          # API route definitions
├── config/          # Configuration files
└── server.ts        # Express app setup
```

## Common Tasks

### Adding a New Document Type

1. **Frontend**: Update `DocumentUploadScreen.tsx`
   ```typescript
   const [documents, setDocuments] = useState<DocumentType[]>([
     // ... existing documents
     { type: 'new_doc', label: t('new_doc'), required: false },
   ]);
   ```

2. **Backend**: Update `documentController.ts`
   ```typescript
   if (document_type === 'new_doc') {
     ocrResult = await this.ocrService.extractNewDocData(imageBuffer);
   }
   ```

3. **Translations**: Add to all locale files
   ```json
   {
     "new_doc": "New Document"
   }
   ```

### Adding a New Verification Check

1. **Service**: Add method in `verificationService.ts`
   ```typescript
   async checkNewVerification(data: any): Promise<VerificationResult> {
     // Implementation
   }
   ```

2. **Controller**: Call in `verificationController.ts`
   ```typescript
   const newCheck = await this.verificationService.checkNewVerification(data);
   checks.push(newCheck);
   ```

3. **Frontend**: Display in `ResultsScreen.tsx`

### Adding a New Quality Check

1. **Service**: Add method in `qualityCheckService.ts`
   ```typescript
   async checkNewQuality(buffer: Buffer): Promise<QualityResult> {
     // Implementation using Sharp
   }
   ```

2. **Controller**: Call in `documentController.ts`

### Adding a New Voice Command

1. **Component**: Update `VoiceAssistant.tsx`
   ```typescript
   if (command.includes('new command')) {
     // Handle command
   }
   ```

2. **Screen**: Handle in parent screen
   ```typescript
   const handleVoiceCommand = (command: string) => {
     if (command.includes('new command')) {
       // Action
     }
   };
   ```

## Testing

### Manual Testing Checklist

- [ ] App loads without errors
- [ ] All screens accessible via navigation
- [ ] Language switching works
- [ ] Camera captures photos
- [ ] Documents upload successfully
- [ ] Quality checks run
- [ ] OCR extracts data
- [ ] Verification completes
- [ ] Results display correctly
- [ ] Voice assistant responds
- [ ] Offline mode works
- [ ] Sync works when back online

### Backend Testing

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test document upload
curl -X POST http://localhost:3000/api/documents/upload \
  -H "Content-Type: application/json" \
  -d '{"user_id":"test","document_type":"pan","image":"data:image/jpeg;base64,..."}'
```

## Common Issues

### TypeScript Errors

If you see TypeScript errors after making changes:

1. Restart your IDE/editor
2. Run `npm install` to ensure dependencies are up to date
3. Check `tsconfig.json` configuration
4. Verify import paths are correct

### Backend Not Starting

1. Check if port 3000 is available
2. Verify MongoDB is running
3. Check `.env` file exists and is configured
4. Look at error messages in terminal

### Frontend Not Loading

1. Clear Expo cache: `npm start -- -c`
2. Restart Metro bundler
3. Check for syntax errors in code
4. Verify all imports are correct

## Best Practices

### Security
- Never commit `.env` files
- Use environment variables for secrets
- Encrypt sensitive data before storage
- Validate all user inputs
- Use HTTPS in production

### Performance
- Optimize images before upload
- Use pagination for large lists
- Cache frequently accessed data
- Minimize API calls
- Use React.memo for expensive components

### Accessibility
- Add proper labels to all inputs
- Support screen readers
- Use sufficient color contrast
- Make touch targets large enough
- Test with accessibility tools

### Internationalization
- Use translation keys, not hardcoded text
- Support RTL languages if needed
- Format dates/numbers per locale
- Test all languages

## Resources

### Documentation
- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://docs.mongodb.com/)

### Tools
- [MongoDB Compass](https://www.mongodb.com/products/compass) - Database GUI
- [Postman](https://www.postman.com/) - API testing
- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)

## Questions?

If you have questions or need help:

1. Check the documentation files (README, SETUP, etc.)
2. Review existing code for examples
3. Check the troubleshooting sections
4. Look at the project structure

## Thank You!

Your contributions help make this project better for everyone. Happy coding! 🚀
