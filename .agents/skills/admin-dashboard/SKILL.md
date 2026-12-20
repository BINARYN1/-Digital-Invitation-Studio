---
name: admin-dashboard
description: Validate and improve the Digital Invitation Studio admin dashboard with real data and role-based access.
---

# Admin Dashboard

## Purpose

Use this skill to verify that the admin dashboard uses real data and enforces
role-based authorization at the backend.

## When to use

- Improving admin features or layout.
- Adding new admin capabilities.
- Before a production release.
- When a bug is reported about admin behavior.

## Admin capabilities

| Feature | Status |
|---------|--------|
| Template management | Implemented |
| Invitation management | Implemented |
| User management | Implemented |
| Media management | Implemented |
| Analytics overview | Implemented |
| Health checks | Implemented |

## Project rules

- Admin dashboard must use real data, not fake statistics.
- Protect all administrative routes with role-based authorization.
- Enforce permissions at the backend, not only in the frontend.
- Do not create fake charts or fake statistics.
- Never rely only on hiding admin buttons in the frontend.

## Validation checklist

- [ ] Admin routes are protected.
- [ ] Role-based authorization enforced.
- [ ] Real data used in statistics.
- [ ] No fake analytics.
- [ ] Backend permissions verified.
- [ ] Sensitive data not exposed.
- [ ] Dangerous actions require confirmation.
