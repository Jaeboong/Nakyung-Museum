"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import type { ArtworkDTO } from "@/types/artwork";

import ArtworkUploader from "./ArtworkUploader";
import {
  createArtworkFormDraft,
  type ArtworkFormDraft,
  type ArtworkFormErrors,
} from "./artworkUi";

type ArtworkFormProps = {
  mode: "create" | "edit";
  projectId: string;
  projectSlug: string;
  initialArtwork?: ArtworkDTO;
};

type ArtworkSubmitErrors = ArtworkFormErrors & {
  imageUrl?: string;
};

const artworkFormSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요"),
  medium: z.string().trim(),
  dimensions: z.string().trim(),
  year: z
    .string()
    .trim()
    .refine((value) => value.length === 0 || /^\d{1,4}$/.test(value), {
      message: "연도는 숫자로 입력하세요",
    }),
  description: z.string().trim(),
});

type IssueLike = {
  path: PropertyKey[];
  message: string;
};

const getErrorMessage = (issues: IssueLike[]): ArtworkSubmitErrors => {
  const nextErrors: ArtworkSubmitErrors = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (typeof field === "string" && !nextErrors[field as keyof ArtworkSubmitErrors]) {
      nextErrors[field as keyof ArtworkSubmitErrors] = issue.message;
    }
  }

  return nextErrors;
};

const normalizeOptionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const normalizeOptionalNullableString = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const normalizeOptionalYear = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? Number(trimmed) : undefined;
};

export default function ArtworkForm({
  mode,
  projectId,
  projectSlug,
  initialArtwork,
}: ArtworkFormProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => createArtworkFormDraft(initialArtwork));
  const [imageUrl, setImageUrl] = useState(initialArtwork?.imageUrl ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(initialArtwork?.thumbnailUrl ?? "");
  const [errors, setErrors] = useState<ArtworkSubmitErrors>({});
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setDraft(createArtworkFormDraft(initialArtwork));
    setImageUrl(initialArtwork?.imageUrl ?? "");
    setThumbnailUrl(initialArtwork?.thumbnailUrl ?? "");
    setErrors({});
  }, [initialArtwork]);

  const heading = useMemo(
    () => (mode === "create" ? "새 작품 등록" : `${initialArtwork?.title ?? "작품"} 수정`),
    [initialArtwork?.title, mode],
  );

  const submitLabel = mode === "create" ? "작품 저장" : "변경 사항 저장";

  const updateField = <K extends keyof ArtworkFormDraft>(field: K, value: ArtworkFormDraft[K]) => {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleUploadComplete = (result: { imageUrl: string; thumbnailUrl: string }) => {
    setImageUrl(result.imageUrl);
    setThumbnailUrl(result.thumbnailUrl);
    setErrors((current) => ({
      ...current,
      form: undefined,
      imageUrl: undefined,
    }));
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const schemaResult = artworkFormSchema.safeParse(draft);

    if (!schemaResult.success) {
      setErrors(getErrorMessage(schemaResult.error.issues));
      return;
    }

    if (mode === "create" && imageUrl.length === 0) {
      setErrors({ imageUrl: "이미지를 먼저 업로드하세요" });
      return;
    }

    if (mode === "edit" && !initialArtwork) {
      setErrors({ form: "작품 정보를 찾을 수 없습니다." });
      return;
    }

    setErrors({});

    const parsedDraft = schemaResult.data;
    const year = normalizeOptionalYear(parsedDraft.year);
    const requestUrl = mode === "create" ? "/api/artworks" : `/api/artworks/${initialArtwork?.id}`;
    const requestMethod = mode === "create" ? "POST" : "PATCH";
    const requestBody =
      mode === "create"
        ? {
            projectId,
            title: parsedDraft.title,
            medium: normalizeOptionalString(parsedDraft.medium),
            dimensions: normalizeOptionalString(parsedDraft.dimensions),
            year,
            imageUrl,
            thumbnailUrl: normalizeOptionalString(thumbnailUrl),
            description: normalizeOptionalString(parsedDraft.description),
          }
        : {
            title: parsedDraft.title,
            medium: normalizeOptionalString(parsedDraft.medium),
            dimensions: normalizeOptionalString(parsedDraft.dimensions),
            year,
            imageUrl: imageUrl || undefined,
            thumbnailUrl: normalizeOptionalNullableString(thumbnailUrl),
            description: normalizeOptionalNullableString(parsedDraft.description),
          };

    startTransition(async () => {
      try {
        const response = await fetch(requestUrl, {
          method: requestMethod,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          let message = "저장 중 오류가 발생했습니다.";

          try {
            const data = (await response.json()) as { error?: string };
            message = data.error ?? message;
          } catch {
            message = "저장 중 오류가 발생했습니다.";
          }

          setErrors({ form: message });
          return;
        }

        router.push(`/artworks?projectId=${projectId}`);
        router.refresh();
      } catch (error) {
        setErrors({
          form: error instanceof Error ? error.message : "저장 중 오류가 발생했습니다.",
        });
      }
    });
  };

  const previewImageUrl = imageUrl || initialArtwork?.imageUrl || "";
  const hasPreviewImage = previewImageUrl.length > 0;

  return (
    <section className="mx-auto w-full max-w-5xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-950/5 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
            Admin Artwork Studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">{heading}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
            작품 메타데이터와 이미지를 정리하고 저장한 뒤, 작품 목록에서 순서와 노출 구성을 관리할 수 있습니다.
          </p>
        </div>
        <Link
          href={`/artworks?projectId=${projectId}`}
          className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
        >
          목록으로 돌아가기
        </Link>
      </div>

      <form className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]" onSubmit={handleSubmit}>
        <div className="grid gap-5">
          <div className="rounded-[1.75rem] border border-zinc-200 bg-zinc-50 p-5">
            <div className="grid gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
                  Artwork Image
                </p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
                  {mode === "create" ? "이미지를 먼저 업로드하세요" : "대표 이미지를 교체할 수 있습니다"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {mode === "create"
                    ? "업로드가 완료되면 자동으로 URL이 연결되고, 이어서 작품 정보를 입력할 수 있습니다."
                    : "현재 이미지를 확인한 뒤 새 파일을 업로드하면 저장 시 함께 반영됩니다."}
                </p>
              </div>

              {hasPreviewImage ? (
                <div className="relative overflow-hidden rounded-[1.5rem] border border-zinc-200 bg-white">
                  <Image
                    alt={draft.title || "작품 미리보기"}
                    src={previewImageUrl}
                    unoptimized
                    fill
                    className="object-cover"
                  />
                  <div className="h-72 w-full" />
                </div>
              ) : (
                <div className="flex h-56 items-center justify-center rounded-[1.5rem] border border-dashed border-zinc-300 bg-white text-sm text-zinc-500">
                  아직 업로드한 이미지가 없습니다.
                </div>
              )}

              <ArtworkUploader
                projectSlug={projectSlug}
                onUploadCompleteAction={handleUploadComplete}
              />

              {errors.imageUrl ? <p className="text-sm text-rose-600">{errors.imageUrl}</p> : null}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">제목</span>
              <input
                className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                name="title"
                placeholder="예: Moon Jar"
                value={draft.title}
                onChange={(event) => updateField("title", event.target.value)}
              />
              {errors.title ? <span className="text-sm text-rose-600">{errors.title}</span> : null}
            </label>

            <label className="grid gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">제작 연도</span>
              <input
                className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                inputMode="numeric"
                name="year"
                placeholder="2024"
                value={draft.year}
                onChange={(event) => updateField("year", event.target.value)}
              />
              {errors.year ? <span className="text-sm text-rose-600">{errors.year}</span> : null}
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">재료</span>
              <input
                className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                name="medium"
                placeholder="예: Oil on canvas"
                value={draft.medium}
                onChange={(event) => updateField("medium", event.target.value)}
              />
              {errors.medium ? <span className="text-sm text-rose-600">{errors.medium}</span> : null}
            </label>

            <label className="grid gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">크기</span>
              <input
                className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                name="dimensions"
                placeholder="예: 91 x 116 cm"
                value={draft.dimensions}
                onChange={(event) => updateField("dimensions", event.target.value)}
              />
              {errors.dimensions ? <span className="text-sm text-rose-600">{errors.dimensions}</span> : null}
            </label>
          </div>

          <label className="grid gap-2">
            <span className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">설명</span>
            <textarea
              className="min-h-40 rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
              name="description"
              placeholder="작품에 대한 짧은 설명을 입력하세요."
              value={draft.description}
              onChange={(event) => updateField("description", event.target.value)}
            />
            {errors.description ? <span className="text-sm text-rose-600">{errors.description}</span> : null}
          </label>

          {errors.form ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errors.form}
            </div>
          ) : null}
        </div>

        <aside className="grid gap-4 rounded-[1.75rem] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-lg shadow-zinc-950/10">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-400">Preview</p>
            <div className="mt-4 rounded-[1.5rem] bg-white/8 p-4">
              {hasPreviewImage ? (
                <div className="relative overflow-hidden rounded-[1.25rem] border border-white/10">
                  <Image
                    alt={draft.title || "작품 미리보기"}
                    src={previewImageUrl}
                    unoptimized
                    fill
                    className="object-cover"
                  />
                  <div className="h-40 w-full" />
                </div>
              ) : (
                <div className="flex h-40 items-center justify-center rounded-[1.25rem] border border-dashed border-white/20 text-sm text-zinc-400">
                  Image pending
                </div>
              )}
              <p className="mt-4 text-lg font-semibold text-white">{draft.title || "Untitled artwork"}</p>
              <p className="mt-1 text-sm text-zinc-300">{draft.medium || "재료 정보 없음"}</p>
              <p className="mt-1 text-sm text-zinc-400">
                {draft.dimensions || "크기 정보 없음"}
                {draft.year ? ` · ${draft.year}` : ""}
              </p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                {draft.description || "설명이 아직 없습니다."}
              </p>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4 text-sm text-zinc-300">
            <p className="font-medium text-white">저장 흐름</p>
            <ol className="mt-3 grid gap-2 text-sm leading-6">
              <li>1. 이미지 업로드와 입력값을 클라이언트에서 확인</li>
              <li>2. 저장 후 작품 목록 화면으로 이동</li>
              <li>3. 목록에서 순서와 상세 정보를 계속 관리</li>
            </ol>
          </div>

          <button
            className="inline-flex items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:bg-zinc-300"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "저장 중..." : submitLabel}
          </button>
        </aside>
      </form>
    </section>
  );
}
