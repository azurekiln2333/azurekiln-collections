import { useState, useEffect, useCallback } from 'react';
import { api } from './services/api';
import type { Bookmark, Category, Tag, CreateBookmarkDto, CreateCategoryDto, CreateTagDto } from './types';
import TopNavBar from './components/TopNavBar';
import SideNavBar from './components/SideNavBar';
import BottomNavBar from './components/BottomNavBar';
import BookmarkCard from './components/BookmarkCard';
import BookmarkModal from './components/BookmarkModal';
import CategoryManager from './components/CategoryManager';
import TagManager from './components/TagManager';

type ViewMode = 'library' | 'categories' | 'tags';

export default function App() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>('library');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [bookmarksData, categoriesData, tagsData] = await Promise.all([
        api.bookmarks.list({
          categoryId: selectedCategory || undefined,
          search: searchQuery || undefined,
        }),
        api.categories.list(),
        api.tags.list(),
      ]);
      setBookmarks(bookmarksData);
      setCategories(categoriesData);
      setTags(tagsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddBookmark = () => {
    setEditingBookmark(null);
    setIsModalOpen(true);
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setIsModalOpen(true);
  };

  const handleDeleteBookmark = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bookmark?')) return;
    try {
      await api.bookmarks.delete(id);
      await fetchData();
    } catch (error) {
      console.error('Failed to delete bookmark:', error);
      alert(error instanceof Error ? error.message : 'Failed to delete bookmark');
    }
  };

  const handleSaveBookmark = async (data: CreateBookmarkDto) => {
    try {
      if (editingBookmark) {
        await api.bookmarks.update(editingBookmark.id, data);
      } else {
        await api.bookmarks.create(data);
      }
      await fetchData();
      setIsModalOpen(false);
      setEditingBookmark(null);
    } catch (error) {
      console.error('Failed to save bookmark:', error);
      alert(error instanceof Error ? error.message : 'Failed to save bookmark');
    }
  };

  const handleCreateCategory = async (data: CreateCategoryDto) => {
    await api.categories.create(data);
    await fetchData();
  };

  const handleUpdateCategory = async (id: string, data: CreateCategoryDto) => {
    await api.categories.update(id, data);
    await fetchData();
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return;

    try {
      await api.categories.delete(id);
      if (selectedCategory === id) {
        setSelectedCategory(null);
      }
      await fetchData();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to delete category');
    }
  };

  const handleCreateTag = async (data: CreateTagDto) => {
    await api.tags.create(data);
    await fetchData();
  };

  const handleUpdateTag = async (id: string, data: CreateTagDto) => {
    await api.tags.update(id, data);
    await fetchData();
  };

  const handleDeleteTag = async (id: string) => {
    if (!confirm('Delete this tag?')) return;

    try {
      await api.tags.delete(id);
      await fetchData();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to delete tag');
    }
  };

  const groupedBookmarks = categories.reduce((acc, category) => {
    const categoryBookmarks = bookmarks.filter((b) => b.categoryId === category.id);
    if (categoryBookmarks.length > 0) {
      acc[category.id] = {
        category,
        bookmarks: categoryBookmarks,
      };
    }
    return acc;
  }, {} as Record<string, { category: Category; bookmarks: Bookmark[] }>);

  const pageTitle =
    currentView === 'categories'
      ? 'Category Management'
      : currentView === 'tags'
        ? 'Tag Management'
        : selectedCategory
          ? categories.find((c) => c.id === selectedCategory)?.name || 'All Artifacts'
          : 'Recent Artifacts';

  const pageDescription =
    currentView === 'categories'
      ? 'Create, edit, and organize bookmark categories.'
      : currentView === 'tags'
        ? 'Create reusable tags for filtering and search.'
        : 'Manage and curate your digital discovery gallery.';

  return (
    <div className="bg-surface font-body text-on-surface antialiased min-h-screen">
      <TopNavBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAddBookmark={handleAddBookmark}
      />

      <SideNavBar
        categories={categories}
        selectedCategory={selectedCategory}
        currentView={currentView}
        onSelectCategory={setSelectedCategory}
        onSelectView={setCurrentView}
        onAddBookmark={handleAddBookmark}
      />

      <main className="md:ml-64 pt-24 px-8 pb-12 min-h-screen">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-headline font-extrabold text-blue-900 tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-sm text-slate-500 font-body">
              {pageDescription}
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <span className="material-symbols-outlined animate-spin text-primary text-4xl">
                progress_activity
              </span>
            </div>
          ) : currentView === 'categories' ? (
            <CategoryManager
              categories={categories}
              onCreate={handleCreateCategory}
              onUpdate={handleUpdateCategory}
              onDelete={handleDeleteCategory}
            />
          ) : currentView === 'tags' ? (
            <TagManager
              tags={tags}
              onCreate={handleCreateTag}
              onUpdate={handleUpdateTag}
              onDelete={handleDeleteTag}
            />
          ) : bookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <span className="material-symbols-outlined text-6xl mb-4">inventory_2</span>
              <p className="text-lg font-headline">No bookmarks yet</p>
              <p className="text-sm mt-2">Click "Add Bookmark" to get started</p>
            </div>
          ) : (
            Object.values(groupedBookmarks).map(({ category, bookmarks: categoryBookmarks }) => (
              <section key={category.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-xl"
                      style={{ fontVariationSettings: "'FILL' 1", color: category.color }}
                    >
                      {category.icon}
                    </span>
                    <h2 className="text-lg font-headline font-bold text-blue-900">
                      {category.name}
                    </h2>
                    <span className="text-xs text-slate-400 font-label">
                      {categoryBookmarks.length}
                    </span>
                  </div>
                  <button
                    className="text-xs font-label font-semibold text-primary hover:underline"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    View All
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {categoryBookmarks.map((bookmark) => (
                    <BookmarkCard
                      key={bookmark.id}
                      bookmark={bookmark}
                      category={category}
                      onEdit={() => handleEditBookmark(bookmark)}
                      onDelete={() => handleDeleteBookmark(bookmark.id)}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </main>

      <button
        className="md:hidden fixed bottom-20 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-transform z-50"
        onClick={handleAddBookmark}
      >
        <span className="material-symbols-outlined text-3xl">add</span>
      </button>

      <BottomNavBar
        categories={categories}
        selectedCategory={selectedCategory}
        currentView={currentView}
        onSelectCategory={setSelectedCategory}
        onSelectView={setCurrentView}
      />

      {isModalOpen && (
        <BookmarkModal
          bookmark={editingBookmark}
          categories={categories}
          tags={tags}
          onSave={handleSaveBookmark}
          onClose={() => {
            setIsModalOpen(false);
            setEditingBookmark(null);
          }}
        />
      )}
    </div>
  );
}
