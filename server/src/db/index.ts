import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../../data/archive.db');

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'folder',
      color TEXT NOT NULL DEFAULT '#0a59b6',
      \`order\` INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL DEFAULT '#687780'
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      description TEXT,
      favicon TEXT,
      image TEXT,
      categoryId TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookmark_tags (
      bookmarkId TEXT NOT NULL,
      tagId TEXT NOT NULL,
      PRIMARY KEY (bookmarkId, tagId),
      FOREIGN KEY (bookmarkId) REFERENCES bookmarks(id) ON DELETE CASCADE,
      FOREIGN KEY (tagId) REFERENCES tags(id) ON DELETE CASCADE
    );
  `);

  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  
  if (categoryCount.count === 0) {
    const insertCategory = db.prepare('INSERT INTO categories (id, name, icon, color, `order`) VALUES (?, ?, ?, ?, ?)');
    
    const defaultCategories = [
      { id: 'cat-articles', name: 'Articles', icon: 'description', color: '#0a59b6', order: 1 },
      { id: 'cat-design', name: 'Design', icon: 'palette', color: '#0059bb', order: 2 },
      { id: 'cat-code', name: 'Code', icon: 'terminal', color: '#3673d1', order: 3 },
      { id: 'cat-videos', name: 'Videos', icon: 'play_circle', color: '#505e67', order: 4 },
    ];

    for (const cat of defaultCategories) {
      insertCategory.run(cat.id, cat.name, cat.icon, cat.color, cat.order);
    }

    const insertTag = db.prepare('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)');
    const defaultTags = [
      { id: 'tag-design', name: 'Design', color: '#d6e5ef' },
      { id: 'tag-ai', name: 'AI', color: '#d8e2ff' },
      { id: 'tag-ux', name: 'UX', color: '#e7e8e9' },
      { id: 'tag-tutorial', name: 'Tutorial', color: '#d7e2ff' },
      { id: 'tag-react', name: 'React', color: '#adc7ff' },
      { id: 'tag-css', name: 'CSS', color: '#bac9d3' },
    ];

    for (const tag of defaultTags) {
      insertTag.run(tag.id, tag.name, tag.color);
    }

    const insertBookmark = db.prepare(`
      INSERT INTO bookmarks (id, title, url, description, favicon, categoryId, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `);
    const insertBookmarkTag = db.prepare('INSERT INTO bookmark_tags (bookmarkId, tagId) VALUES (?, ?)');

    const defaultBookmarks = [
      { id: 'bm-1', title: 'The Future of Generative UI', url: 'https://medium.com/generative-ui', description: 'Beyond Templates', favicon: 'medium.com', categoryId: 'cat-articles', tags: ['tag-design', 'tag-ai'] },
      { id: 'bm-2', title: 'Sustainable Architecture', url: 'https://architecturaldigest.com/sustainable', description: 'High-Density Cities', favicon: 'architecturaldigest.com', categoryId: 'cat-articles', tags: [] },
      { id: 'bm-3', title: 'Modernism and Digital Workspace', url: 'https://substacks.com/modernism', description: 'Digital workspace insights', favicon: 'substacks.com', categoryId: 'cat-articles', tags: ['tag-ux'] },
      { id: 'bm-4', title: 'Linear 2.0 Redesign', url: 'https://dribbble.com/linear', description: 'UI/UX showcase', favicon: 'dribbble.com', categoryId: 'cat-design', tags: ['tag-design'] },
      { id: 'bm-5', title: 'Minimalist Brand Identity', url: 'https://behance.net/minimalist', description: 'Branding case study', favicon: 'behance.net', categoryId: 'cat-design', tags: ['tag-design'] },
      { id: 'bm-6', title: 'next-auth/core', url: 'https://next-auth.js.org/', description: 'Deep dive into authentication utilities for Next.js 14', favicon: 'next-auth.js.org', categoryId: 'cat-code', tags: ['tag-react'] },
      { id: 'bm-7', title: 'Container Queries', url: 'https://tailwindcss.com/docs/container-queries', description: 'Official documentation for container queries', favicon: 'tailwindcss.com', categoryId: 'cat-code', tags: ['tag-css'] },
      { id: 'bm-8', title: 'Tailwind UI Systems', url: 'https://youtube.com/tailwind', description: 'Video tutorial', favicon: 'youtube.com', categoryId: 'cat-videos', tags: ['tag-tutorial', 'tag-css'] },
    ];

    for (const bm of defaultBookmarks) {
      insertBookmark.run(bm.id, bm.title, bm.url, bm.description, bm.favicon, bm.categoryId);
      for (const tagId of bm.tags) {
        insertBookmarkTag.run(bm.id, tagId);
      }
    }
  }

  console.log('Database initialized successfully');
}
