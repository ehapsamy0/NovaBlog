import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { fetchOverview, fetchPostsPerCategory, fetchPostsPerDay } from "../api/dashboard";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageContainer from "../components/ui/PageContainer";

const pieColors = ["#2563eb", "#22c55e", "#f97316", "#f43f5e", "#a855f7", "#0ea5e9"];

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isStaff = Boolean(user?.is_staff);

  const overviewQuery = useQuery({
    queryKey: ["dashboard", "overview", isStaff],
    queryFn: () => fetchOverview(isStaff),
  });

  const postsPerDayQuery = useQuery({
    queryKey: ["dashboard", "postsPerDay", 30],
    queryFn: () => fetchPostsPerDay(30),
  });

  const postsPerCategoryQuery = useQuery({
    queryKey: ["dashboard", "postsPerCategory"],
    queryFn: fetchPostsPerCategory,
  });

  const stats = [
    {
      label: "Total Posts",
      value: overviewQuery.data?.total_posts ?? 0,
      subLabel: `Last 7 days: ${overviewQuery.data?.posts_last_7_days ?? 0}`,
    },
    {
      label: "Published Posts",
      value: overviewQuery.data?.total_published_posts ?? 0,
      subLabel: `${overviewQuery.data?.total_posts ?? 0} total`,
    },
    {
      label: "Draft Posts",
      value: overviewQuery.data?.total_draft_posts ?? 0,
      subLabel: "Waiting for publish",
    },
    {
      label: "Total Comments",
      value: overviewQuery.data?.total_comments ?? 0,
      subLabel: `Last 7 days: ${overviewQuery.data?.comments_last_7_days ?? 0}`,
    },
  ];

  const postsPerDayData =
    postsPerDayQuery.data?.labels.map((label, index) => ({
      label,
      value: postsPerDayQuery.data?.values[index] ?? 0,
    })) ?? [];

  const postsPerCategoryData =
    postsPerCategoryQuery.data?.labels.map((label, index) => ({
      name: label,
      value: postsPerCategoryQuery.data?.values[index] ?? 0,
    })) ?? [];

  const renderChartState = (
    query: typeof postsPerDayQuery | typeof postsPerCategoryQuery,
    emptyMessage: string,
    chart: ReactNode,
  ) => {
    if (query.isLoading) {
      return (
        <div className="flex min-h-[220px] items-center justify-center text-sm font-medium text-slate-500">
          Loading…
        </div>
      );
    }

    if (query.isError) {
      return (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Unable to load this chart
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => query.refetch()}
          >
            Retry
          </Button>
        </div>
      );
    }

    if (
      !query.data ||
      query.data.values.length === 0 ||
      query.data.values.every((value) => value === 0)
    ) {
      return (
        <div className="flex min-h-[220px] items-center justify-center text-sm text-slate-500">
          {emptyMessage}
        </div>
      );
    }

    return chart;
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 via-primary-500 to-secondary p-8 text-white shadow-soft-card">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                {isStaff ? "Admin" : "Author"} Overview
              </p>
              <h1 className="text-3xl font-semibold">Dashboard</h1>
              <p className="text-sm text-white/80">
                Track content performance, publishing cadence, and engagement.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={() => navigate("/posts/manage/new")}>
                New Post
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/blog")}
              >
                View Public Blog
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-primary-600">
                {stat.label}
              </p>
              {overviewQuery.isLoading ? (
                <div className="h-8 w-16 animate-pulse rounded bg-slate-200" />
              ) : (
                <p className="text-3xl font-semibold text-slate-900">
                  {stat.value}
                </p>
              )}
              <p className="text-sm text-slate-500">{stat.subLabel}</p>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="h-full">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-primary-700">
                  Posts per day
                </h2>
                <p className="text-sm text-slate-500">Last 30 days</p>
              </div>
            </div>
            {renderChartState(
              postsPerDayQuery,
              "No posts recorded in the selected range.",
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={postsPerDayData} margin={{ top: 10, right: 10, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })
                      }
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip
                      labelFormatter={(value) =>
                        new Date(value).toLocaleDateString()
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>,
            )}
          </Card>

          <Card className="h-full">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-primary-700">
                  Posts per category
                </h2>
                <p className="text-sm text-slate-500">Distribution</p>
              </div>
            </div>
            {renderChartState(
              postsPerCategoryQuery,
              "No categories available yet.",
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip />
                    <Pie
                      data={postsPerCategoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {postsPerCategoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={pieColors[index % pieColors.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>,
            )}
          </Card>
        </div>
      </div>
    </PageContainer>
  );
};

export default DashboardPage;
