## 1. Schema

- [ ] 1.1 Replace the global unique on `category_attributes.key` with a `(category_id, key)` unique index (`fix(categories): scope attribute keys per category`)
- [ ] 1.2 Generate and review the Drizzle migration

## 2. Errors

- [ ] 2.1 Map the composite unique violation to 409 `attribute_key_taken`
- [ ] 2.2 Export the message key from `@app/contracts`

## 3. Verification

- [ ] 3.1 `pnpm build:shared && pnpm typecheck && pnpm lint`
- [ ] 3.2 `pnpm --filter ./apps/api test` – `CategoriesService` specs pass
- [ ] 3.3 Run the codeqa-analyze skill and the quality-gate skill; record the verdict
