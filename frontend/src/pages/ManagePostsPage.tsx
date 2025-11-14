import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { deletePost, fetchPosts } from "../api/posts";
import type { PostListItem } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageContainer from "../components/ui/PageContainer";

const badgeStyles: Record<PostListItem["status"], string> = {
  draft: "bg-amber-100 text-amber-800",
  published: "bg-emerald-100 text-emerald-700",
};

const ManagePostsPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
  const queryClient = useQueryClient();

  const queryKey = useMemo(
    () => ["authorPosts", user?.id, page],
    [user?.id, page],
  );

  const postsQuery = useQuery({
    queryKey,
    queryFn: () =>
      fetchPosts({
        page,
      }),
    enabled: Boolean(user?.id),
    keepPreviousData: true,
  });

  const deleteMutation = useMutation({
    mutationFn: (slug: string) => deletePost(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authorPosts"] });
    },
  });

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1) return;
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
  };

  const handleDelete = (slug: string) => {
    const confirmation = window.confirm(
      "Are you sure you want to delete this post?",
    );
    if (!confirmation) return;
    deleteMutation.mutate(slug);
  };

  const posts = postsQuery.data?.results ?? [];
  const hasNext = Boolean(postsQuery.data?.next);
  const hasPrev = Boolean(postsQuery.data?.previous) && page > 1;

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 via-primary-500 to-secondary p-6 text-white shadow-soft-card">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold">My Posts</h1>
              <p className="text-sm text-white/80">
                Create, edit, and manage articles you&apos;ve authored.
              </p>
            </div>
            <Link
              to="/posts/manage/new"
              className="inline-flex items-center rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-primary-700 shadow-soft-card hover:-translate-y-0.5"
            >
              New Post
            </Link>
          </div>
        </div>

        <Card>
          {postsQuery.isLoading ? (
            <div className="flex min-h-[180px] items-center justify-center text-sm font-medium text-slate-500">
              Loading posts…
            </div>
          ) : null}

          {postsQuery.isError ? (
            <div className="text-center">
              <p className="text-base font-semibold text-slate-800">
                Unable to load your posts
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Please try again in a moment.
              </p>
              <Button
                type="button"
                className="mt-4"
                variant="secondary"
                onClick={() => postsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : null}

          {!postsQuery.isLoading &&
          !postsQuery.isError &&
          posts.length === 0 ? (
            <div className="text-center">
              <p className="text-base font-semibold text-slate-800">
                No posts yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Start by creating your first post.
              </p>
            </div>
          ) : null}

          {!postsQuery.isLoading && !postsQuery.isError && posts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="mt-2 w-full min-w-[600px] border-collapse text-sm">
                <thead className="text-left text-xs font-semibold uppercase tracking-wide text-primary-700">
                  <tr>
                    <th className="border-b border-slate-200 pb-3">Title</th>
                    <th className="border-b border-slate-200 pb-3">Status</th>
                    <th className="border-b border-slate-200 pb-3">
                      Created
                    </th>
                    <th className="border-b border-slate-200 pb-3">
                      Published
                    </th>
                    <th className="border-b border-slate-200 pb-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr
                      key={post.id}
                      className="border-b border-white/60 last:border-none hover:bg-primary/5 transition"
                    >
                      <td className="py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">
                            {post.title}
                          </span>
                          <span className="text-xs text-primary-500">
                            {post.category?.name ?? "Uncategorized"}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeStyles[post.status]}`}
                        >
                          {post.status === "published" ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="py-4 text-slate-600">
                        {new Date(post.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 text-slate-600">
                        {post.published_at
                          ? new Date(post.published_at).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            to={`/posts/manage/${post.slug}/edit`}
                            className="text-sm font-semibold text-primary hover:underline"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(post.slug)}
                            className="text-sm font-semibold text-rose-600 hover:underline"
                            disabled={deleteMutation.isLoading}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </Card>

        {!postsQuery.isLoading && !postsQuery.isError && posts.length > 0 ? (
          <div className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/80 px-5 py-4 shadow-soft-card">
            <Button
              variant="secondary"
              disabled={!hasPrev}
              onClick={() => handlePageChange(page - 1)}
            >
              Previous
            </Button>
            <span className="text-sm font-semibold text-primary-800">
              Page {page}
            </span>
            <Button
              variant="secondary"
              disabled={!hasNext}
              onClick={() => handlePageChange(page + 1)}
            >
              Next
            </Button>
          </div>
        ) : null}
      </div>
    </PageContainer>
  );
};

export default ManagePostsPage;
