import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PostStatusBadge } from "../components/PostStatusBadge";

export const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setPost(data);
      } else {
        setError("Failed to locate details for the requested post ID.");
      }
    } catch (err) {
      setError("Network connection issue loading post details.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/posts/${id}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchDetail();
      } else {
        alert("Failed to cancel scheduled publish job.");
      }
    } catch (err) {
      alert("Error cancelling post.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to permanently delete this post?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        navigate("/posts");
      } else {
        alert("Failed to delete post record.");
      }
    } catch (err) {
      alert("Error deleting post.");
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-sm text-slate-500">Loading post details...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="space-y-4 max-w-xl mx-auto text-center py-12">
        <div className="p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm">
          {error || "Post data not available."}
        </div>
        <button
          onClick={() => navigate("/posts")}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow"
        >
          Back to Posts List
        </button>
      </div>
    );
  }

  const isCancellable = ["SCHEDULED", "QUEUED"].includes(post.status.toUpperCase());

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <button
            onClick={() => navigate("/posts")}
            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold mb-2 block"
          >
            ← Back to Posts
          </button>
          <h1 className="text-2xl font-bold text-slate-850 dark:text-white">
            {post.title || "Untitled Post"}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {isCancellable && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow transition"
            >
              Cancel Schedule
            </button>
          )}
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow transition"
          >
            Delete Post
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase">Post Configuration</span>
              <PostStatusBadge status={post.status} />
            </div>

            <div className="space-y-2">
              <span className="block text-xs text-slate-500 font-bold uppercase tracking-wider">
                Caption
              </span>
              <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl whitespace-pre-wrap">
                {post.caption || "(No caption content)"}
              </p>
            </div>

            {post.mediaUrl && (
              <div className="space-y-2">
                <span className="block text-xs text-slate-500 font-bold uppercase tracking-wider">
                  Attached Media
                </span>
                <div className="aspect-video max-w-md rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <img src={post.mediaUrl} alt="Attached preview" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="block text-xs font-bold text-slate-400 uppercase">
              First Comment Queue ({post.postComments.length})
            </span>
            {post.postComments.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No automated comments scheduled for this post.</p>
            ) : (
              <div className="space-y-3">
                {post.postComments.map((comment: any, idx: number) => (
                  <div
                    key={comment.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/60 flex justify-between items-start gap-4"
                  >
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-slate-400 mr-2">#{idx + 1}</span>
                      {comment.commentText}
                    </div>
                    <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-bold px-2 py-0.5 rounded">
                      Delay: {comment.delaySeconds}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="block text-xs font-bold text-slate-400 uppercase">Publish Details</span>
            <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-400">
              {post.scheduledAt ? (
                <>
                  <div>
                    <span className="font-semibold block mb-0.5">Scheduled UTC Time</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 text-sm">
                      {new Date(post.scheduledAt).toISOString().replace("T", " ").substring(0, 19)} UTC
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold block mb-0.5">Target Timezone</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 text-sm">
                      {post.timezone || "Asia/Jakarta"}
                    </span>
                  </div>
                </>
              ) : (
                <p className="italic text-slate-400">This post is saved as a Draft and not scheduled.</p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="block text-xs font-bold text-slate-400 uppercase">
              Social Destinations ({post.postDestinations.length})
            </span>
            {post.postDestinations.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No destination accounts configured.</p>
            ) : (
              <div className="space-y-2.5">
                {post.postDestinations.map((dest: any) => (
                  <div
                    key={dest.id}
                    className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/60 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-250 block uppercase text-[9px]">
                        {dest.platform}
                      </span>
                      <span className="text-[10px] text-slate-400">@{dest.platformAccountId || "Account"}</span>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded uppercase">
                      {dest.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
