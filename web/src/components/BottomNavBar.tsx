import type { Category } from '../types';

type ViewMode = 'library' | 'categories' | 'tags';

interface BottomNavBarProps {
  categories: Category[];
  selectedCategory: string | null;
  currentView: ViewMode;
  onSelectCategory: (categoryId: string | null) => void;
  onSelectView: (view: ViewMode) => void;
}

export default function BottomNavBar({
  categories,
  selectedCategory,
  currentView,
  onSelectCategory,
  onSelectView,
}: BottomNavBarProps) {
  return (
    <nav className="md:hidden fixed bottom-0 w-full bg-white/90 backdrop-blur-xl border-t border-slate-100 flex justify-around py-3 px-6 z-50">
      <button
        className={`flex flex-col items-center gap-1 ${currentView === 'library' && selectedCategory === null ? 'text-primary' : 'text-slate-400'}`}
        onClick={() => {
          onSelectView('library');
          onSelectCategory(null);
        }}
      >
        <span
          className="material-symbols-outlined"
          style={currentView === 'library' && selectedCategory === null ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          inventory_2
        </span>
        <span className="text-[10px] font-bold">Library</span>
      </button>
      {categories.slice(0, 2).map((category) => (
        <button
          key={category.id}
          className={`flex flex-col items-center gap-1 ${currentView === 'library' && selectedCategory === category.id ? 'text-primary' : 'text-slate-400'}`}
          onClick={() => {
            onSelectView('library');
            onSelectCategory(category.id);
          }}
        >
          <span
            className="material-symbols-outlined"
            style={currentView === 'library' && selectedCategory === category.id ? { fontVariationSettings: "'FILL' 1" } : {}}
          >
            {category.icon}
          </span>
          <span className="text-[10px] font-medium">{category.name}</span>
        </button>
      ))}
      <button
        className={`flex flex-col items-center gap-1 ${currentView === 'tags' ? 'text-primary' : 'text-slate-400'}`}
        onClick={() => onSelectView('tags')}
      >
        <span
          className="material-symbols-outlined"
          style={currentView === 'tags' ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          sell
        </span>
        <span className="text-[10px] font-medium">Tags</span>
      </button>
    </nav>
  );
}
