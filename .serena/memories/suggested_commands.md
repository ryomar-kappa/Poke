# Suggested Development Commands

## Server Commands (poke-server)
```bash
cd poke-server

# Development
npm run dev              # Start development server with auto-reload
npm run build           # Compile TypeScript to JavaScript
npm start               # Start production server (requires build first)

# Code Quality
npm run lint            # Run ESLint on src/**/*.ts
npm run lint:fix        # Auto-fix ESLint issues

# Dependencies
npm install             # Install all dependencies
```

## Client Commands (poke-client) 
```bash
cd poke-client

# Development  
npm run dev             # Start Vite dev server with HMR
npm run build           # Build for production (runs tsc + vite build)
npm run preview         # Preview production build

# Code Quality
npm run lint            # Run ESLint on all TypeScript files

# Dependencies
npm install             # Install all dependencies
```

## Development Workflow
1. **Start Server**: `cd poke-server && npm run dev` (port 8080)
2. **Start Client**: `cd poke-client && npm run dev` (port 5173) 
3. **API Documentation**: http://localhost:8080/api-docs
4. **Client App**: http://localhost:5173

## Task Completion Checklist
After making code changes:
1. **Lint Server**: `cd poke-server && npm run lint`
2. **Lint Client**: `cd poke-client && npm run lint`  
3. **Build Server**: `cd poke-server && npm run build`
4. **Build Client**: `cd poke-client && npm run build`
5. **Test functionality**: Start both dev servers and verify

## Common System Commands (Darwin/macOS)
```bash
# File operations
ls -la                  # List files with details
find . -name "*.ts"     # Find TypeScript files
grep -r "pattern" src/  # Search in source files
tree                    # Show directory structure (if installed)

# Git operations  
git status              # Check working tree status
git add .               # Stage all changes
git commit -m "msg"     # Commit with message
git push                # Push to remote

# Process management
lsof -i :8080          # Check what's using port 8080
kill -9 <PID>          # Force kill process
ps aux | grep node     # Find Node.js processes
```

## Port Configuration
- **Server**: 8080 (default, configurable via PORT env var)
- **Client Dev**: 5173 (Vite default)
- **WebSocket**: Same as server port (8080)