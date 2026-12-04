"use client";

import { useEffect, useRef, useState } from "react";
import {
  Upload,
  ImageIcon,
  X,
  Loader2,
  FileText,
  Film,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { uploadToR2 } from "@/lib/upload";
import { isPdfUrl, isVideoUrl } from "@/lib/media";

interface R2UploadWidgetProps {
  onUpload: (url: string, file?: File) => void;
  currentUrl?: string;
  label?: string;
  multiple?: boolean;
  fit?: "cover" | "contain";
  height?: string;
  accept?: string;
  hint?: string;
}

type TaskStatus = "queued" | "uploading" | "success" | "error";

interface UploadTask {
  id: string;
  file: File;
  previewUrl?: string;
  status: TaskStatus;
  progress: number;
  error?: string;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept: string): boolean {
  const type = (file.type || "").toLowerCase();
  const name = file.name.toLowerCase();
  return accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith(".")) return name.endsWith(rule);
      if (rule === "application/pdf" && name.endsWith(".pdf")) return true;
      if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function FileThumb({ file, previewUrl }: { file: File; previewUrl?: string }) {
  if (previewUrl && file.type.startsWith("image/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={previewUrl} alt="" className="h-full w-full object-cover" />;
  }
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    return <FileText size={20} className="text-red-500" />;
  }
  if (file.type.startsWith("video/")) {
    return <Film size={20} className="text-muted-text" />;
  }
  return <ImageIcon size={20} className="text-muted-text" />;
}

export function R2UploadWidget({
  onUpload,
  currentUrl,
  label = "Upload Media",
  multiple = false,
  fit = "cover",
  height = "h-48",
  accept = "image/*,video/*",
  hint,
}: R2UploadWidgetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(currentUrl || "");
  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const tasksRef = useRef<UploadTask[]>([]);

  useEffect(() => {
    // Sync preview when parent switches records in admin forms.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(currentUrl || "");
  }, [currentUrl]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    return () => {
      tasksRef.current.forEach((task) => {
        if (task.previewUrl) URL.revokeObjectURL(task.previewUrl);
      });
    };
  }, []);

  function updateTask(id: string, patch: Partial<UploadTask>) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
    );
  }

  async function processTask(task: UploadTask) {
    updateTask(task.id, { status: "uploading", progress: 0, error: undefined });
    try {
      const url = await uploadToR2(task.file, (progress) =>
        updateTask(task.id, { progress })
      );
      updateTask(task.id, { status: "success", progress: 100 });
      if (!multiple) setPreview(url);
      onUpload(url, task.file);
    } catch (error) {
      updateTask(task.id, {
        status: "error",
        error: error instanceof Error ? error.message : "Upload failed",
      });
    }
  }

  function addFiles(fileList: FileList | File[]) {
    const incoming = multiple ? Array.from(fileList) : Array.from(fileList).slice(0, 1);
    if (incoming.length === 0) return;

    const newTasks: UploadTask[] = incoming.map((file) => {
      let error: string | undefined;
      if (!matchesAccept(file, accept)) error = "Unsupported file type";
      else if (file.size > MAX_FILE_SIZE) error = "Larger than 50 MB";

      return {
        id: makeId(),
        file,
        previewUrl: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined,
        status: error ? "error" : "queued",
        progress: 0,
        error,
      };
    });

    setTasks((prev) => [...prev, ...newTasks]);
    newTasks.forEach((task) => {
      if (task.status === "queued") void processTask(task);
    });
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (event.target.files?.length) addFiles(event.target.files);
    event.target.value = "";
  }

  function dismissTask(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (task?.previewUrl) URL.revokeObjectURL(task.previewUrl);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function retryTask(task: UploadTask) {
    updateTask(task.id, { status: "queued", progress: 0, error: undefined });
    void processTask({ ...task, status: "queued", progress: 0, error: undefined });
  }

  function clearCompleted() {
    tasks.forEach((task) => {
      if (task.status === "success" && task.previewUrl) {
        URL.revokeObjectURL(task.previewUrl);
      }
    });
    setTasks((prev) => prev.filter((task) => task.status !== "success"));
  }

  const uploadingCount = tasks.filter(
    (task) => task.status === "uploading" || task.status === "queued"
  ).length;
  const successCount = tasks.filter((task) => task.status === "success").length;
  const errorCount = tasks.filter((task) => task.status === "error").length;
  const activeTask = tasks[tasks.length - 1];

  const dropzoneClass = `flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed transition-all ${
    isDragging
      ? "border-accent-blue bg-accent-blue/10"
      : "border-primary-text/10 bg-primary-bg hover:border-accent-blue/50 hover:bg-accent-blue/5"
  }`;

  const dropHandlers = {
    onDragOver: (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: () => setIsDragging(false),
    onDrop: (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);
      if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
    },
  };

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-primary-text">{label}</label>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        multiple={multiple}
        accept={accept}
        className="hidden"
      />

      {multiple ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          {...dropHandlers}
          className={`${dropzoneClass} h-24`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-blue/10">
            <Upload size={16} className="text-accent-blue" />
          </span>
          <span className="text-xs font-medium text-muted-text">
            Drag files here or click to browse
          </span>
          <span className="text-[10px] text-muted-text/70">
            {hint || "Images, videos or PDFs · up to 50 MB each"}
          </span>
        </button>
      ) : preview ? (
        <div
          className={`relative group rounded-lg overflow-hidden border border-primary-text/10 bg-primary-bg ${height}`}
        >
          {isPdfUrl(preview) ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary-bg text-primary-text/70">
              <FileText size={28} className="text-red-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                PDF Document
              </span>
            </div>
          ) : isVideoUrl(preview) ? (
            <video
              src={preview}
              autoPlay
              muted
              loop
              playsInline
              className={`w-full h-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={preview}
              alt="Uploaded media preview"
              className={`w-full h-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
            />
          )}

          {activeTask &&
            (activeTask.status === "uploading" || activeTask.status === "queued") && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/60 px-4">
                <Loader2 size={20} className="animate-spin text-white" />
                <span className="text-xs font-medium text-white">
                  {activeTask.status === "queued"
                    ? "Waiting to upload…"
                    : `Uploading… ${activeTask.progress}%`}
                </span>
                <div className="h-1.5 w-2/3 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-accent-blue transition-[width] duration-200"
                    style={{ width: `${activeTask.progress}%` }}
                  />
                </div>
              </div>
            )}

          {activeTask?.status === "error" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/70 px-4 text-center">
              <AlertCircle size={20} className="text-red-400" />
              <span className="text-xs text-white">{activeTask.error}</span>
              <button
                type="button"
                onClick={() => retryTask(activeTask)}
                className="inline-flex items-center gap-1.5 rounded-md bg-accent-blue px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-blue/90"
              >
                <RotateCcw size={13} /> Retry
              </button>
            </div>
          )}

          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-accent-blue text-white text-sm font-medium rounded-lg hover:bg-accent-blue/90 transition-colors flex items-center gap-2"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => {
                setPreview("");
                onUpload("");
              }}
              className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          {...dropHandlers}
          className={`${dropzoneClass} ${height}`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-blue/10">
            <ImageIcon size={20} className="text-muted-text" />
          </span>
          <span className="text-sm font-medium text-muted-text">
            Drag a file here or click to upload
          </span>
          <span className="text-[10px] text-muted-text/70">
            {hint || "Images, videos or PDFs · up to 50 MB"}
          </span>
        </button>
      )}

      {tasks.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted-text">
              {uploadingCount > 0 && `${uploadingCount} uploading · `}
              {successCount > 0 && `${successCount} uploaded · `}
              {errorCount > 0 && `${errorCount} failed`}
            </p>
            {successCount > 0 && (
              <button
                type="button"
                onClick={clearCompleted}
                className="text-[11px] font-medium text-accent-blue hover:underline"
              >
                Clear completed
              </button>
            )}
          </div>

          <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded-lg border border-primary-text/10 bg-primary-bg p-2"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-text/5">
                  <FileThumb file={task.file} previewUrl={task.previewUrl} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-primary-text">
                      {task.file.name}
                    </p>
                    <span className="shrink-0 text-[10px] text-muted-text">
                      {formatBytes(task.file.size)}
                    </span>
                  </div>

                  {task.status === "uploading" || task.status === "queued" ? (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-primary-text/10">
                        <div
                          className="h-full rounded-full bg-accent-blue transition-[width] duration-200"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right text-[10px] text-muted-text">
                        {task.status === "queued" ? "Waiting" : `${task.progress}%`}
                      </span>
                    </div>
                  ) : (
                    <p
                      className={`mt-0.5 flex items-center gap-1 text-[10px] ${
                        task.status === "error" ? "text-red-500" : "text-green-600"
                      }`}
                    >
                      {task.status === "error" ? (
                        <>
                          <AlertCircle size={11} /> {task.error}
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={11} /> Uploaded
                        </>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {task.status === "error" && (
                    <button
                      type="button"
                      onClick={() => retryTask(task)}
                      title="Retry upload"
                      className="rounded-md p-1.5 text-muted-text transition-colors hover:bg-accent-blue/10 hover:text-accent-blue"
                    >
                      <RotateCcw size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dismissTask(task.id)}
                    title="Dismiss from upload list"
                    className="rounded-md p-1.5 text-muted-text transition-colors hover:bg-red-500/10 hover:text-red-500"
                  >
                    <X size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
