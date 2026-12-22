# Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: current architecture map based on the real project source and the project’s rendering rules.

## 1. Platform shape

Digital Invitation Studio is a React 18 + TypeScript + Vite single-page application with optional cloud integration through Supabase.

The product is organized around one core idea: an invitation is the main experience.

Main public-facing routes include:

- home
- template catalog
- template detail
- editor
- public invitation page
- dashboard and admin areas

The app also has optional 3D opening scenes and optional music.

## 2. Source layout

The source tree is organized as:

- `src/App.tsx` and `src/main.tsx` as the React entry points
- `src/pages/` for route-level pages
- `src/components/` for UI and experience components
- `src/lib/` for business logic, types, templates, video mapping, openings, media, storage, and utilities
- `src/hooks/` for custom hooks
- `src/state/` for shared application state
- `src/styles/` for tokens and global styles

Template authoring is concentrated in `src/lib/templates/`.

## 3. Data model

The domain model is described in `src/lib/types.ts`.

Key domain concepts include:

- invitations
- templates
- guests
- RSVP
- media
- design settings
- opening experience selection

Invitations combine template identity, user content, design settings, and optional media/film overrides.

## 4. Template system as the center of the app

The template system is one of the most important parts of the product.

It includes:

- a catalog of categories and templates
- template seeds with layout, palette, font, photo, and opening behavior
- preview metadata and preview visuals
- a video mapping layer for templates that use film
- an opening experience registry
- helpers for previewing an invitation from a template

The preview layer is intentionally shared between catalog cards, template detail pages, and the guest page. That shared layer is defined in `src/lib/templates/preview.ts`.

## 5. Video resolution

There is one video resolver for the whole application: `resolveInvitationVideo` in `src/lib/designs.ts`.

Its job is to keep gallery, template detail, editor preview, public opening, hero, and published invitation consistent about whether a template uses a film.

Key rules from the project instructions:

- video is assigned by explicit mapping, not by layout hash or template id pattern alone
- a host-provided opening film can override the template film in the hero
- a separate bottom `ScrollFilm` block is suppressed when the hero already has a film
- templates not listed in the explicit video configuration are image-based

This resolver is the single source of truth for film usage.

## 6. Opening experiences

The app separates the physical opening scene from the art-directed experience on top of it.

Physical opening is represented by `OpeningKind`.
Art-directed experience is represented by `OpeningExperienceId` and defined in `src/lib/opening-experiences.ts`.

That registry includes:

- floral
- royal
- botanical
- cinematic
- editorial
- vintage
- minimal
- book
- envelope
- glass

Each experience has a motion preset, ease, duration, note, label, and default scene.

## 7. Rendering architecture rule

The project instructions in `AGENTS.md` describe the rendering architecture that should not be bypassed:

- one video resolver
- explicit video mapping only
- film lives in the opening, not as a generic bottom section
- one rendering rule for bottom film
- separate physical scene from experience layer
- GSAP only, scoped, finite, with cleanup
- flat color for new CSS
- stable keys so switching templates resets video/opening state

These rules matter because they keep the app from accumulating duplicate or inconsistent video/opening behavior as templates grow.

## 8. 3D and motion

Three.js and React Three Fiber are used for optional 3D opening scenes.

The project also uses GSAP for motion and Lenis for smooth scrolling in places where that is appropriate.

Motion is intended to be scoped, finite, and cleaned up, with reduced-motion and low-battery/low-data handling.

## 9. State and editor flow

The editor combines:

- invitation content fields
- design settings
- media selection and cropping
- music selection
- publishing state
- local persistence

The application state is managed so that the live preview mirrors the invitation data.

Recent editor work improved title sync and first-publish slug behavior, which shows that state ownership and persistence are important engineering concerns here.

## 10. Supabase integration

Supabase is optional in the current app. The source contains Supabase client code, remote data helpers, and migrations intended for future cloud use.

The current app is local-first and stores data in the browser. Cloud behavior depends on credentials and migrations that were not available in this engineering phase.

## 11. Build and tooling

The build tooling includes:

- TypeScript project references
- Vite
- React plugin
- a Rollup override note for the current Windows environment
- build-time sitemap generation
- a stamp script

Scripts include `dev`, `build`, `preview`, and `typecheck`.

## 12. Where complexity lives

Complexity in this codebase concentrates in:

- template catalog definitions
- preview/visual resolution
- video mapping
- opening experience resolution
- editor state and persistence
- optional 3D scenes
- optional cloud integration

Those are the areas most likely to affect maintainability as template count grows.

## 13. What this architecture map does not claim

This map does not claim to have inspected every file in full detail. It is based on:

- the source tree
- the entry points
- the core preview, video, and opening-experience modules
- the project instructions in `AGENTS.md`

Full code-level review of every component would be a larger effort than one engineering phase can responsibly do without deeper verification.

## 14. Where the biggest engineering risks are

The biggest engineering risks are:

- template catalog growing without a clear registration and metadata strategy
- preview and video logic staying consistent as templates increase
- editor state and persistence remaining understandable
- optional cloud integration remaining safe when credentials are available
- motion and 3D staying clean and mobile-friendly
- documentation keeping up with the template and opening system

These risks are the focus of the later template system, TypeScript, performance, security, scalability, and refactoring docs.
