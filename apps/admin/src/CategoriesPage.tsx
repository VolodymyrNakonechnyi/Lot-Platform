import { useState, type FormEvent } from 'react';
import { createCategorySchema } from '@app/contracts';
import { useCategories, useCreateCategory, useDeleteCategory } from './queries';

const MESSAGES: Record<string, string> = {
  name_required: 'Enter a name.',
  slug_required: 'Enter a slug.',
  invalid_slug: 'Slug: lowercase letters, digits and dashes.',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function CategoryForm() {
  const create = useCreateCategory();
  const categories = useCategories();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [parentId, setParentId] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = createCategorySchema.safeParse({
      name,
      slug: slug || slugify(name),
      parentId: parentId ? Number(parentId) : null,
      attributes: [],
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(MESSAGES[issue.message] ?? issue.message);
      return;
    }
    setError(null);
    create.mutate(parsed.data, {
      onSuccess: () => {
        setName('');
        setSlug('');
        setParentId('');
      },
    });
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <label className="admin-field">
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="admin-field">
        Slug
        <input
          value={slug}
          placeholder={slugify(name) || 'auto'}
          onChange={(e) => setSlug(e.target.value)}
        />
      </label>
      <label className="admin-field">
        Parent
        <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
          <option value="">–</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="admin-button admin-button--approve"
        disabled={create.isPending}
      >
        {create.isPending ? 'Saving…' : 'Add category'}
      </button>
      {(error ?? create.error) && (
        <p className="admin-error" role="alert">
          {error ?? create.error?.message}
        </p>
      )}
    </form>
  );
}

export function CategoriesPage() {
  const categories = useCategories();
  const remove = useDeleteCategory();
  const names = new Map(categories.data?.map((c) => [c.id, c.name]));

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <h1>Categories</h1>
      </header>
      <CategoryForm />

      {categories.isPending && <p className="admin-muted">Loading…</p>}
      {categories.error && (
        <p className="admin-error">{categories.error.message}</p>
      )}
      {remove.error && <p className="admin-error">{remove.error.message}</p>}
      {categories.data && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Parent</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {categories.data.map((category) => (
                <tr key={category.id}>
                  <td className="admin-cell-title">{category.name}</td>
                  <td>
                    <code>{category.slug}</code>
                  </td>
                  <td>
                    {category.parentId
                      ? (names.get(category.parentId) ?? category.parentId)
                      : '–'}
                  </td>
                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="admin-button admin-button--reject"
                        disabled={remove.isPending}
                        onClick={() => {
                          if (window.confirm(`Delete «${category.name}»?`)) {
                            remove.mutate(category.id);
                          }
                        }}
                      >
                        delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
