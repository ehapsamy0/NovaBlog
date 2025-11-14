import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { fetchPost } from "../api/posts";
import PostForm from "../components/posts/PostForm";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageContainer from "../components/ui/PageContainer";

const PostEditPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const postQuery = useQuery({
    queryKey: ["post", slug],
    queryFn: () => fetchPost(slug ?? ""),
    enabled: Boolean(slug),
  });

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
            The post may have been deleted.
          </p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => navigate("/posts/manage")}
          >
            Back to posts
          </Button>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-wide text-primary">Edit</p>
          <h1 className="text-3xl font-semibold text-slate-900">
            Edit Post
          </h1>
          <p className="text-sm text-slate-500">
            Update your article content and metadata.
          </p>
        </div>

        <PostForm
          mode="edit"
          initialPost={postQuery.data}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["authorPosts"] });
            navigate("/posts/manage");
          }}
        />
      </div>
    </PageContainer>
  );
};

export default PostEditPage;
