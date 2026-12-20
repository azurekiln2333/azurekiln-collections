import { useState } from 'react';
import type { Bookmark, Category } from '../types';

interface BookmarkCardProps {
  bookmark: Bookmark;
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
}

export default function BookmarkCard({ bookmark, category, onEdit, onDelete }: BookmarkCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const handleOpenUrl = () => {
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="group bg-white border border-slate-100 rounded-lg p-4 flex flex-col justify-between hover:shadow-md hover:border-blue-100 transition-all duration-200 cursor-pointer"
      onClick={handleOpenUrl}
    >
      <div className="flex items-start justify-between mb-2">
        <div
          className="w-7 h-7 rounded flex items-center justify-center"
          style={{ backgroundColor: `${category.color}15` }}
        >
          <span
            className="material-symbols-outlined text-sm"
            style={{ color: category.color }}
          >
            {category.icon}
          </span>
        </div>
        <div className="relative">
          <button
            className="text-slate-300 group-hover:text-slate-500"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
          >
            <span className="material-symbols-outlined text-base">more_vert</span>
          </button>
          {showMenu && (
            <div
              className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-slate-100 py-1 z-10 min-w-[120px]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                onClick={() => {
                  setShowMenu(false);
                  onEdit();
                }}
              >
                <span className="material-symbols-outlined text-base">edit</span>
                Edit
              </button>
              <button
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                onClick={() => {
                  setShowMenu(false);
                  onDelete();
                }}
              >
                <span className="material-symbols-outlined text-base">delete</span>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      <h3 className="font-headline font-bold text-blue-900 text-sm line-clamp-2 leading-tight mb-2">
        {bookmark.title}
      </h3>
      {bookmark.description && (
        <p className="text-[11px] text-slate-500 line-clamp-2 mb-2">{bookmark.description}</p>
      )}
      <div className="flex flex-col gap-1.5 mt-auto">
        <span className="text-[9px] font-label font-medium text-slate-400 truncate">
          {bookmark.favicon || new URL(bookmark.url).hostname}
        </span>
        {bookmark.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {bookmark.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="text-[8px] px-1.5 py-0.5 rounded-sm font-label uppercase font-extrabold tracking-wider"
                style={{ backgroundColor: tag.color, color: '#0f1d25' }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
