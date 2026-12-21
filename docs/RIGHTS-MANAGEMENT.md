# Copyright Protection, Template Licensing & Creator Rights Management

Date: 2026-12-21
Project: Digital Invitation Studio

This is technical rights management. It is not a substitute for legal advice.

## 1. Architecture

- Engine: `src/lib/rights-management.ts`.
- Asset rights registry linked by asset ID to templates and media.
- License definitions in `LICENSE_DEFINITIONS`.
- Multilingual license descriptions in uz, en, ru.

## 2. License Types

| ID | Personal | Commercial | Modify | Redistribute | Attribution |
|----|----------|-----------|--------|--------------|-------------|
| personal | Yes | No | Yes | No | No |
| commercial | Yes | Yes | Yes | No | No |
| limited | Yes | No | Yes | No | Yes |
| subscription | Yes | Yes | Yes | No | No |
| creator-restricted | Yes | No | No | No | Yes |
| custom | No | No | No | No | Yes |

Using a template gives the right to use it. It does not give ownership of the underlying design.

## 3. Rights Verification Workflow

1. Register the asset with `createAssetRights`.
2. Fill rights holder, source, license, permissions.
3. Set `verificationStatus` to verified only after checking the license.
4. Run `auditAssetCompliance` to see flags.
5. Admins update verified metadata and record an audit entry.

Unknown assets stay `unverified`. Do not mark them verified without evidence.

## 4. Creator Submission Process

- Creators submit: originality declaration, asset sources, license, attribution.
- `validateCreatorSubmission` checks required fields.
- Status: `pending_review` -> `approved` / `rejected` / `changes_requested`.
- Only `approved` submissions can publish.

## 5. Copyright Complaint Handling

- Submit complaint: asset, category, explanation, evidence, contact.
- Status flow: received -> under_review -> more_info_required -> action_required -> resolved / rejected.
- Unverified reports never auto-remove content.
- Only admins update status. Every update is recorded in `resolutionHistory`.

## 6. Asset Restriction Procedure

1. Use `planAssetRestriction` with affected templates, invitations, alternatives.
2. If invitations reference the asset, `requiresReplacement` is true.
3. Prepare a replacement before removal.
4. Never silently replace with an unrelated file.
5. Record reason and audit entry.

## 7. Required Manual Reviews

- Every dependency in `package.json` needs its license file checked.
- Fonts in `FONT_REGISTRY` are listed as OFL by the registry. Confirm with the font source before commercial use.
- Any stock image, video, or music asset needs a source record.
- Any user-uploaded media needs a consent record (see `asset-ownership.ts`).

## 8. Known Limitations

- No admin UI for rights management yet.
- No DB migration was run.
- No actual license files were read in this audit (keys/licenses came from `package.json` and the project's own registry).
- No external media URLs were verified.

## 9. Files

- `src/lib/rights-management.ts`
- `docs/RIGHTS-MANAGEMENT.md`
- `docs/ASSET-COMPLIANCE-REPORT.md`
- `.agents/skills/rights-management/SKILL.md`