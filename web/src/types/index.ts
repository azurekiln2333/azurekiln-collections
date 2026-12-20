export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  favicon?: string;
  image?: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  order: number;
  createdAt: string;
  count?: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  count?: number;
}

export interface CreateBookmarkDto {
  title: string;
  url: string;
  description?: string;
  favicon?: string;
  image?: string;
  categoryId: string;
  tags?: string[];
}

export interface UpdateBookmarkDto {
  title?: string;
  url?: string;
  description?: string;
  favicon?: string;
  image?: string;
  categoryId?: string;
  tags?: string[];
}

export interface CreateCategoryDto {
  name: string;
  icon?: string;
  color?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  icon?: string;
  color?: string;
}

export interface CreateTagDto {
  name: string;
  color?: string;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
}
