import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import PostForm from "../components/posts/PostForm";
import PageContainer from "../components/ui/PageContainer";

const PostCreatePage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (
    <PageContainer>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-wide text-primary">
            Create
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            New Post
          </h1>
          <p className="text-sm text-slate-500">
            Draft a new article and publish when you&apos;re ready.
          </p>
        </div>

        <PostForm
          mode="create"
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["authorPosts"] });
            navigate("/posts/manage");
          }}
        />
      </div>
    </PageContainer>
  );
};

export default PostCreatePage;
