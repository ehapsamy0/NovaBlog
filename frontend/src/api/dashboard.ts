import apiClient from "./client";
import type { ChartData, DashboardOverview } from "./types";

export const fetchOverview = async (
  isStaff: boolean,
): Promise<DashboardOverview> => {
  const endpoint = isStaff ? "/dashboard/overview/" : "/dashboard/author-overview/";
  const response = await apiClient.get<DashboardOverview>(endpoint);
  return response.data;
};

export const fetchPostsPerDay = async (
  days: number,
): Promise<ChartData> => {
  const response = await apiClient.get<ChartData>(
    `/dashboard/posts-per-day/`,
    {
      params: { days },
    },
  );
  return response.data;
};

export const fetchPostsPerCategory = async (): Promise<ChartData> => {
  const response = await apiClient.get<ChartData>(
    "/dashboard/posts-per-category/",
  );
  return response.data;
};
