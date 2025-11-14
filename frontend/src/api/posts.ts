import apiClient from "./client";
import type {
  PaginatedResponse,
  PostDetail,
  PostListItem,
  PostWriteData,
  Category,
  Tag,
} from "./types";

export type PostListParams = {
  page?: number;
  status?: "draft" | "published";
  search?: string;
  category__slug?: string;
  tags__slug?: string;
};

export const fetchPosts = async (
  params: PostListParams = {},
): Promise<PaginatedResponse<PostListItem>> => {
  const response = await apiClient.get<PaginatedResponse<PostListItem>>(
    "/posts/",
    {
      params,
    },
  );

  return response.data;
};

export const fetchPost = async (slug: string): Promise<PostDetail> => {
  const response = await apiClient.get<PostDetail>(`/posts/${slug}/`);
  return response.data;
};

const buildPostFormData = (data: PostWriteData) => {
  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("content", data.content);
  formData.append("status", data.status);

  if (typeof data.category_id === "number") {
    formData.append("category_id", String(data.category_id));
  } else if (data.category_id === null) {
    formData.append("category_id", "");
  }

  if (data.tag_ids && data.tag_ids.length > 0) {
    data.tag_ids.forEach((tagId) =>
      formData.append("tag_ids", String(tagId)),
    );
  } else if (data.tag_ids && data.tag_ids.length === 0) {
    formData.append("tag_ids", "");
  }

  if (data.cover_image instanceof File) {
    formData.append("cover_image", data.cover_image);
  }

  return formData;
};

export const createPost = async (payload: PostWriteData): Promise<PostDetail> => {
  const response = await apiClient.post<PostDetail>(
    "/posts/",
    buildPostFormData(payload),
  );
  return response.data;
};

export const updatePost = async (
  slug: string,
  payload: PostWriteData,
): Promise<PostDetail> => {
  const response = await apiClient.put<PostDetail>(
    `/posts/${slug}/`,
    buildPostFormData(payload),
  );
  return response.data;
};

export const deletePost = async (slug: string): Promise<void> => {
  await apiClient.delete(`/posts/${slug}/`);
};

// Placeholder helpers until categories/tags endpoints are surfaced.
export const fetchCategories = async (): Promise<Category[]> => {
  const response = await apiClient.get<
    Category[] | { results?: Category[] }
  >("/posts/categories/");
  if (Array.isArray(response.data)) {
    return response.data;
  }
  return response.data.results ?? [];
};

export const fetchTags = async (): Promise<Tag[]> => {
  const response = await apiClient.get<Tag[] | { results?: Tag[] }>(
    "/posts/tags/",
  );
  if (Array.isArray(response.data)) {
    return response.data;
  }
  return response.data.results ?? [];
};
