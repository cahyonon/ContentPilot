import React, { useEffect, useState } from "react";

interface GalleryItem {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
}

interface MediaSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (mediaUrl: string, mediaCount: number) => void;
  selectedUrl?: string;
}

export const MediaSelectorModal: React.FC<MediaSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedUrl,
}) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeUrl, setActiveUrl] = useState(selectedUrl || "");

  useEffect(() => {
    if (isOpen) {
      fetchGallery();
    }
  }, [isOpen]);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("/api/gallery", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const body = await res.json();
        setItems(body.data || []);
      }
    } catch (err) {
      console.error("Failed to load gallery items", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleConfirm = () => {
    onSelect(activeUrl, activeUrl ? 1 : 0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl max-w-2xl w-full flex flex-col max-h-[85vh] overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg text-slate-850 dark:text-white">Select Media from Vault</h3>
            <p className="text-xs text-slate-500">Pick an uploaded asset from your workspace gallery.</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-semibold"
          >
            ✕
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-900/50">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-3 text-xs text-slate-500">Loading gallery vault...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-slate-500">Your gallery vault is empty.</p>
              <a
                href="/gallery"
                className="mt-3 inline-block px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700"
              >
                Go to Gallery
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {items.map((item) => {
                const url = `/api/gallery/file/${item.id}`; // Wait, standard preview URL
                const isSelected = activeUrl === url || activeUrl.endsWith(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveUrl(url)}
                    className={`relative aspect-square border rounded-xl overflow-hidden text-left focus:outline-none transition group ${
                      isSelected
                        ? "border-indigo-600 ring-2 ring-indigo-600/35"
                        : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={`/api/gallery/file/${item.id}`}
                      alt={item.originalName}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-slate-900/60 p-2 text-[10px] text-white truncate">
                      {item.originalName}
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex justify-end space-x-3 bg-white dark:bg-slate-800">
          <button
            onClick={() => setActiveUrl("")}
            className="px-4 py-2 text-xs border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-white"
          >
            Clear Selection
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow"
          >
            Apply Selected Media
          </button>
        </div>
      </div>
    </div>
  );
};
