import type { Category } from '../types';

type ViewMode = 'library' | 'categories' | 'tags';

interface SideNavBarProps {
  categories: Category[];
  selectedCategory: string | null;
  currentView: ViewMode;
  onSelectCategory: (categoryId: string | null) => void;
  onSelectView: (view: ViewMode) => void;
  onAddBookmark: () => void;
}

export default function SideNavBar({
  categories,
  selectedCategory,
  currentView,
  onSelectCategory,
  onSelectView,
  onAddBookmark,
}: SideNavBarProps) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 pt-20 bg-slate-50 no-scrollbar tonal-transition z-40 hidden md:block">
      <div className="flex flex-col gap-1 py-4 h-full font-headline text-sm font-medium">
        <div className="px-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                inventory_2
              </span>
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tighter text-blue-900 leading-tight">
                The Archive
              </h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Cloud Storage
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <button
            className={`w-full text-left rounded-lg mx-2 flex items-center gap-3 px-4 py-2 transition-all ${
              currentView === 'library' && selectedCategory === null
                ? 'bg-blue-100/50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-200/50 hover:translate-x-1'
            }`}
            onClick={() => {
              onSelectView('library');
              onSelectCategory(null);
            }}
          >
            <span className="material-symbols-outlined text-lg">inventory_2</span>
            <span>Library</span>
          </button>

          <div className="px-4 py-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Categories
            </span>
          </div>

          {categories.map((category) => (
            <button
              key={category.id}
              className={`w-full text-left rounded-lg mx-2 flex items-center gap-3 px-4 py-2 transition-all ${
                currentView === 'library' && selectedCategory === category.id
                  ? 'bg-blue-100/50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-200/50 hover:translate-x-1'
              }`}
              onClick={() => {
                onSelectView('library');
                onSelectCategory(category.id);
              }}
            >
              <span
                className="material-symbols-outlined text-lg"
                style={{ color: category.color }}
              >
                {category.icon}
              </span>
              <span>{category.name}</span>
              {category.count !== undefined && (
                <span className="ml-auto text-[10px] text-slate-400">{category.count}</span>
              )}
            </button>
          ))}

          <button
            className={`w-full px-4 py-2 mx-2 flex items-center gap-3 rounded-lg duration-150 transition-all ${
              currentView === 'categories'
                ? 'bg-blue-100/50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-200/50 hover:translate-x-1'
            }`}
            onClick={() => onSelectView('categories')}
          >
            <span className="material-symbols-outlined text-lg">folder_managed</span>
            <span>Manage Categories</span>
          </button>
          <button
            className={`w-full px-4 py-2 mx-2 flex items-center gap-3 rounded-lg duration-150 transition-all ${
              currentView === 'tags'
                ? 'bg-blue-100/50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-200/50 hover:translate-x-1'
            }`}
            onClick={() => onSelectView('tags')}
          >
            <span className="material-symbols-outlined text-lg">sell</span>
            <span>Manage Tags</span>
          </button>
        </nav>

        <div className="px-4 mt-8">
          <button
            className="w-full bg-gradient-to-r from-primary to-primary-container text-white rounded-md py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-95"
            onClick={onAddBookmark}
          >
            <span className="material-symbols-outlined text-sm">add</span>
            <span>Add Bookmark</span>
          </button>
        </div>

        <div className="mt-auto pb-8 space-y-1">
          <button className="w-full text-slate-600 px-4 py-2 mx-2 flex items-center gap-3 rounded-lg hover:bg-slate-200/50 hover:translate-x-1 duration-150 transition-all">
            <span className="material-symbols-outlined text-lg">help</span>
            <span>Help Center</span>
          </button>
          <button className="w-full text-slate-600 px-4 py-2 mx-2 flex items-center gap-3 rounded-lg hover:bg-slate-200/50 hover:translate-x-1 duration-150 transition-all">
            <span className="material-symbols-outlined text-lg">account_circle</span>
            <span>Account</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
