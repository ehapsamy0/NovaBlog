import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchPosts } from "../api/posts";
import type { PostListItem } from "../api/types";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import PageContainer from "../components/ui/PageContainer";
import { resolveMediaUrl } from "../utils/media";

const formatDate = (value: string | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
};

const useQueryParam = (searchParams: URLSearchParams, key: string) =>
  searchParams.get(key) ?? "";

const PublicBlogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
  const search = useQueryParam(searchParams, "search");
  const categorySlug = useQueryParam(searchParams, "category__slug");
  const tagSlug = useQueryParam(searchParams, "tags__slug");

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const queryKey = useMemo(
    () => ["posts", { page, search, categorySlug, tagSlug }],
    [page, search, categorySlug, tagSlug],
  );

  const postsQuery = useQuery({
    queryKey,
    queryFn: () =>
      fetchPosts({
        page,
        search: search || undefined,
        category__slug: categorySlug || undefined,
        tags__slug: tagSlug || undefined,
      }),
    keepPreviousData: true,
  });

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1) return;
    updateParams({ page: String(nextPage) });
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateParams({
      search: searchInput.trim() || null,
      page: "1",
    });
  };

  const posts = postsQuery.data?.results ?? [];
  const hasNextPage = Boolean(postsQuery.data?.next);
  const hasPreviousPage = page > 1 && Boolean(postsQuery.data?.previous);

  const showEmptyState =
    !postsQuery.isLoading && !postsQuery.isError && posts.length === 0;

  return (
    <PageContainer>
      <div className="flex flex-col gap-10">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 via-primary-500 to-secondary p-8 shadow-soft-card text-white">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                Discover
              </p>
              <h1 className="text-4xl font-bold">Dive into the latest insights</h1>
              <p className="text-sm text-white/80">
                Search by topic, explore curated categories, and stay on top of community favourites.
              </p>
            </div>
            <form
              className="flex w-full flex-col gap-3 md:w-auto md:flex-row"
              onSubmit={handleSearchSubmit}
            >
              <Input
                placeholder="Search posts"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="md:w-72 bg-white text-slate-900"
              />
              <Button
                type="submit"
                className="w-full md:w-auto"
                disabled={postsQuery.isFetching}
              >
                {postsQuery.isFetching ? "Searching…" : "Search"}
              </Button>
            </form>
          </div>
          <div className="mt-6 text-sm text-white/80">
            <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-1 text-xs font-semibold tracking-wide">
              Category & tag filters arriving soon
            </span>
          </div>
        </div>

        {postsQuery.isLoading ? (
          <div className="flex min-h-[200px] items-center justify-center text-sm font-medium text-slate-500">
            Loading posts…
          </div>
        ) : null}

        {postsQuery.isError ? (
          <Card className="text-center">
            <p className="text-base font-semibold text-slate-800">
              Unable to load posts
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Something went wrong while fetching the feed.
            </p>
            <Button
              type="button"
              className="mt-4"
              variant="secondary"
              onClick={() => postsQuery.refetch()}
            >
              Retry
            </Button>
          </Card>
        ) : null}

        {showEmptyState ? (
          <Card className="text-center">
            <p className="text-base font-semibold text-slate-800">
              No posts found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search or filters.
            </p>
          </Card>
        ) : null}

        {!postsQuery.isLoading && !postsQuery.isError && posts.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {posts.map((post: PostListItem) => (
              <Card
                key={post.id}
                className="flex h-full flex-col justify-between border border-slate-200"
              >
                <div className="space-y-2">
                  {post.cover_image ? (
                    <div className="relative mb-3 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
                      <img
                        src={resolveMediaUrl(post.cover_image) ?? undefined}
                        alt={`Cover image for ${post.title}`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ) : null}

                  <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-primary-700">
                    {post.category ? (
                      <span className="font-semibold">
                        {post.category.name}
                      </span>
                    ) : (
                      <span className="font-semibold text-slate-400">
                        Uncategorized
                      </span>
                    )}
                    <span>•</span>
                    <span>{formatDate(post.published_at)}</span>
                  </div>

                  <Link
                    to={`/posts/${post.slug}`}
                    className="text-2xl font-semibold text-slate-900 transition hover:text-primary"
                  >
                    {post.title}
                  </Link>

                  <p className="text-sm text-slate-500 leading-relaxed">
                    {post.content
                      ? `${post.content.slice(0, 150)}${
                          post.content.length > 150 ? "…" : ""
                        }`
                      : "Stay tuned for a detailed summary coming soon."}
                  </p>

                  <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    By {post.author_name}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <span
                        key={tag.id}
                        className="rounded-full bg-gradient-to-r from-primary-50 to-secondary/20 px-3 py-1 text-xs font-semibold text-primary-700"
                      >
                        #{tag.name}
                      </span>
                    ))}
                  </div>
                  <Link
                    to={`/posts/${post.slug}`}
                    className="inline-flex items-center rounded-full border border-primary/30 px-4 py-1 text-xs font-semibold text-primary-700 hover:bg-primary/10"
                  >
                    Read more
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        ) : null}

        {!postsQuery.isLoading && !postsQuery.isError && posts.length > 0 ? (
          <div className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/80 px-5 py-4 shadow-soft-card">
            <Button
              variant="secondary"
              disabled={!hasPreviousPage}
              onClick={() => handlePageChange(page - 1)}
            >
              Previous
            </Button>
            <span className="text-sm font-semibold text-primary-800">
              Page {page}
            </span>
            <Button
              variant="secondary"
              disabled={!hasNextPage}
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

export default PublicBlogPage;
