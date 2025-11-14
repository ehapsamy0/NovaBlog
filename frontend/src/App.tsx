import { Navigate, Route, Routes } from "react-router-dom";
import PrivateLayout from "./layouts/PrivateLayout";
import PublicLayout from "./layouts/PublicLayout";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import ManagePostsPage from "./pages/ManagePostsPage";
import PostCreatePage from "./pages/PostCreatePage";
import PostDetailPage from "./pages/PostDetailPage";
import PostEditPage from "./pages/PostEditPage";
import PublicBlogPage from "./pages/PublicBlogPage";
import ProtectedRoute from "./auth/ProtectedRoute";

const App = () => {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/blog" element={<PublicBlogPage />} />
        <Route path="/posts/:slug" element={<PostDetailPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<PrivateLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/posts/manage" element={<ManagePostsPage />} />
          <Route path="/posts/manage/new" element={<PostCreatePage />} />
          <Route path="/posts/manage/:slug/edit" element={<PostEditPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/blog" replace />} />
    </Routes>
  );
};

export default App;
