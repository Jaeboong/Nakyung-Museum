"use client";

import { useRef, useState } from "react";

type UploadResult = {
  imageUrl: string;
  thumbnailUrl: string;
};

type ArtworkUploaderProps = {
  projectSlug: string;
  onUploadCompleteAction: (result: UploadResult) => void;
};

export default function ArtworkUploader({
  projectSlug,
  onUploadCompleteAction,
}: ArtworkUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectSlug", projectSlug);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        error?: string;
        imageUrl?: string;
        thumbnailUrl?: string;
      };

      if (!response.ok) {
        setErrorMessage(data.error ?? "이미지 업로드에 실패했습니다.");
        return;
      }

      if (!data.imageUrl) {
        setErrorMessage("업로드 결과를 확인할 수 없습니다.");
        return;
      }

      onUploadCompleteAction({
        imageUrl: data.imageUrl,
        thumbnailUrl: data.thumbnailUrl ?? data.imageUrl,
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    await uploadFile(file);
  };

  const handleDrop = async (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (!file) {
      return;
    }

    await uploadFile(file);
  };

  const borderTone = errorMessage
    ? "border-rose-300 bg-rose-50"
    : isDragging
      ? "border-zinc-950 bg-white"
      : "border-zinc-300 bg-zinc-50";

  return (
    <div className="grid gap-3">
      <input
        ref={inputRef}
        accept="image/*"
        className="hidden"
        type="file"
        onChange={(event) => void handleFileChange(event)}
      />

      <button
        className={`rounded-[1.75rem] border border-dashed p-6 text-center transition ${borderTone} ${isUploading ? "cursor-progress" : "cursor-pointer"}`}
        disabled={isUploading}
        type="button"
        onClick={() => {
          inputRef.current?.click();
        }}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDrop={(event) => void handleDrop(event)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <div className="mx-auto flex max-w-md flex-col items-center gap-3">
          {isUploading ? (
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-950" />
          ) : (
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-lg text-zinc-950 shadow-sm shadow-zinc-950/5">
              +
            </span>
          )}
          <div className="grid gap-1">
            <p className="text-sm font-semibold text-zinc-950">
              {isUploading ? "이미지를 업로드하는 중입니다..." : "이미지를 드래그하거나 클릭해서 업로드하세요"}
            </p>
            <p className="text-sm leading-6 text-zinc-500">
              JPG, PNG, WEBP 등 이미지 파일을 업로드할 수 있습니다.
            </p>
          </div>
        </div>
      </button>

      {errorMessage ? <p className="text-sm text-rose-600">{errorMessage}</p> : null}
    </div>
  );
}
