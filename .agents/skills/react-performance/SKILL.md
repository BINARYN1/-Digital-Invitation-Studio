---
name: react-performance
description: React performance optimization for Digital Invitation Studio. Covers bundle size, rendering, state management, and memory usage.
---

# React Performance

## Purpose

Use this skill to understand and improve React performance for Digital Invitation Studio. Covers bundle size, rendering, state management, and memory usage.

## When to use

- Optimizing performance.
- Debugging slow renders.
- Reducing bundle size.
- Improving memory usage.
- Before production release.

## Performance Areas

### Bundle Size

- Code splitting.
- Lazy loading.
- Tree shaking.
- Dynamic imports.

### React Rendering

- Memoization.
- useCallback/useMemo.
- Avoiding unnecessary re-renders.
- Virtualization for large lists.

### State Management

- Minimal state updates.
- Avoiding global state for local data.
- Efficient context usage.

### Memory Usage

- Cleanup on unmount.
- Avoiding memory leaks.
- Proper event listener cleanup.

### Network Requests

- Caching.
- Debouncing.
- Request deduplication.

### Animation Performance

- GPU acceleration.
- RequestAnimationFrame.
- Avoiding layout thrashing.

## Common Mistakes

- Unnecessary re-renders.
- Large bundle size.
- Memory leaks.
- Blocking main thread.
- Not cleaning up.

## Validation Checklist

- [ ] Bundle size acceptable.
- [ ] No unnecessary re-renders.
- [ ] Memory leaks fixed.
- [ ] Animations smooth.
- [ ] Network efficient.

## Related Files

- `src/App.tsx`
- `src/state/StudioContext.tsx`
- `vite.config.ts`