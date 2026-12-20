import type {
  Bookmark,
  Category,
  Tag,
  CreateBookmarkDto,
  UpdateBookmarkDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CreateTagDto,
  UpdateTagDto,
} from '../types';

const API_BASE = '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || 'Request failed');
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  bookmarks: {
    list: (params?: { categoryId?: string; tag?: string; search?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.categoryId) searchParams.set('categoryId', params.categoryId);
      if (params?.tag) searchParams.set('tag', params.tag);
      if (params?.search) searchParams.set('search', params.search);
      const query = searchParams.toString();
      return fetchJSON<Bookmark[]>(`${API_BASE}/bookmarks${query ? `?${query}` : ''}`);
    },

    get: (id: string) => fetchJSON<Bookmark>(`${API_BASE}/bookmarks/${id}`),

    create: (data: CreateBookmarkDto) =>
      fetchJSON<Bookmark>(`${API_BASE}/bookmarks`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: string, data: UpdateBookmarkDto) =>
      fetchJSON<Bookmark>(`${API_BASE}/bookmarks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchJSON<void>(`${API_BASE}/bookmarks/${id}`, {
        method: 'DELETE',
      }),
  },

  categories: {
    list: () => fetchJSON<Category[]>(`${API_BASE}/categories`),

    create: (data: CreateCategoryDto) =>
      fetchJSON<Category>(`${API_BASE}/categories`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: string, data: UpdateCategoryDto) =>
      fetchJSON<Category>(`${API_BASE}/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchJSON<void>(`${API_BASE}/categories/${id}`, {
        method: 'DELETE',
      }),
  },

  tags: {
    list: () => fetchJSON<Tag[]>(`${API_BASE}/tags`),

    create: (data: CreateTagDto) =>
      fetchJSON<Tag>(`${API_BASE}/tags`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: string, data: UpdateTagDto) =>
      fetchJSON<Tag>(`${API_BASE}/tags/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchJSON<void>(`${API_BASE}/tags/${id}`, {
        method: 'DELETE',
      }),
  },
};
