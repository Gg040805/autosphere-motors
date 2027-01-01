# AutoSphere Motors API — Postman Testing

Covers the rubric's **API Testing & Debugging** criterion: positive/negative
tests, validation, error analysis, and retesting via the Collection Runner.

## Setup

1. Start the API: `npm run start:backend` from the project root (or `cd
   backend/autosphere-api && mvn spring-boot:run`) — http://localhost:8080.
   The collection's `baseUrl` variable is already set to this.
2. Open Postman → Import → `AutoSphere_Motors_API.postman_collection.json`.
3. Run the whole collection in order with the **Collection Runner** (folders
   1 → 5, top to bottom) — later requests depend on variables captured by
   earlier ones (`ownerToken`, `ownerId`, `intruderToken`, `carId`, etc.),
   which are stored as collection variables and need no manual setup.

## What's covered, folder by folder

| Folder | Positive cases | Negative cases (error analysis) |
|---|---|---|
| 1. Auth - Register | Valid registration (201) | Missing password (400), duplicate email (409) |
| 2. Auth - Login | Valid login (200) + intruder setup | Wrong password (401, generic message — doesn't reveal which field was wrong) |
| 3. Auth - OAuth | — (real OAuth needs a browser redirect; see report §6.2) | Missing idToken/code on all 3 providers (400) |
| 4. Cars - CRUD | Filtered GET, authenticated POST, PATCH by owner, DELETE by owner | POST with no token (401), PATCH/DELETE by a non-owner (403) |
| 5. Users - Profile | PATCH phone/location | Name/email silently ignored on PATCH, unauthenticated PATCH (401), PATCH by a different user (403), PUT rejected (405) |

## Retesting

Every failure found during development (e.g. the profile read-only-fields
gap fixed by `stripReadonlyProfileFields` in the backend) has a
corresponding request here — folder 5's "attempt to change name/email"
case — so re-running the collection after a fix is the retest evidence.

## Evidence for the report

Run the collection, then Export the Runner's results (or screenshot the
summary: X/X requests passed) and drop that into the report's Section 5.1
alongside the Jest/Supertest terminal output, per the rubric's explicit
mention of Postman-based testing.
