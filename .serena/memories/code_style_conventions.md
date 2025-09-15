# Code Style & Conventions

## TypeScript Standards
- **Strict mode**: Enabled across both server and client
- **Explicit return types**: Required for functions (server warning level)
- **No explicit any**: Discouraged with warnings
- **No unused variables**: Error level enforcement

## Naming Conventions
### Server (poke-server) 
- **Files**: PascalCase for classes (e.g., `RoomManager.ts`)
- **Files**: camelCase for utilities (e.g., `swagger.ts`)
- **Classes**: PascalCase (e.g., `PokeServer`, `RoomManager`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `PORT`)
- **Functions/Variables**: camelCase

### Client (poke-client)
- **Components**: PascalCase files and names (e.g., `GameScreen.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useRoomWebSocket`)
- **Stores**: camelCase with descriptive suffix (e.g., `roomStore`)
- **Types**: PascalCase interfaces/types
- **CSS Modules**: camelCase classes, `.module.css` suffix

## Code Formatting Rules
### Both Projects
- **Quotes**: Single quotes preferred
- **Semicolons**: Required (error level)
- **Indentation**: 2 spaces
- **Max empty lines**: 1
- **Trailing commas**: Follow TypeScript/ESLint defaults

### Server Specific
- **Module system**: CommonJS (`require`/`module.exports`)
- **Console logging**: Allowed (no-console off)
- **Function return types**: Explicit typing encouraged

### Client Specific  
- **Module system**: ESM (`import`/`export`)
- **React rules**: React hooks and refresh rules enforced
- **JSX**: Standard React conventions

## File Organization
### Component Structure (Client)
```
components/
├── ui/           # Reusable UI components
├── room/         # Room-specific components  
├── game/         # Game-specific components
└── [Component]/
    ├── Component.tsx
    └── Component.module.css
```

### Styling Convention
- **CSS Modules**: `.module.css` for component-specific styles
- **Global styles**: In `src/styles/` directory
- **CSS Variables**: Defined in `variables.css`

### Import Organization
- External dependencies first
- Internal imports grouped by type (components, hooks, stores, types)
- Relative imports last

## TypeScript Type Conventions
- **Interface vs Type**: Prefer `interface` for object shapes
- **Generic naming**: Single uppercase letters (T, K, V)
- **File extensions**: `.ts` for logic, `.tsx` for React components
- **Type definitions**: Separate `types/` directory when complex