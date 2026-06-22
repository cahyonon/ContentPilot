import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PostCard, PostItem } from "../components/PostCard";

export const PostsPage: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPosts();
  }, [page, status]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      let url = `/api/posts?page=${page}&limit=6`;
      if (status) {
        url += `&status=${status}`;
      }
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const body = await res.json();
        setPosts(body.data || []);
        setTotalPages(body.meta?.totalPages || 1);
      } else {
        setError("Failed to retrieve publication scheduler jobs.");
      }
    } catch (err) {
      setError("Network connection issue loading posts.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPosts();
  };

  const handleDuplicate = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/posts/${id}/duplicate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchPosts();
      } else {
        alert("Failed to clone post settings.");
      }
    } catch (err) {
      alert("Error duplicating post.");
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/posts/${id}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchPosts();
      } else {
        alert("Failed to cancel scheduled publish job.");
      }
    } catch (err) {
      alert("Error cancelling post.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this post?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchPosts();
      } else {
        alert("Failed to delete post record.");
      }
    } catch (err) {
      alert("Error deleting post.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Post Scheduling Vault</h1>
          <p className="text-sm text-slate-500">Design, edit, and queue posts across social channels.</p>
        </div>
        <button
          onClick={() => navigate("/wizard")}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md transition flex items-center gap-1.5"
        >
          <span>➕</span> Create New Post
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts..."
              className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl text-sm font-semibold dark:text-white transition"
            >
              Search
            </button>
          </div>

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value);
              }}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="READY">Ready</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="QUEUED">Queued</option>
              <option value="PUBLISHED">Published</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-sm text-slate-500">Retrieving scheduler posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 border border-dashed rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          <p className="text-slate-500 text-sm">No scheduled or draft posts found matching filters.</p>
          <button
            onClick={() => navigate("/wizard")}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow"
          >
            Launch Wizard
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onView={(id) => navigate(`/posts/${id}`)}
                onDuplicate={handleDuplicate}
                onCancel={handleCancel}
                onDelete={handleDelete}
              />
            ))}
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-4 py-2 border rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-white"
            >
              Previous
            </button>
            <span className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-4 py-2 border rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-white"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};
