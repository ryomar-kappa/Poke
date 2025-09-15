# Project Structure Details

## Root Level
```
Poke/                    # Monorepo root
├── poke-server/         # WebSocket server package
├── poke-client/         # React frontend package  
├── README.md           # Project overview
└── .serena/            # Serena MCP configuration
```

## Server Structure (poke-server)
```
poke-server/
├── src/                 # Source code
│   ├── index.ts        # Main server entry point (PokeServer class)
│   ├── RoomManager.ts  # Room management logic
│   ├── types.ts        # TypeScript type definitions
│   ├── swagger.ts      # Swagger configuration
│   └── swagger.yaml    # API specification
├── dist/               # Compiled JavaScript output
├── node_modules/       # Dependencies
├── package.json        # NPM configuration
├── tsconfig.json       # TypeScript configuration
├── eslint.config.js    # ESLint configuration
└── API_SPECIFICATION.md # API documentation
```

## Client Structure (poke-client)  
```
poke-client/
├── src/
│   ├── components/     # React components
│   │   ├── ui/        # Reusable UI components
│   │   │   ├── ConnectionStatus/
│   │   │   └── NameInput/
│   │   ├── room/      # Room-related components
│   │   │   ├── RealTimeRoomList/
│   │   │   └── WaitingRoom/
│   │   └── game/      # Game interface components
│   │       ├── BattleArea.tsx
│   │       ├── BattleField.tsx
│   │       ├── GameScreen.tsx
│   │       └── HandArea.tsx
│   ├── hooks/         # Custom React hooks
│   │   ├── useRoomWebSocket.ts
│   │   └── useWebSocketConnection.ts
│   ├── stores/        # Zustand state management
│   │   └── roomStore.ts
│   ├── services/      # External service integrations
│   │   └── WebSocketClient.ts
│   ├── types/         # TypeScript definitions
│   │   └── websocket.ts
│   ├── contexts/      # React contexts
│   │   ├── WebSocketContext.tsx
│   │   └── WebSocketProvider.tsx
│   ├── styles/        # Global styles
│   │   ├── globals.css
│   │   └── variables.css
│   ├── App.tsx        # Root application component
│   └── main.tsx       # React app entry point
├── public/            # Static assets
├── package.json       # NPM configuration
├── tsconfig.json      # TypeScript configuration
├── vite.config.ts     # Vite build configuration
└── eslint.config.js   # ESLint configuration
```

## Key Patterns
### Server Architecture
- **Single entry point**: `index.ts` with PokeServer class
- **Separation of concerns**: RoomManager handles room logic
- **Type safety**: Centralized types in `types.ts`
- **API documentation**: Swagger integration

### Client Architecture  
- **Component-based**: Organized by feature (ui, room, game)
- **CSS Modules**: Component-scoped styling
- **Custom hooks**: Reusable WebSocket logic
- **State management**: Zustand for global state
- **Context providers**: WebSocket connection management

### File Naming Conventions
- **Components**: PascalCase.tsx with matching .module.css
- **Hooks**: camelCase with 'use' prefix
- **Services**: PascalCase utility classes
- **Types**: camelCase with descriptive names
- **Styles**: kebab-case or camelCase depending on context