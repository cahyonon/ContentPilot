import React, { useState, useEffect, useCallback } from "react";
import { api } from "../services/api.service";
import { UsageWidget } from "../components/UsageWidget";
import {
  Search,
  Trash2,
  Copy,
  Plus,
  X,
  Image as ImageIcon,
  Video as VideoIcon,
  AlertTriangle,
  Loader2,
  UploadCloud,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
  FileText,
} from "lucide-react";

interface MediaItem {
  id: string;
  originalName: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  duration: number | null;
  url: string;
  thumbnailUrl: string | null;
  status: string;
  createdAt: string;
}

interface StorageUsage {
  usedBytes: number;
  remainingBytes: number;
  percentage: number;
  limitBytes: number;
}

export const GalleryPage: React.FC = () => {
  // Gallery state
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"all" | "image" | "video">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Storage usage state
  const [usage, setUsage] = useState<StorageUsage | null>(null);

  // Modal / Preview state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Clipboard feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fetch gallery items
  const fetchGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const typeFilter = type === "all" ? undefined : type;
      const data = await api.get(
        `gallery?page=${page}&limit=${limit}${search ? `&search=${search}` : ""}${
          typeFilter ? `&type=${typeFilter}` : ""
        }`
      );
      setItems(data.data || []);
      setTotal(data.meta?.total || 0);
    } catch (err: any) {
      setError(err.message || "Failed to load media vault.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, type]);

  // Fetch storage usage
  const fetchUsage = useCallback(async () => {
    try {
      const usageData = await api.get("gallery/usage");
      setUsage(usageData);
    } catch (err) {
      console.error("Failed to fetch storage usage details", err);
    }
  }, []);

  useEffect(() => {
    fetchGallery();
    fetchUsage();
  }, [fetchGallery, fetchUsage]);

  // Handle Search Input Change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1); // Reset page to 1
  };

  // Handle Filter Change
  const handleTypeFilter = (filterType: "all" | "image" | "video") => {
    setType(filterType);
    setPage(1); // Reset page to 1
  };

  // Copy url to clipboard
  const handleCopyUrl = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert("Failed to copy URL.");
    }
  };

  // Delete media asset
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this media asset?")) return;
    try {
      await api.delete(`gallery/${id}`);
      // Refresh
      fetchGallery();
      fetchUsage();
      if (previewItem?.id === id) {
        setPreviewItem(null);
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete asset.");
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setUploadFile(e.dataTransfer.files[0]);
      setUploadError(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadFile(e.target.files[0]);
      setUploadError(null);
    }
  };

  // Upload file API call
  const handleUploadSubmit = async () => {
    if (!uploadFile) return;
    setUploadLoading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);

      await api.request("gallery/upload", {
        method: "POST",
        body: formData,
      });

      // Clear state and close modal
      setUploadFile(null);
      setIsUploadOpen(false);
      // Fetch updated items
      setPage(1);
      fetchGallery();
      fetchUsage();
    } catch (err: any) {
      setUploadError(err.message || "Upload failed. Please check file format and size rules.");
    } finally {
      setUploadLoading(false);
    }
  };

  // Formatter helpers
  const formatBytes = (bytes: number) => {
    if (!bytes) return "0 MB";
    const mb = bytes / (1024 * 1024);
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(1)} GB`;
  };

  const getPercentageColor = (pct: number) => {
    if (pct > 90) return "bg-red-500";
    if (pct > 75) return "bg-amber-500";
    return "bg-indigo-600";
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Upper Title Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Media Vault Gallery</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Securely upload, preview, and select media files for scheduling workflows.
          </p>
        </div>
        <button
          onClick={() => {
            setUploadFile(null);
            setUploadError(null);
            setIsUploadOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white hover:bg-indigo-700 font-semibold rounded-xl text-sm transition-all duration-200 shadow-md shadow-indigo-100 dark:shadow-none"
        >
          <Plus size={18} />
          Upload New File
        </button>
      </div>

      {/* Usage Indicator Alert Bar */}
      {usage && (
        <UsageWidget
          usedBytes={usage.usedBytes}
          limitBytes={usage.limitBytes}
          percentage={usage.percentage}
        />
      )}

      {/* Controls: Filters, Tabs, and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
          <button
            onClick={() => handleTypeFilter("all")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              type === "all"
                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            All Media
          </button>
          <button
            onClick={() => handleTypeFilter("image")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              type === "image"
                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Images
          </button>
          <button
            onClick={() => handleTypeFilter("video")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              type === "video"
                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Videos
          </button>
        </div>

        <div className="relative flex-1 sm:max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search media files by name..."
            value={search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white"
          />
        </div>
      </div>

      {/* Grid Library View */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="animate-spin text-indigo-600" size={32} />
          <span className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">Fetching gallery vault...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-6 rounded-2xl text-center">
          <p className="text-sm font-semibold text-red-800 dark:text-red-300">{error}</p>
          <button
            onClick={fetchGallery}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition"
          >
            Retry Fetch
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/80 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 dark:border-slate-800">
            <ImageIcon className="text-slate-400" size={28} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">No assets matched filters</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search queries or upload images and video files.
          </p>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="mt-5 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition"
          >
            Upload Media Asset
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => {
            const isItemImage = item.mimeType.startsWith("image/");
            return (
              <div
                key={item.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col"
              >
                {/* Media Preview Box */}
                <div className="aspect-video bg-slate-900 relative overflow-hidden flex items-center justify-center shrink-0 border-b border-slate-100 dark:border-slate-850">
                  {isItemImage ? (
                    <img
                      src={item.url}
                      alt={item.originalName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full relative">
                      <video src={item.url} className="w-full h-full object-cover" muted />
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        <div className="w-10 h-10 bg-white/15 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center">
                          <VideoIcon className="text-white fill-white" size={18} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions Overlay */}
                  <div className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPreviewItem(item)}
                      title="Inspect detail preview"
                      className="p-2 bg-white/95 text-slate-800 hover:bg-white rounded-xl shadow transition"
                    >
                      <Maximize2 size={16} />
                    </button>
                    <button
                      onClick={() => handleCopyUrl(item.url, item.id)}
                      title="Copy file URL"
                      className="p-2 bg-white/95 text-slate-800 hover:bg-white rounded-xl shadow transition"
                    >
                      {copiedId === item.id ? <Check className="text-green-600" size={16} /> : <Copy size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      title="Delete asset"
                      className="p-2 bg-red-600/90 text-white hover:bg-red-600 rounded-xl shadow transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* Top Type Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white rounded-md tracking-wider uppercase">
                    {item.extension}
                  </span>

                  {/* Bottom resolution or duration details */}
                  {(item.width || item.duration) && (
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 bg-black/60 backdrop-blur-sm text-[10px] font-semibold text-slate-200 rounded-md">
                      {isItemImage
                        ? `${item.width}x${item.height}`
                        : `${item.duration}s`}
                    </span>
                  )}
                </div>

                {/* Details Footer */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-0.5">
                    <h4
                      title={item.originalName}
                      className="text-sm font-bold text-slate-950 dark:text-white truncate"
                    >
                      {item.originalName}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Uploaded on {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {formatBytes(item.sizeBytes)}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full uppercase">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 px-4 py-3 rounded-2xl shadow-sm mt-8">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Showing <span className="font-semibold text-slate-900 dark:text-white">{(page - 1) * limit + 1}</span> to{" "}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {Math.min(page * limit, total)}
                </span>{" "}
                of <span className="font-semibold text-slate-900 dark:text-white">{total}</span> assets
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setPage(index + 1)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                    page === index + 1
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🚀 Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4 transition-all">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Upload Media Asset</h2>
              <button
                onClick={() => {
                  if (!uploadLoading) setIsUploadOpen(false);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              {/* Drag/Drop Box */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                  isDragOver
                    ? "border-indigo-600 bg-indigo-50/45 dark:bg-indigo-950/20"
                    : "border-slate-350 dark:border-slate-800 hover:border-indigo-500"
                }`}
              >
                <UploadCloud className="text-slate-400 mb-3" size={36} />
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Drag and drop files here
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Supported: JPG, PNG, WEBP, MP4, MOV, WEBM
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-2 block">or</span>
                <label className="mt-3 px-3.5 py-1.5 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Browse Files
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/*,video/*"
                  />
                </label>
              </div>

              {/* Selected File Details */}
              {uploadFile && (
                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-850">
                  <div className="flex items-center gap-3 truncate">
                    <FileText className="text-indigo-600 shrink-0" size={20} />
                    <div className="truncate">
                      <p className="text-xs font-bold text-slate-950 dark:text-white truncate">
                        {uploadFile.name}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {formatBytes(uploadFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setUploadFile(null)}
                    disabled={uploadLoading}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Error Warning */}
              {uploadError && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3.5 rounded-xl flex items-start gap-2.5">
                  <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-xs font-semibold text-red-800 dark:text-red-300">
                    {uploadError}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                disabled={uploadLoading}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUploadSubmit}
                disabled={!uploadFile || uploadLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-850 text-white rounded-xl text-xs font-semibold shadow transition"
              >
                {uploadLoading && <Loader2 className="animate-spin" size={14} />}
                {uploadLoading ? "Uploading..." : "Confirm Upload"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔍 Lightbox / Detail Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200">
            {/* Left Preview Box */}
            <div className="flex-1 bg-black flex items-center justify-center p-6 min-h-[300px] md:min-h-[450px]">
              {previewItem.mimeType.startsWith("image/") ? (
                <img
                  src={previewItem.url}
                  alt={previewItem.originalName}
                  className="max-h-[400px] object-contain rounded-lg"
                />
              ) : (
                <video
                  src={previewItem.url}
                  controls
                  autoPlay
                  className="max-h-[400px] w-full object-contain rounded-lg"
                />
              )}
            </div>

            {/* Right Meta Sidebar */}
            <div className="w-full md:w-80 bg-slate-950 p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-850">
              <div className="space-y-5">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-white break-words max-w-[200px]">
                    {previewItem.originalName}
                  </h3>
                  <button
                    onClick={() => setPreviewItem(null)}
                    className="p-1 text-slate-400 hover:text-white rounded-lg"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-850">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                      MIME Type
                    </span>
                    <p className="text-xs text-slate-300 font-semibold">{previewItem.mimeType}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                      File Size
                    </span>
                    <p className="text-xs text-slate-300 font-semibold">
                      {formatBytes(previewItem.sizeBytes)}
                    </p>
                  </div>
                  {previewItem.width && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                        Dimensions
                      </span>
                      <p className="text-xs text-slate-300 font-semibold">
                        {previewItem.width} x {previewItem.height} px
                      </p>
                    </div>
                  )}
                  {previewItem.duration && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                        Duration
                      </span>
                      <p className="text-xs text-slate-300 font-semibold">
                        {previewItem.duration} seconds
                      </p>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                      Uploaded Date
                    </span>
                    <p className="text-xs text-slate-300 font-semibold">
                      {new Date(previewItem.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-850 space-y-2.5">
                <button
                  onClick={() => handleCopyUrl(previewItem.url, previewItem.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow transition"
                >
                  {copiedId === previewItem.id ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === previewItem.id ? "URL Copied" : "Copy Shared URL"}
                </button>
                <button
                  onClick={() => handleDelete(previewItem.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-650/80 hover:bg-red-600 text-white rounded-xl text-xs font-semibold shadow transition"
                >
                  <Trash2 size={14} />
                  Delete File Asset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
