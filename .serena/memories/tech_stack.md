# Tech Stack Details

## Server Stack (poke-server)
- **Runtime**: Node.js 
- **Language**: TypeScript (strict mode)
- **Framework**: Express.js 5.x
- **WebSocket**: ws library 8.x
- **Documentation**: Swagger UI Express + swagger-jsdoc
- **Build**: TypeScript compiler (tsc)
- **Dev Tools**: 
  - nodemon + ts-node for development
  - ESLint with TypeScript support
- **Module System**: CommonJS

## Client Stack (poke-client)
- **Framework**: React 19.x
- **Language**: TypeScript 5.8
- **Build Tool**: Vite 7.x with HMR
- **State Management**: Zustand 5.x
- **Styling**: CSS Modules + CSS custom properties
- **Dev Tools**: 
  - ESLint with React plugins
  - TypeScript strict mode
- **Module System**: ESM

## Key Dependencies
### Server
- `ws` - WebSocket server implementation
- `express` - HTTP server and REST API
- `cors` - Cross-origin resource sharing
- `swagger-ui-express` - API documentation UI
- `js-yaml` - YAML parsing for swagger specs

### Client  
- `react` + `react-dom` - UI framework
- `zustand` - Lightweight state management
- `@vitejs/plugin-react` - Vite React integration

## TypeScript Configuration
- **Target**: ES2020
- **Strict mode**: Enabled across both projects
- **Source maps**: Enabled for debugging
- **Declaration files**: Generated for server
- **Module resolution**: Node.js style