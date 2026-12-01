# Design

## Schema

In `apps/api/src/db/schema.ts` drop `.unique()` from `key` and add to the table callback:

```ts
uniqueIndex('category_attributes_category_key_uq').on(t.categoryId, t.key);
```

Run `pnpm --filter ./apps/api db:generate`; review that the migration drops `category_attributes_key_unique` and creates the composite index in one file.

## Errors

`isUniqueViolation(error, 'category_attributes_category_key_uq')` in `CategoriesService.createCategory` / `updateCategory` throws `ConflictException('attribute_key_taken')`. Keep the message key in `packages/shared` so the admin console can translate it.

## Alternatives

A partial index per root category was rejected: attributes belong to leaf categories and the composite key matches the domain rule directly.
