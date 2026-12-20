import { useState } from 'react';
import type { Category, CreateCategoryDto } from '../types';

interface CategoryManagerProps {
  categories: Category[];
  onCreate: (data: CreateCategoryDto) => Promise<void>;
  onUpdate: (id: string, data: CreateCategoryDto) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const iconOptions = ['folder', 'description', 'palette', 'terminal', 'play_circle', 'school'];
const colorOptions = ['#0a59b6', '#0059bb', '#3673d1', '#505e67', '#687780', '#ba1a1a'];

export default function CategoryManager({
  categories,
  onCreate,
  onUpdate,
  onDelete,
}: CategoryManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(iconOptions[0]);
  const [color, setColor] = useState(colorOptions[0]);
  const [error, setError] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setIcon(iconOptions[0]);
    setColor(colorOptions[0]);
    setError('');
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setIcon(category.icon);
    setColor(category.color);
    setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingId) {
        await onUpdate(editingId, { name: name.trim(), icon, color });
      } else {
        await onCreate({ name: name.trim(), icon, color });
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-lg p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_160px_180px_auto] md:items-end">
          <div>
            <label className="block text-xs font-label font-bold text-slate-500 uppercase mb-1">
              Name
            </label>
            <input
              className="w-full px-3 py-2 bg-surface-container-low rounded-md border-none focus:ring-2 focus:ring-primary"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="New category"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-label font-bold text-slate-500 uppercase mb-1">
              Icon
            </label>
            <select
              className="w-full px-3 py-2 bg-surface-container-low rounded-md border-none focus:ring-2 focus:ring-primary"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
            >
              {iconOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-label font-bold text-slate-500 uppercase mb-1">
              Color
            </label>
            <div className="flex gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`h-9 w-9 rounded-md border-2 ${
                    color === option ? 'border-blue-900' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: option }}
                  aria-label={`Use ${option}`}
                  onClick={() => setColor(option)}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                className="px-3 py-2 rounded-md bg-surface-container-high text-slate-600 font-label font-semibold"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-primary text-white font-label font-bold"
            >
              {editingId ? 'Save' : 'Add'}
            </button>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((category) => (
          <article key={category.id} className="bg-white border border-slate-100 rounded-lg p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="material-symbols-outlined h-10 w-10 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: `${category.color}20`, color: category.color }}
                >
                  {category.icon}
                </span>
                <div className="min-w-0">
                  <h3 className="font-headline font-bold text-blue-900 truncate">
                    {category.name}
                  </h3>
                  <p className="text-xs text-slate-500">{category.count || 0} bookmarks</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  className="p-2 rounded-md text-slate-500 hover:bg-slate-50"
                  onClick={() => startEdit(category)}
                  aria-label={`Edit ${category.name}`}
                >
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
                <button
                  className="p-2 rounded-md text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(category.id)}
                  aria-label={`Delete ${category.name}`}
                >
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
