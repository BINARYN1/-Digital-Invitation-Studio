---
name: project-architecture
description: Project architecture and organization for Digital Invitation Studio. Covers application shell, routing, state management, component structure, and module boundaries.
---

# Project Architecture

## Purpose

Use this skill to understand and maintain the project architecture for Digital Invitation Studio. Covers application shell, routing, state management, component structure, and module boundaries.

## When to use

- Adding new features.
- Refactoring code.
- Reviewing architecture.
- Before major changes.
- Onboarding new developers.

## Architecture Overview

### Directory Structure

```
src/
├── App.tsx              # Application shell and routing
├── main.tsx             # Entry point
├── components/          # Reusable components
├── hooks/               # Custom React hooks
├── lib/                 # Business logic and utilities
├── pages/               # Page components
├── state/               # Global state management
└── styles/              # CSS styles
```

### Application Shell

- `App.tsx`: Main application component with routing.
- `main.tsx`: React root rendering.

### Routing

- React Router v6.
- Route definitions in `App.tsx`.
- Lazy loading for code splitting.

### State Management

- `StudioContext.tsx`: Global state with React Context.
- Local state in components.
- IndexedDB for persistence.
- Supabase for cloud sync.

### Component Structure

- `components/`: Reusable UI components.
- `components/editor/`: Editor-specific components.
- `components/experience/`: Public invitation experience.
- `components/invitation/`: Invitation rendering.
- `components/media/`: Media components.
- `components/analytics/`: Analytics components.

### Module Boundaries

| Module | Responsibility |
|--------|---------------|
| lib/ | Business logic, utilities, types |
| components/ | UI components |
| pages/ | Page-level components |
| state/ | Global state |
| hooks/ | Custom hooks |
| styles/ | CSS |

## TypeScript Contracts

- Strict mode enabled.
- No `any` types.
- Clear interfaces for all data structures.
- Type-safe API calls.

## Common Mistakes

- Mixing business logic with UI components.
- Creating circular dependencies.
- Not using proper types.
- Bypassing the context for state.

## Validation Checklist

- [ ] Clear module boundaries.
- [ ] No circular dependencies.
- [ ] Proper TypeScript types.
- [ ] Reusable components.
- [ ] Clean imports.

## Related Files

- `src/App.tsx`
- `src/main.tsx`
- `src/state/StudioContext.tsx`
- `src/lib/`