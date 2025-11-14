export type User = {
  id: number;
  username: string;
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  is_staff?: boolean;
};

export type AuthTokens = {
  access: string;
  refresh: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
};

export type Tag = {
  id: number;
  name: string;
  slug: string;
};

export type Comment = {
  id: number;
  user_name?: string | null;
  name?: string | null;
  content: string;
  is_approved?: boolean;
  created_at: string;
};

export type PostListItem = {
  id: number;
  title: string;
  slug: string;
  author_name: string;
  category: Category | null;
  tags: Tag[];
  status: "draft" | "published";
  created_at: string;
  published_at: string | null;
  cover_image?: string | null;
  content?: string;
};

export type PostDetail = {
  id: number;
  title: string;
  slug: string;
  author_name: string;
  content: string;
  category: Category | null;
  tags: Tag[];
  status: "draft" | "published";
  cover_image: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export type PostWriteData = {
  title: string;
  content: string;
  status: "draft" | "published";
  category_id?: number | null;
  tag_ids?: number[];
  cover_image?: File | null;
};

export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type DashboardOverview = {
  total_posts: number;
  total_published_posts: number;
  total_draft_posts: number;
  total_comments: number;
  posts_last_7_days: number;
  comments_last_7_days: number;
};

export type ChartData = {
  labels: string[];
  values: number[];
};
