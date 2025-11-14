import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import type { PostDetail, PostWriteData } from "../../api/types";
import {
  createPost,
  fetchCategories,
  fetchTags,
  updatePost,
} from "../../api/posts";

type PostFormMode = "create" | "edit";

type PostFormProps = {
  mode: PostFormMode;
  initialPost?: PostDetail;
  onSuccess: (post: PostDetail) => void;
};

const PostForm = ({ mode, initialPost, onSuccess }: PostFormProps) => {
  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [status, setStatus] = useState<PostWriteData["status"]>(
    initialPost?.status ?? "draft",
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialPost?.category?.id ? String(initialPost.category.id) : "",
  );
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(
    initialPost?.tags.map((tag) => tag.id) ?? [],
  );
  const [coverImage, setCoverImage] = useState<File | null>(null);

  useEffect(() => {
    if (initialPost) {
      setTitle(initialPost.title);
      setContent(initialPost.content);
      setStatus(initialPost.status);
      setCategoryId(initialPost.category?.id ? String(initialPost.category.id) : "");
      setSelectedTagIds(initialPost.tags.map((tag) => tag.id));
    }
  }, [initialPost]);

  const mutation = useMutation({
    mutationFn: (payload: PostWriteData) => {
      if (mode === "create") {
        return createPost(payload);
      }
      if (!initialPost) {
        throw new Error("Missing post data for edit mode.");
      }
      return updatePost(initialPost.slug, payload);
    },
    onSuccess: (post) => {
      onSuccess(post);
      setCoverImage(null);
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const tagsQuery = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  const categoryOptions = useMemo(() => {
    const categories = Array.isArray(categoriesQuery.data)
      ? categoriesQuery.data
      : [];

    if (initialPost?.category) {
      const exists = categories.some(
        (category) => category.id === initialPost.category?.id,
      );
      return exists ? categories : [initialPost.category, ...categories];
    }

    return categories;
  }, [categoriesQuery.data, initialPost?.category]);

  const tagOptions = useMemo(() => {
    const tags = Array.isArray(tagsQuery.data) ? tagsQuery.data : [];

    if (initialPost?.tags?.length) {
      const missing = initialPost.tags.filter(
        (tag) => !tags.some((existing) => existing.id === tag.id),
      );
      return [...missing, ...tags];
    }

    return tags;
  }, [tagsQuery.data, initialPost?.tags]);

  const handleTagChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(event.target.selectedOptions).map((option) =>
      Number(option.value),
    );
    setSelectedTagIds(values);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: PostWriteData = {
      title,
      content,
      status,
      category_id: categoryId ? Number(categoryId) : null,
      tag_ids: selectedTagIds,
      cover_image: coverImage ?? undefined,
    };
    mutation.mutate(payload);
  };

  return (
    <Card>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700" htmlFor="title">
            Title
          </label>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700" htmlFor="content">
            Content
          </label>
          <textarea
            id="content"
            name="content"
            className="min-h-[200px] w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              name="status"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as PostWriteData["status"])
              }
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              name="category"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">No category</option>
              {categoriesQuery.isLoading ? (
                <option disabled value="">
                  Loading categories…
                </option>
              ) : categoriesQuery.isError ? (
                <option disabled value="">
                  Failed to load categories
                </option>
              ) : categoryOptions.length === 0 ? (
                <option disabled value="">
                  No categories available
                </option>
              ) : (
                categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))
              )}
            </select>
            {categoriesQuery.isError ? (
              <p className="text-xs text-rose-600">
                Unable to load categories. Please retry later.
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700" htmlFor="tags">
            Tags
          </label>
          <select
            id="tags"
            name="tags"
            multiple
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={selectedTagIds.map(String)}
            onChange={handleTagChange}
          >
            {tagsQuery.isLoading ? (
              <option disabled value="">
                Loading tags…
              </option>
            ) : tagsQuery.isError ? (
              <option disabled value="">
                Failed to load tags
              </option>
            ) : tagOptions.length === 0 ? (
              <option disabled value="">
                No tags available
              </option>
            ) : (
              tagOptions.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))
            )}
          </select>
          {tagsQuery.isError ? (
            <p className="text-xs text-rose-600">
              Unable to load tags. Please retry later.
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700" htmlFor="cover">
            Cover Image
          </label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              setCoverImage(file ?? null);
            }}
          />
          {initialPost?.cover_image ? (
            <p className="text-xs text-slate-500">
              Current image: {initialPost.cover_image}
            </p>
          ) : null}
        </div>

        {mutation.isError ? (
          <p className="text-sm font-semibold text-rose-600">
            Unable to save post. Please try again.
          </p>
        ) : null}

        <Button type="submit" className="w-full md:w-auto" disabled={mutation.isLoading}>
          {mutation.isLoading
            ? mode === "create"
              ? "Creating…"
              : "Saving…"
            : mode === "create"
            ? "Create Post"
            : "Save Changes"}
        </Button>
      </form>
    </Card>
  );
};

export default PostForm;
