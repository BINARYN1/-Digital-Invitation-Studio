---
name: senior-react-architecture
description: Design and review React/TypeScript structure in Digital Invitation Studio — component boundaries, state ownership, resolvers, stable keys, error boundaries, routing and cleanup. Use before refactoring invitation rendering, editor state or shared components.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Senior React Architecture

The application is a React 18 + TypeScript + Vite SPA. Working features must
stay working: do not rewrite the architecture to fix a local defect. Improve
the seam that actually causes the problem.

## When to use

- Adding or changing a resolver (`designs.ts`, `opening-experiences.ts`,
  `templates/preview.ts`, `templates/identity.ts`).
- Editing `StudioContext`, `Editor.tsx`, `InvitationPublic.tsx` or a shared
  experience component.
- A template switch leaks visuals, loses editor data, or preview/public differ.
- Components grow side effects, duplicate state or expensive renders.

## Architecture map (source of truth)

| Concern | Owner |
|---|---|
| Template catalogue | `src/lib/templates/catalog.ts` + style collections |
| Identity recipe | `src/lib/templates/identity.ts` (deterministic per template ID) |
| Video mapping | `src/lib/video-mapping.ts` + `src/lib/designs.ts` |
| Opening scene / experience | `src/lib/openings.ts`, `src/lib/opening-experiences.ts` |
| Invitation create/switch/validate | `src/lib/invitation.ts` |
| Editor & cloud state | `src/state/StudioContext.tsx`, `src/lib/cloud.ts`, `src/lib/storage.ts` |
| Catalogue card/detail | `TemplatePreview.tsx`, `TemplateDetail.tsx`, `Templates.tsx` |
| Public flow | `InvitationPublic.tsx` → `CinematicIntro` → `InvitationOpener`/`CurtainReveal` → `InvitationExperience` → `CinematicOpening` |

One concern has one resolver. Never duplicate template/video/opening logic
inside a page or component to "save a prop".

## Step-by-step workflow

1. Read `AGENTS.md`, `docs/ARCHITECTURE-OVERVIEW.md` and the relevant skill.
2. Find the existing owner of the logic (table above). Reuse or extend it.
3. Separate pure logic (in `src/lib/`) from React views. Pure resolvers are
   testable with Bun scripts without a DOM.
4. Put state at the lowest owner that needs it:
   - invitation draft → `StudioContext`;
   - opening phase/reveal → `useCinematicSequence`;
   - scene-local flags (`filmReady`, `failed`, `compact`) → scene component;
   - derived visual → `resolveInvitationVideo` in `useMemo`.
5. Reset scene state with stable keys, not effects that fight render:
   - `CinematicIntro` keyed by `${templateId}:${invitation.id}`;
   - `InvitationOpener` keyed by `${templateId}:${openingKind}`;
   - `InvitationExperience` keyed by `${templateId}:${layout}`;
   - `CinematicOpening` keyed by `${templateId}:${videoId}:${source}:${composition}`;
   - `InvitationCanvas` and `InvitationExperience` in editor/detail keyed by
     template/layout.
6. Keep effects idempotent and cleanup-complete: listeners, IntersectionObserver,
   GSAP contexts, ScrollTriggers, timeouts.
7. Wrap risky render areas in existing `ErrorBoundary` with `resetKeys` (see
   `InvitationPublic.tsx`, `Editor.tsx`).
8. Do not add global state for local UI (tabs, dialogs, film-ready flags).
9. Avoid re-render churn: don't put `scrollY`/`currentTime` in React state;
   use refs/CSS variables/GSAP (see `useCinematicSequence` and `CinematicOpening`).
10. Run checks and browser QA before finishing.

## Code examples

### Pure resolver + memoized view

```tsx
// src/lib/designs.ts — pure, testable
export function resolveInvitationVideo(invitation: Invitation): ResolvedVideo { ... }

// component — no second fallback
const visual = useMemo(() => resolveInvitationVideo(invitation), [invitation]);
```

### Preserve host data on template switch

```ts
// src/lib/invitation.ts — keep content and host work, switch template design
const next = defaultDesign(template);
const photos = { ...next.photos };
for (const key of ['cover', 'portrait', 'secondary'] as const) {
  if (previous.photos?.[key]?.trim()) photos[key] = previous.photos[key];
}
return {
  ...invitation,
  templateId: template.id,
  design: { ...next, photos, ...(previous.film ? { film: previous.film } : {}) },
  threeD: template.threeD,
};
```

### Scoped effect with cleanup

```tsx
useEffect(() => {
  const element = videoRef.current;
  if (!element) return;
  let inView = true;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) void element.play().catch(() => undefined);
    else element.pause();
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    element.pause();
  };
}, [source]);
```

### Keying a scene for a clean switch

```tsx
<InvitationExperience
  key={`${invitation.templateId}:${invitation.design.layout}`}
  invitation={invitation}
/>
```

## Common failure cases

| Failure | Root cause | Fix |
|---|---|---|
| New template shows old template's film/poster | Component state or key not tied to template/film | Key by template/film; reset flags on `source`/`poster` change |
| Preview and public differ | A view-specific fallback resolver | Use the single resolver in `lib/`; no page-local defaults |
| Template switch erases photos/film/custom sections | `applyTemplateToInvitation` replaced the whole design | Preserve host fields (photos, film, cinematic, custom, sections, music choice) |
| Stale closure in GSAP/scroll effect | Missing dependency or target captured once | Derive targets inside effect/context; include scene key/source in deps |
| Event listener/ScrollTrigger leak | Cleanup omitted | Return cleanup; `ctx.revert()`; verify `ScrollTrigger.getAll()` |
| `useEffect` sets state on every render | Derived value stored in state | Compute with `useMemo`/render; keep only async/local state |
| Typecheck passes but runtime throws | Circular imports or undefined seed | Run Bun audit scripts and browser smoke |
| Tight coupling / giant page component | Multiple concerns in one file | Keep resolver/data in `lib/`, view in component |

## Testing requirements

```bash
npm run typecheck
npm run build
bun scripts/template-identity-audit.mjs
bun scripts/template-registry-audit.mjs
bun scripts/video-opening-audit.mjs
bun scripts/editor-state-audit.mjs
```

Plus browser smoke for template switching (gallery → detail → experience tab,
editor template switch, public preview link) and console errors.

## Completion checklist

- [ ] Logic lives in one owner; no duplicated resolver.
- [ ] Pure logic is covered by a Bun audit script.
- [ ] Scene components are keyed by template/film; state resets cleanly.
- [ ] Effects clean up listeners, observers, timers, GSAP contexts.
- [ ] No per-frame React state updates for scroll/video.
- [ ] Host data survives template switching.
- [ ] Typecheck, build and all audit scripts pass.
- [ ] Browser smoke checked at 390px and 1440px.
- [ ] Only intended files staged; unrelated changes preserved.

## References

- `AGENTS.md`, `docs/ARCHITECTURE-OVERVIEW.md`, `docs/DEVELOPMENT-SKILLS.md`
- `.agents/skills/vercel-react-best-practices/SKILL.md`
- `.agents/skills/template-rendering-qa/SKILL.md`
