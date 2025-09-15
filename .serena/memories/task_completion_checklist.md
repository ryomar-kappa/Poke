# Task Completion Checklist

## Required Steps After Code Changes

### 1. Code Quality Checks
- **Server Linting**: `cd poke-server && npm run lint`
- **Client Linting**: `cd poke-client && npm run lint`
- **Fix Issues**: Use `npm run lint:fix` for auto-fixable issues

### 2. Build Verification
- **Server Build**: `cd poke-server && npm run build`
  - Verifies TypeScript compilation
  - Generates dist/ directory with compiled JS
- **Client Build**: `cd poke-client && npm run build` 
  - Runs TypeScript check (`tsc -b`)
  - Creates production build via Vite

### 3. Functional Testing
- **Start Server**: `cd poke-server && npm run dev`
- **Start Client**: `cd poke-client && npm run dev`
- **Test WebSocket Connection**: Verify real-time functionality
- **Check API Docs**: Visit http://localhost:8080/api-docs

### 4. Git Workflow (if committing)
- **Status Check**: `git status` to review changes
- **Stage Changes**: `git add .` or selective staging
- **Commit**: `git commit -m "descriptive message"`
- **Push**: `git push` to remote repository

## Quality Gates
- ❌ **Do not proceed** if linting errors exist
- ❌ **Do not proceed** if TypeScript compilation fails
- ❌ **Do not proceed** if builds fail
- ✅ **Ready to commit** only after all checks pass

## Testing Checklist
- [ ] Server starts without errors
- [ ] Client connects to WebSocket successfully
- [ ] Room creation/joining works
- [ ] Real-time messaging functions
- [ ] UI components render correctly
- [ ] No console errors in browser/server

## Performance Considerations
- Server restart may be needed for significant changes
- Client has HMR but some changes require full reload
- WebSocket connections may need reconnection after server restart

## Documentation Updates
- Update API_SPECIFICATION.md if API changes
- Update component documentation for new features
- Keep Swagger specs in sync with actual implementation