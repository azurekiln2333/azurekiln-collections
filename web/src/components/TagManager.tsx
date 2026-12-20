import { useState } from 'react';
import type { CreateTagDto, Tag } from '../types';

interface TagManagerProps {
  tags: Tag[];
  onCreate: (data: CreateTagDto) => Promise<void>;
  onUpdate: (id: string, data: CreateTagDto) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const colorOptions = ['#d6e5ef', '#d8e2ff', '#e7e8e9', '#d7e2ff', '#adc7ff', '#bac9d3'];

export default function TagManager({ tags, onCreate, onUpdate, onDelete }: TagManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(colorOptions[0]);
  const [error, setError] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setColor(colorOptions[0]);
    setError('');
  };

  const startEdit = (tag: Tag) => {
    setEditingId(tag.id);
    setName(tag.name);
    setColor(tag.color);
    setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingId) {
        await onUpdate(editingId, { name: name.trim(), color });
      } else {
        await onCreate({ name: name.trim(), color });
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tag');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-lg p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
          <div>
            <label className="block text-xs font-label font-bold text-slate-500 uppercase mb-1">
              Name
            </label>
            <input
              className="w-full px-3 py-2 bg-surface-container-low rounded-md border-none focus:ring-2 focus:ring-primary"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="New tag"
              required
            />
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
        {tags.map((tag) => (
          <article key={tag.id} className="bg-white border border-slate-100 rounded-lg p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span
                  className="inline-flex max-w-full items-center rounded-sm px-2 py-1 text-xs font-label font-extrabold uppercase"
                  style={{ backgroundColor: tag.color, color: '#0f1d25' }}
                >
                  <span className="truncate">{tag.name}</span>
                </span>
                <p className="mt-2 text-xs text-slate-500">{tag.count || 0} bookmarks</p>
              </div>
              <div className="flex gap-1">
                <button
                  className="p-2 rounded-md text-slate-500 hover:bg-slate-50"
                  onClick={() => startEdit(tag)}
                  aria-label={`Edit ${tag.name}`}
                >
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
                <button
                  className="p-2 rounded-md text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(tag.id)}
                  aria-label={`Delete ${tag.name}`}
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
