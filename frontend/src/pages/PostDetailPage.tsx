import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { createPostComment, fetchPostComments } from "../api/comments";
import { fetchPost } from "../api/posts";
import type { Comment } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageContainer from "../components/ui/PageContainer";
import { resolveMediaUrl } from "../utils/media";

const formatDate = (value: string | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const PostDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [commentContent, setCommentContent] = useState("");

  const postQuery = useQuery({
    queryKey: ["post", slug],
    queryFn: () => fetchPost(slug ?? ""),
    enabled: Boolean(slug),
  });

  const postId = postQuery.data?.id;

  const commentsQuery = useQuery({
    queryKey: ["comments", postId],
    queryFn: () => fetchPostComments(postId!),
    enabled: Boolean(postId),
  });

  const commentMutation = useMutation({
    mutationFn: () =>
      createPostComment(postId!, {
        content: commentContent.trim(),
      }),
    onSuccess: async () => {
      setCommentContent("");
      await queryClient.invalidateQueries({ queryKey: ["comments", postId] });
    },
  });

  const handleCommentSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!commentContent.trim() || !postId) return;
    commentMutation.mutate();
  };

  if (postQuery.isLoading) {
    return (
      <PageContainer>
        <div className="flex min-h-[200px] items-center justify-center text-sm font-medium text-slate-500">
          Loading post…
        </div>
      </PageContainer>
    );
  }

  if (postQuery.isError || !postQuery.data) {
    return (
      <PageContainer>
        <Card className="text-center">
          <p className="text-base font-semibold text-slate-800">
            Unable to load this post
          </p>
          <p className="mt-1 text-sm text-slate-500">
            The post may have been removed or the link is incorrect.
          </p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => postQuery.refetch()}
          >
            Retry
          </Button>
        </Card>
      </PageContainer>
    );
  }

  const post = postQuery.data;

  return (
    <PageContainer>
      <article className="space-y-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 via-primary-500 to-secondary p-8 text-white shadow-soft-card">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">
              {post.category?.name ?? "Uncategorized"}
            </p>
            <h1 className="text-4xl font-bold">{post.title}</h1>
            <p className="text-sm text-white/80">
              By {post.author_name} · {formatDate(post.published_at)}
            </p>
          </div>
          {post.cover_image ? (
            <div className="mt-6 overflow-hidden rounded-3xl border border-white/30 shadow-soft-card">
              <img
                src={resolveMediaUrl(post.cover_image) ?? undefined}
                alt={post.title}
                className="w-full object-cover"
              />
            </div>
          ) : null}
        </div>

        <Card>
          <div className="prose max-w-none text-slate-700">
            <p className="whitespace-pre-line leading-7">{post.content}</p>
          </div>
        </Card>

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
      </article>

      <section className="space-y-6 pt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">Comments</h2>
          <p className="text-sm text-slate-500">
            {commentsQuery.data?.length ?? 0} comments
          </p>
        </div>

        {user ? (
          <Card>
            <form className="space-y-4" onSubmit={handleCommentSubmit}>
              <label
                htmlFor="comment"
                className="text-sm font-medium text-slate-700"
              >
                Share your thoughts
              </label>
              <textarea
                id="comment"
                name="comment"
                className="min-h-[120px] w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Write a comment…"
                value={commentContent}
                onChange={(event) => setCommentContent(event.target.value)}
                required
              />

              {commentMutation.isError ? (
                <p className="text-sm font-medium text-rose-600">
                  Unable to post your comment. Please try again.
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={
                  commentMutation.isLoading || commentContent.trim().length === 0
                }
                className="w-full md:w-auto"
              >
                {commentMutation.isLoading ? "Posting…" : "Post comment"}
              </Button>
            </form>
          </Card>
        ) : (
          <Card className="text-center">
            <p className="text-sm text-slate-500">
              <Link to="/login" className="font-semibold text-primary">
                Log in
              </Link>{" "}
              to add a comment.
            </p>
          </Card>
        )}

        <Card className="space-y-4">
          {commentsQuery.isLoading ? (
            <p className="text-sm text-slate-500">Loading comments…</p>
          ) : null}

          {commentsQuery.isError ? (
            <div className="space-y-2 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Unable to load comments
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => commentsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : null}

          {!commentsQuery.isLoading &&
          !commentsQuery.isError &&
          (commentsQuery.data?.length ?? 0) === 0 ? (
            <p className="text-sm text-slate-500">No comments yet.</p>
          ) : null}

          {!commentsQuery.isLoading && !commentsQuery.isError
            ? commentsQuery.data?.map((comment: Comment) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-primary/10 bg-white/80 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between text-sm font-semibold text-primary-800">
                    <span>{comment.user_name ?? comment.name ?? "Guest"}</span>
                    <span className="text-xs text-primary-400">
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              ))
            : null}
        </Card>
      </section>
    </PageContainer>
  );
};

export default PostDetailPage;
