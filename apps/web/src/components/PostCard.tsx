import React from "react";
import { PostStatusBadge } from "./PostStatusBadge";

export interface PostDestination {
  id: string;
  platform: string;
  status: string;
}

export interface PostComment {
  id: string;
  commentText: string;
}

export interface PostItem {
  id: string;
  title?: string;
  caption: string;
  mediaUrl?: string;
  mediaCount: number;
  status: string;
  scheduledAt?: string;
  timezone?: string;
  postDestinations: PostDestination[];
  postComments: PostComment[];
  createdAt: string;
}

interface PostCardProps {
  post: PostItem;
  onView: (id: string) => void;
  onDuplicate: (id: string) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onView,
  onDuplicate,
  onCancel,
  onDelete,
}) => {
  const isCancellable = ["SCHEDULED", "QUEUED"].includes(post.status.toUpperCase());
  const captionSnippet =
    post.caption.length > 80 ? `${post.caption.substring(0, 80)}...` : post.caption || "(No caption content)";

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
      <div className="p-5 space-y-4">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm truncate max-w-[180px]">
              {post.title || "Untitled Post"}
            </h4>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
              Created {new Date(post.createdAt).toLocaleDateString()}
            </p>
          </div>
          <PostStatusBadge status={post.status} />
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 min-h-[48px]">
          {captionSnippet}
        </p>

        {post.mediaUrl && (
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-150 dark:border-slate-700">
            <img src={post.mediaUrl} alt="Post preview" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-700">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1">
            Publish To:
          </span>
          {post.postDestinations.length === 0 ? (
            <span className="text-[10px] text-slate-400 italic">No channels selected</span>
          ) : (
            post.postDestinations.map((dest) => (
              <span
                key={dest.id}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded text-[9px] font-bold uppercase"
              >
                {dest.platform}
              </span>
            ))
          )}
        </div>
      </div>

      <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-700 flex flex-col gap-3">
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span>Media: {post.mediaCount} asset(s)</span>
          <span>First Comments: {post.postComments.length}</span>
        </div>

        {post.scheduledAt && (
          <div className="text-[10px] text-indigo-650 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 px-2 py-1 rounded-lg truncate">
            🕒 Scheduled: {new Date(post.scheduledAt).toLocaleString()} ({post.timezone || "UTC"})
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onView(post.id)}
            className="py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg text-xs font-bold transition shadow-sm"
          >
            Details
          </button>
          <button
            onClick={() => onDuplicate(post.id)}
            className="py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs font-bold transition"
          >
            Duplicate
          </button>
        </div>

        <div className="flex justify-between gap-2 border-t border-slate-100 dark:border-slate-700/50 pt-2">
          {isCancellable ? (
            <button
              onClick={() => onCancel(post.id)}
              className="text-[10px] text-amber-600 hover:text-amber-700 hover:underline font-bold"
            >
              Cancel Schedule
            </button>
          ) : (
            <div className="w-1"></div>
          )}
          <button
            onClick={() => onDelete(post.id)}
            className="text-[10px] text-rose-600 hover:text-rose-700 hover:underline font-bold"
          >
            Delete Post
          </button>
        </div>
      </div>
    </div>
  );
};
