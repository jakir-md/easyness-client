"use client";

import { ImagePlus, Link as LinkIcon, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

interface ImageUploaderProps {
  folder?: string;
  values: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  label?: string;
}

export default function ImageUploader({
  folder = "products",
  values,
  onChange,
  multiple = true,
  label = "Product Images",
}: ImageUploaderProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/upload/${folder}`, {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        toast.error(
          result.message ||
            "Upload failed. You can paste a direct image URL below.",
        );
        return;
      }

      const uploadedUrl = result.data?.publicUrl;
      if (uploadedUrl) {
        onChange(multiple ? [...values, uploadedUrl] : [uploadedUrl]);
        toast.success("Image uploaded successfully");
      }
    } catch {
      toast.error("Could not upload file. Try pasting a direct image URL.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      toast.error("Please enter a valid http(s) image URL");
      return;
    }
    onChange(multiple ? [...values, trimmed] : [trimmed]);
    setUrlInput("");
  };

  const handleRemove = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          {label}
        </label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5" />
          )}
          {uploading ? "Uploading..." : "Upload Image"}
        </Button>
      </div>

      {/* Direct URL Fallback */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <LinkIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder="Or paste an image URL (https://...)"
            className="pl-9"
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={handleAddUrl}
          className="w-full shrink-0 sm:w-auto"
        >
          Add URL
        </Button>
      </div>

      {values.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {values.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary"
            >
              <img
                src={url}
                alt={`Preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-card/90 text-destructive opacity-90 shadow-sm transition hover:bg-destructive hover:text-white cursor-pointer"
                aria-label="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              {idx === 0 && (
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-primary/90 px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                  Cover
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
