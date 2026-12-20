import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/index.js';
import type { Bookmark, Category, Tag, CreateBookmarkDto, UpdateBookmarkDto, CreateCategoryDto, CreateTagDto } from '../types/index.js';

const router = Router();

type BookmarkWithTags = Bookmark & { tags: Tag[] };

function isValidUrl(url: string) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function requireCategory(categoryId: string) {
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(categoryId) as Category | undefined;
}

function validateTagIds(tagIds: string[]) {
  if (tagIds.length === 0) return true;

  const placeholders = tagIds.map(() => '?').join(',');
  const rows = db.prepare(`SELECT id FROM tags WHERE id IN (${placeholders})`).all(...tagIds) as Pick<Tag, 'id'>[];
  return rows.length === new Set(tagIds).size;
}

function loadBookmarkTags(bookmarkIds: string[]) {
  if (bookmarkIds.length === 0) {
    return new Map<string, Tag[]>();
  }

  const placeholders = bookmarkIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT bt.bookmarkId, t.id, t.name, t.color
    FROM bookmark_tags bt
    JOIN tags t ON t.id = bt.tagId
    WHERE bt.bookmarkId IN (${placeholders})
    ORDER BY t.name
  `).all(...bookmarkIds) as (Tag & { bookmarkId: string })[];

  const byBookmark = new Map<string, Tag[]>();
  for (const row of rows) {
    const tags = byBookmark.get(row.bookmarkId) || [];
    tags.push({ id: row.id, name: row.name, color: row.color });
    byBookmark.set(row.bookmarkId, tags);
  }

  return byBookmark;
}

function attachTags(bookmarks: Bookmark[]): BookmarkWithTags[] {
  const tagsByBookmark = loadBookmarkTags(bookmarks.map((bookmark) => bookmark.id));
  return bookmarks.map((bookmark) => ({
    ...bookmark,
    tags: tagsByBookmark.get(bookmark.id) || [],
  }));
}

function getBookmarkWithTags(id: string) {
  const bookmark = db.prepare('SELECT * FROM bookmarks WHERE id = ?').get(id) as Bookmark | undefined;
  if (!bookmark) return undefined;
  return attachTags([bookmark])[0];
}

router.get('/', (_req, res) => {
  res.json({ message: 'Archive API v1', status: 'ok' });
});

router.get('/bookmarks', (req, res) => {
  const { categoryId, tag, search } = req.query;
  
  let sql = 'SELECT b.* FROM bookmarks b JOIN categories c ON c.id = b.categoryId';
  
  const conditions: string[] = [];
  const params: (string | number)[] = [];
  
  if (categoryId) {
    conditions.push('b.categoryId = ?');
    params.push(categoryId as string);
  }
  
  if (search) {
    conditions.push(`(
      b.title LIKE ?
      OR b.description LIKE ?
      OR b.url LIKE ?
      OR c.name LIKE ?
      OR EXISTS (
        SELECT 1
        FROM bookmark_tags bt
        JOIN tags t ON t.id = bt.tagId
        WHERE bt.bookmarkId = b.id AND t.name LIKE ?
      )
    )`);
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
  }
  
  if (tag) {
    conditions.push(`EXISTS (
      SELECT 1
      FROM bookmark_tags bt
      JOIN tags t ON t.id = bt.tagId
      WHERE bt.bookmarkId = b.id AND (t.id = ? OR t.name = ?)
    )`);
    params.push(tag as string, tag as string);
  }
  
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  
  sql += ' ORDER BY b.createdAt DESC';
  
  const bookmarks = db.prepare(sql).all(...params) as Bookmark[];
  res.json(attachTags(bookmarks));
});

router.get('/bookmarks/:id', (req, res) => {
  const { id } = req.params;
  
  const bookmark = getBookmarkWithTags(id);
  
  if (!bookmark) {
    return res.status(404).json({ error: 'Bookmark not found' });
  }

  res.json(bookmark);
});

router.post('/bookmarks', (req, res) => {
  const { title, url, description, favicon, image, categoryId, tags }: CreateBookmarkDto = req.body;
  
  if (!title?.trim() || !url?.trim() || !categoryId?.trim()) {
    return res.status(400).json({ error: 'Title, url, and categoryId are required' });
  }

  if (!isValidUrl(url)) {
    return res.status(400).json({ error: 'Url must be a valid absolute URL' });
  }

  if (!requireCategory(categoryId)) {
    return res.status(400).json({ error: 'Category does not exist' });
  }

  const tagIds = tags || [];
  if (!validateTagIds(tagIds)) {
    return res.status(400).json({ error: 'One or more tags do not exist' });
  }
  
  const id = uuidv4();
  
  const insert = db.prepare(`
    INSERT INTO bookmarks (id, title, url, description, favicon, image, categoryId)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  insert.run(id, title.trim(), url.trim(), description || null, favicon || null, image || null, categoryId);
  
  if (tagIds.length > 0) {
    const insertTag = db.prepare('INSERT OR IGNORE INTO bookmark_tags (bookmarkId, tagId) VALUES (?, ?)');
    for (const tagId of tagIds) {
      insertTag.run(id, tagId);
    }
  }
  
  res.status(201).json(getBookmarkWithTags(id));
});

router.put('/bookmarks/:id', (req, res) => {
  const { id } = req.params;
  const { title, url, description, favicon, image, categoryId, tags }: UpdateBookmarkDto = req.body;
  
  const existing = db.prepare('SELECT * FROM bookmarks WHERE id = ?').get(id) as Bookmark | undefined;
  
  if (!existing) {
    return res.status(404).json({ error: 'Bookmark not found' });
  }

  if (title !== undefined && !title.trim()) {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }

  if (url !== undefined && (!url.trim() || !isValidUrl(url))) {
    return res.status(400).json({ error: 'Url must be a valid absolute URL' });
  }

  if (categoryId !== undefined && !requireCategory(categoryId)) {
    return res.status(400).json({ error: 'Category does not exist' });
  }

  const tagIds = tags || [];
  if (tags !== undefined && !validateTagIds(tagIds)) {
    return res.status(400).json({ error: 'One or more tags do not exist' });
  }
  
  const update = db.prepare(`
    UPDATE bookmarks
    SET title = ?, url = ?, description = ?, favicon = ?, image = ?, categoryId = ?, updatedAt = datetime('now')
    WHERE id = ?
  `);
  
  update.run(
    title?.trim() || existing.title,
    url?.trim() || existing.url,
    description !== undefined ? description : existing.description,
    favicon !== undefined ? favicon : existing.favicon,
    image !== undefined ? image : existing.image,
    categoryId || existing.categoryId,
    id
  );
  
  if (tags !== undefined) {
    db.prepare('DELETE FROM bookmark_tags WHERE bookmarkId = ?').run(id);
    
    if (tagIds.length > 0) {
      const insertTag = db.prepare('INSERT OR IGNORE INTO bookmark_tags (bookmarkId, tagId) VALUES (?, ?)');
      for (const tagId of tagIds) {
        insertTag.run(id, tagId);
      }
    }
  }

  res.json(getBookmarkWithTags(id));
});

router.delete('/bookmarks/:id', (req, res) => {
  const { id } = req.params;
  
  const existing = db.prepare('SELECT * FROM bookmarks WHERE id = ?').get(id);
  
  if (!existing) {
    return res.status(404).json({ error: 'Bookmark not found' });
  }
  
  db.prepare('DELETE FROM bookmarks WHERE id = ?').run(id);
  
  res.status(204).send();
});

router.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY `order`').all() as Category[];
  
  const categoriesWithCount = categories.map(cat => {
    const count = db.prepare('SELECT COUNT(*) as count FROM bookmarks WHERE categoryId = ?').get(cat.id) as { count: number };
    return { ...cat, count: count.count };
  });
  
  res.json(categoriesWithCount);
});

router.post('/categories', (req, res) => {
  const { name, icon, color }: CreateCategoryDto = req.body;
  
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const existing = db.prepare('SELECT * FROM categories WHERE lower(name) = lower(?)').get(name.trim());
  if (existing) {
    return res.status(400).json({ error: 'Category already exists' });
  }
  
  const id = uuidv4();
  const maxOrder = db.prepare('SELECT MAX(`order`) as maxOrder FROM categories').get() as { maxOrder: number | null };
  const order = (maxOrder.maxOrder || 0) + 1;
  
  const insert = db.prepare('INSERT INTO categories (id, name, icon, color, `order`) VALUES (?, ?, ?, ?, ?)');
  insert.run(id, name.trim(), icon || 'folder', color || '#0a59b6', order);
  
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Category;
  res.status(201).json(category);
});

router.put('/categories/:id', (req, res) => {
  const { id } = req.params;
  const { name, icon, color } = req.body;
  
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Category | undefined;
  
  if (!existing) {
    return res.status(404).json({ error: 'Category not found' });
  }

  if (name !== undefined && !String(name).trim()) {
    return res.status(400).json({ error: 'Name cannot be empty' });
  }

  if (name !== undefined) {
    const duplicate = db.prepare('SELECT * FROM categories WHERE lower(name) = lower(?) AND id <> ?').get(String(name).trim(), id);
    if (duplicate) {
      return res.status(400).json({ error: 'Category already exists' });
    }
  }
  
  const update = db.prepare('UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?');
  update.run(name?.trim() || existing.name, icon || existing.icon, color || existing.color, id);
  
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Category;
  res.json(category);
});

router.delete('/categories/:id', (req, res) => {
  const { id } = req.params;
  
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  
  if (!existing) {
    return res.status(404).json({ error: 'Category not found' });
  }

  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (categoryCount.count <= 1) {
    return res.status(400).json({ error: 'At least one category is required' });
  }

  const bookmarkCount = db.prepare('SELECT COUNT(*) as count FROM bookmarks WHERE categoryId = ?').get(id) as { count: number };
  if (bookmarkCount.count > 0) {
    return res.status(409).json({ error: 'Move or delete bookmarks in this category first' });
  }
  
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  
  res.status(204).send();
});

router.get('/tags', (_req, res) => {
  const tags = db.prepare('SELECT * FROM tags ORDER BY name').all() as Tag[];
  
  const tagsWithCount = tags.map(tag => {
    const count = db.prepare('SELECT COUNT(*) as count FROM bookmark_tags WHERE tagId = ?').get(tag.id) as { count: number };
    return { ...tag, count: count.count };
  });
  
  res.json(tagsWithCount);
});

router.post('/tags', (req, res) => {
  const { name, color }: CreateTagDto = req.body;
  
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  
  const existing = db.prepare('SELECT * FROM tags WHERE lower(name) = lower(?)').get(name.trim());
  if (existing) {
    return res.status(400).json({ error: 'Tag already exists' });
  }
  
  const id = uuidv4();
  
  const insert = db.prepare('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)');
  insert.run(id, name.trim(), color || '#687780');
  
  const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(id) as Tag;
  res.status(201).json(tag);
});

router.put('/tags/:id', (req, res) => {
  const { id } = req.params;
  const { name, color }: Partial<CreateTagDto> = req.body;

  const existing = db.prepare('SELECT * FROM tags WHERE id = ?').get(id) as Tag | undefined;
  if (!existing) {
    return res.status(404).json({ error: 'Tag not found' });
  }

  if (name !== undefined && !name.trim()) {
    return res.status(400).json({ error: 'Name cannot be empty' });
  }

  if (name !== undefined) {
    const duplicate = db.prepare('SELECT * FROM tags WHERE lower(name) = lower(?) AND id <> ?').get(name.trim(), id);
    if (duplicate) {
      return res.status(400).json({ error: 'Tag already exists' });
    }
  }

  const update = db.prepare('UPDATE tags SET name = ?, color = ? WHERE id = ?');
  update.run(name?.trim() || existing.name, color || existing.color, id);

  const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(id) as Tag;
  res.json(tag);
});

router.delete('/tags/:id', (req, res) => {
  const { id } = req.params;
  
  const existing = db.prepare('SELECT * FROM tags WHERE id = ?').get(id);
  
  if (!existing) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  
  db.prepare('DELETE FROM tags WHERE id = ?').run(id);
  
  res.status(204).send();
});

export default router;
