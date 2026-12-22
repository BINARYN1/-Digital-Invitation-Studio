# Python Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: a realistic architecture assessment for adding Python to the existing stack.

This document is an analysis, not a claim that a full Python backend already exists or that migration is required.

## 1. Current stack

The current product is:

- React
- TypeScript
- Vite
- existing AI proxy in TypeScript
- Supabase integration for hosted accounts, cloud invitations, RSVP, and media
- optional 3D with Three.js

The frontend already does most of the product experience. Any Python addition should be justified by a real advantage, not by a desire to increase the stack.

## 2. Where Python can help

Python is most useful here for backend services and automation, not for replacing the React frontend.

Realistic good fits:

- a separate FastAPI backend for server-side business logic
- typed request/response contracts with Pydantic
- background or script-based automation and reporting
- media processing helpers if justified by real workload
- AI orchestration on the server when credentials and privacy are handled properly
- analytics and CSV export processing
- template quality control scripts

## 3. Where Python is not obviously needed yet

Python is not an automatic improvement in these areas:

- the interactive invitation experience
- the editor UI
- the public invitation page
- 3D and motion on the frontend
- Supabase client integration that already exists

If a capability already works well in the current architecture, it should stay there.

## 4. Backend architecture options

### 4.1 Keep the current mixed model

The project already uses a small server-side proxy for AI and has Supabase integration for cloud features.

This is a reasonable starting point. A Python backend could extend this model by adding:

- a general API for server-side business logic
- backend automation scripts
- centralized processing services

### 4.2 Add a separate FastAPI service

A FastAPI service could provide:

- strict request/response schemas
- server-side validation
- centralized error handling
- API documentation
- background tasks for non-interactive work
- a clean contract between frontend and backend

This is the most natural Python backend shape for this project.

### 4.3 Supabase as the shared data layer

Supabase and PostgreSQL are already part of the project architecture.

The best approach is usually to keep Supabase as the shared data layer and use Python for services and processing around it, rather than creating a second database for no reason.

If Python accesses Supabase, it should respect existing RLS and ownership rules.

## 5. Frontend and backend integration

A clean integration should define:

- API route structure
- request and response schemas
- authentication and authorization boundaries
- CORS configuration
- error shapes
- environment variable separation
- frontend API client structure

The frontend should keep its interactive experience, while Python should own the server-side work that benefits from it.

## 6. AI services in Python

Python may be a good place for AI orchestration if a provider is used.

Good practice:

- keep provider keys server-side
- validate input strictly
- minimize data sent to the provider
- not invent AI output and claim it is real
- provide clear fallback behavior when AI is unavailable

The existing AI proxy already follows many of these rules. If Python is used for AI, it should preserve that discipline.

## 7. Media processing in Python

Python can help with media processing, but only if there is a real need.

Possible helpers:

- image validation and metadata checks
- thumbnail generation
- format conversion
- batch reporting and auditing
- video metadata extraction

Less appropriate without careful testing:

- heavy video processing
- expensive image pipelines
- resource-heavy automation on limited hardware

Media processing should be tested with realistic file sizes and hardware limits before being adopted.

## 8. Automation and quality control

Python scripts can be very useful for project maintenance:

- detect broken asset references
- find unused images or media
- validate template metadata
- detect missing translations
- check image dimensions
- generate template reports
- verify invitation configuration
- audit project structure

These scripts should report findings first and should not perform destructive changes automatically.

## 9. Database and analytics

Python can support:

- RSVP and invitation analytics
- CSV export
- aggregated reporting
- data validation
- trend analysis where data exists

Analytics should respect privacy and should not expose private guest information.

## 10. Security considerations

A Python backend must be secure by default.

Requirements:

- API keys stay server-side
- input is validated
- file uploads are checked by type, size, and content where possible
- filenames and paths are sanitized
- no uploaded files are executed
- CORS is configured deliberately
- secrets are separated from frontend environment variables
- dependencies are reviewed periodically

## 11. Testing approach

Python work should be tested with a practical toolset such as:

- pytest
- schema validation tests
- API contract tests
- invalid and missing input tests
- file handling tests
- failure-path tests

Tests should cover real implemented functionality, not imagined features.

## 12. Development workflow

If a Python backend is added, the workflow should be clear and separate from the frontend.

A reasonable structure is:

- one command to run the frontend
- one command to run the backend
- one command to run Python tests
- one command for frontend checks
- separate environment configuration for backend and frontend
- no secrets committed to the repository

## 13. Recommended implementation strategy

A sensible path is:

1. decide whether a separate backend is worth it
2. set up an isolated Python environment
3. start with automation and quality-control scripts
4. add a minimal FastAPI prototype only if there is a clear need
5. integrate the frontend carefully with typed contracts
6. add one useful feature at a time
7. test and verify each stage
8. keep Supabase where it already fits

## 14. What this architecture does not recommend

- blind full migration of the frontend to Python
- creating a second database without a clear reason
- adding Celery, Redis, or other heavy infrastructure without real need
- running expensive media processes without testing
- inventing AI output and claiming it is real
- exposing secrets or bypassing existing Supabase security

## 15. Verdict

Python can be a valuable addition to Digital Invitation Studio as a backend and automation layer, especially for FastAPI services, media and template quality scripts, analytics processing, and server-side AI orchestration.

It should be added selectively, with a clear purpose for each piece, and only after the current architecture’s real needs are understood.
