# Poke Server

A real-time WebSocket server built with Node.js and TypeScript for room-based messaging and communication.

## Quick Start

```bash
# Install dependencies
npm install

# Development server with auto-reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

The server runs on port 8080 by default.

## API Documentation

Access interactive Swagger UI documentation at:
```
http://localhost:8080/api-docs
```

## Basic Usage

### Connect to WebSocket
```javascript
const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
  // Join a room
  ws.send(JSON.stringify({
    type: 'join_room',
    room: 'lobby',
    username: 'player1'
  }));
});

ws.on('message', (data) => {
  const message = JSON.parse(data);
  console.log('Received:', message);
});
```

### Send Messages
```javascript
// Send message to room
ws.send(JSON.stringify({
  type: 'message',
  room: 'lobby',
  content: 'Hello everyone!'
}));
```

## Key Features

- **Real-time Communication** - WebSocket-based messaging
- **Room Management** - Join/leave rooms with user tracking
- **Interactive Documentation** - Swagger UI for API exploration
- **TypeScript Support** - Full type safety and intellisense
- **CORS Enabled** - Cross-origin resource sharing configured
- **Auto-reload** - Development server with nodemon

## Project Structure

```
src/
├── index.ts        # Main server implementation
├── swagger.ts      # Swagger configuration
└── swagger.yaml    # API specification
```

## Environment

- **Node.js** - Runtime environment
- **TypeScript** - Type-safe development
- **Express** - HTTP server and API endpoints
- **WebSocket** - Real-time communication
- **Swagger** - API documentation