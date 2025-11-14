import apiClient from "./client";
import type { Comment, PaginatedResponse } from "./types";

export const fetchPostComments = async (
  postId: number,
): Promise<Comment[]> => {
  const response = await apiClient.get<Comment[] | PaginatedResponse<Comment>>(
    `/comments/${postId}/comments/`,
  );

  if (Array.isArray(response.data)) {
    return response.data;
  }

  return response.data.results ?? [];
};

export type CreateCommentPayload = {
  content: string;
  name?: string;
};

export const createPostComment = async (
  postId: number,
  payload: CreateCommentPayload,
): Promise<Comment> => {
  const response = await apiClient.post<Comment>(
    `/comments/${postId}/comments/`,
    payload,
  );
  return response.data;
};
