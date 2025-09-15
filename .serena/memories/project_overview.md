# Poke Project Overview

## Purpose
A real-time WebSocket-based game/communication system with a monorepo structure containing:
- **poke-server**: Node.js + TypeScript WebSocket server for room-based messaging
- **poke-client**: React + TypeScript frontend client using Vite

## Key Features
- Real-time WebSocket communication
- Room management (join/leave rooms with user tracking)  
- Game interface components (battle area, hand area, game screen)
- Interactive Swagger API documentation
- State management with Zustand
- Component-based architecture with CSS Modules

## Architecture
- Monorepo with server and client as separate packages
- WebSocket-based real-time communication protocol
- Room-based messaging system
- Component-driven React frontend
- TypeScript throughout for type safety

## Main Technologies
### Server (poke-server)
- Node.js + TypeScript
- Express.js for HTTP/API endpoints
- WebSocket (ws library) for real-time communication
- Swagger for API documentation
- CommonJS module system

### Client (poke-client)
- React 19 + TypeScript
- Vite build tool with HMR
- Zustand for state management
- CSS Modules for styling
- ESM module system

## Project Structure
```
Poke/
├── poke-server/          # WebSocket server
│   ├── src/
│   │   ├── index.ts      # Main server
│   │   ├── RoomManager.ts
│   │   ├── types.ts
│   │   └── swagger.*
│   └── package.json
├── poke-client/          # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── stores/       # Zustand stores
│   │   ├── services/     # WebSocket client
│   │   └── types/        # TypeScript definitions
│   └── package.json
└── README.md
```