import { Link, Outlet } from "react-router-dom";

const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/blog" className="text-xl font-semibold text-primary">
            NovaBlog
          </Link>

          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link to="/blog" className="text-slate-600 hover:text-slate-900">
              Blog
            </Link>
            <Link to="/login" className="text-slate-600 hover:text-slate-900">
              Login
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex flex-1 justify-center">
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
