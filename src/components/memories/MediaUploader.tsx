"use client";

import { useCallback, useEffect, useState } from "react";
import { Film, ImageIcon, Ticket, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  deleteMediaFile,
  getSignedUrl,
  uploadMediaFile,
} from "@/lib/storage-client";
import type { MediaUpload } from "@/types/memory";

type FileUploadState = {
  file: File;
  progress: number;
  status: "uploading" | "done" | "error";
  error?: string;
};

export function MediaUploader({
  memoryId,
  concertId,
  initialMedia,
}: {
  memoryId: string;
  concertId: string;
  initialMedia: MediaUpload[];
}) {
  const [media, setMedia] = useState(initialMedia);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [queue, setQueue] = useState<FileUploadState[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const refreshUrls = useCallback(async (items: MediaUpload[]) => {
    const next: Record<string, string> = {};
    for (const m of items) {
      const url = await getSignedUrl(m.storage_path);
      if (url) next[m.id] = url;
    }
    setUrls(next);
  }, []);

  useEffect(() => {
    refreshUrls(media);
  }, [media, refreshUrls]);

  async function processFiles(files: FileList | File[]) {
    const list = Array.from(files);
    for (const file of list) {
      const entry: FileUploadState = {
        file,
        progress: 0,
        status: "uploading",
      };
      setQueue((q) => [...q, entry]);

      const { error } = await uploadMediaFile(
        file,
        memoryId,
        concertId,
        (pct) => {
          setQueue((q) =>
            q.map((x) =>
              x.file === file ? { ...x, progress: pct } : x,
            ),
          );
        },
      );

      if (error) {
        setQueue((q) =>
          q.map((x) =>
            x.file === file
              ? { ...x, status: "error", error, progress: 0 }
              : x,
          ),
        );
        toast.error(error);
        continue;
      }

      setQueue((q) => q.filter((x) => x.file !== file));
    }

    const supabase = (await import("@/lib/supabase/client")).createClient();
    const { data } = await supabase
      .from("media_uploads")
      .select("*")
      .eq("memory_id", memoryId)
      .order("created_at", { ascending: true });
    if (data) setMedia(data as MediaUpload[]);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) void processFiles(e.dataTransfer.files);
  }

  async function handleDelete(item: MediaUpload) {
    const { error } = await deleteMediaFile(item.id, item.storage_path);
    if (error) {
      toast.error(error);
      return;
    }
    setMedia((m) => m.filter((x) => x.id !== item.id));
    toast.success("File removed");
  }

  return (
    <section className="app-card card glass-panel">
      <div className="card-body gap-4">
        <h2 className="text-section-title">Photos, videos, and tickets</h2>
        <p className="text-muted">
          Drag files here or click to browse. Only you can see these uploads.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors ${
            dragOver ? "border-primary bg-primary/10" : "border-base-300"
          }`}
        >
          <Upload className="mb-2 h-8 w-8 text-primary opacity-70" aria-hidden />
          <p className="text-center text-sm font-medium">Drop files here</p>
          <label className="btn btn-outline btn-sm mt-3">
            Choose files
            <input
              type="file"
              className="hidden"
              multiple
              accept="image/*,video/*,application/pdf"
              onChange={(e) => {
                if (e.target.files?.length) void processFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {queue.map((item, i) => (
          <div key={`${item.file.name}-${i}`} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="truncate">{item.file.name}</span>
              <span className="text-muted">{item.progress}%</span>
            </div>
            <progress
              className="progress progress-primary w-full"
              value={item.progress}
              max={100}
            />
            {item.status === "error" && (
              <p className="text-error text-xs">{item.error}</p>
            )}
          </div>
        ))}

        {media.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {media.map((m) => (
              <div
                key={m.id}
                className="group relative overflow-hidden rounded-lg bg-base-200"
              >
                {m.media_type === "video" ? (
                  <div className="flex aspect-square items-center justify-center">
                    <Film className="h-10 w-10 text-base-content/50" />
                    {urls[m.id] && (
                      <video
                        src={urls[m.id]}
                        className="absolute inset-0 h-full w-full object-cover"
                        controls
                      />
                    )}
                  </div>
                ) : urls[m.id] ? (
                  <img
                    src={urls[m.id]}
                    alt={m.file_name}
                    className="aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center">
                    <span className="loading loading-spinner" />
                  </div>
                )}
                <div className="absolute left-2 top-2">
                  <TypeBadge type={m.media_type} />
                </div>
                <button
                  type="button"
                  className="btn btn-error btn-circle btn-xs absolute right-2 top-2 opacity-90"
                  onClick={() => handleDelete(m)}
                  aria-label="Delete file"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TypeBadge({ type }: { type: string }) {
  const Icon =
    type === "video" ? Film : type === "ticket" ? Ticket : ImageIcon;
  return (
    <span className="badge badge-sm gap-1 bg-base-100/90">
      <Icon className="h-3 w-3" aria-hidden />
      {type}
    </span>
  );
}
