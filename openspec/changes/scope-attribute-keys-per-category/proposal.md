# Scope attribute keys per category

## Why

`category_attributes.key` has a global `.unique()` (migration 0008). Two categories cannot both define `brand`, which contradicts the categories spec and makes 7 of 59 API tests fail (`CategoriesService`). The codeqa run and the test baseline in `docs/quality` point to this as the top defect.

## What Changes

- Replace the global unique index on `category_attributes.key` with a composite unique index on `(category_id, key)`.
- Generate a Drizzle migration; no data migration is needed because the global constraint is stricter.
- Map the composite-constraint violation to HTTP 409 with `attribute_key_taken`.

Affected apps: api. Capabilities: categories.

## Non-goals

- Renaming or re-typing existing attributes.
- Changing the admin console form (it does not edit attributes yet).

## Impact

- Risk: low; the new constraint is weaker, existing rows stay valid.
- Tests: the 7 failing `CategoriesService` specs are expected to pass.
