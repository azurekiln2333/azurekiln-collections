interface TopNavBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddBookmark: () => void;
}

export default function TopNavBar({ searchQuery, onSearchChange, onAddBookmark }: TopNavBarProps) {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl shadow-sm font-headline antialiased tracking-tight">
      <div className="flex items-center justify-between px-8 h-16 w-full">
        <div className="flex items-center gap-8">
          <span className="text-xl font-bold text-blue-800">Archive</span>
          <nav className="hidden md:flex items-center gap-6">
            <a
              className="text-blue-700 font-semibold border-b-2 border-blue-600 px-1 py-1 h-16 flex items-center"
              href="#"
            >
              Recent
            </a>
            <a
              className="text-slate-500 font-medium hover:bg-slate-50 transition-colors px-3 py-1 rounded-lg"
              href="#"
            >
              Shared
            </a>
            <a
              className="text-slate-500 font-medium hover:bg-slate-50 transition-colors px-3 py-1 rounded-lg"
              href="#"
            >
              Starred
            </a>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden lg:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              search
            </span>
            <input
              className="w-64 bg-surface-container-highest border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
              placeholder="Search archive..."
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-500 hover:bg-slate-50 transition-colors active:scale-95 duration-200 rounded-full">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="p-2 text-slate-500 hover:bg-slate-50 transition-colors active:scale-95 duration-200 rounded-full">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <button
              className="hidden md:flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-white rounded-md py-2 px-4 text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
              onClick={onAddBookmark}
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Add Bookmark</span>
            </button>
            <div className="h-8 w-8 rounded-full bg-primary-container ml-2 overflow-hidden border-2 border-white flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-sm">person</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
