"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ZodIssue } from "zod";

import {
  createProjectSchema,
  updateProjectSchema,
} from "@/lib/projects/projectAdmin";
import type { ProjectDTO } from "@/types/project";

import {
  createProjectFormDraft,
  normalizeManualSlug,
  syncSlugWithTitle,
  type ProjectFormDraft,
  type ProjectFormErrors,
} from "./projectUi";

type ProjectFormProps = {
  mode: "create" | "edit";
  initialProject?: ProjectDTO;
};

const getErrorMessage = (issues: ZodIssue[]): ProjectFormErrors => {
  const nextErrors: ProjectFormErrors = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (typeof field === "string" && !nextErrors[field as keyof ProjectFormDraft]) {
      nextErrors[field as keyof ProjectFormDraft] = issue.message;
    }
  }

  return nextErrors;
};

export default function ProjectForm({ mode, initialProject }: ProjectFormProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => createProjectFormDraft(initialProject));
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [isSlugDirty, setIsSlugDirty] = useState(Boolean(initialProject?.slug));
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setDraft(createProjectFormDraft(initialProject));
    setIsSlugDirty(Boolean(initialProject?.slug));
    setErrors({});
  }, [initialProject]);

  const heading = useMemo(
    () =>
      mode === "create"
        ? "새 프로젝트 만들기"
        : `${initialProject?.title ?? "프로젝트"} 수정`,
    [initialProject?.title, mode],
  );

  const submitLabel = mode === "create" ? "프로젝트 생성" : "변경 사항 저장";

  const updateField = <K extends keyof ProjectFormDraft>(field: K, value: ProjectFormDraft[K]) => {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleTitleChange = (nextTitle: string) => {
    const nextSlugState = syncSlugWithTitle({
      nextTitle,
      currentSlug: draft.slug,
      isSlugDirty,
    });

    setDraft((current) => ({
      ...current,
      title: nextTitle,
      slug: nextSlugState.slug,
    }));
    setIsSlugDirty(nextSlugState.isSlugDirty);
  };

  const handleSlugChange = (nextSlug: string) => {
    updateField("slug", normalizeManualSlug(nextSlug));
    setIsSlugDirty(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const schemaResult =
      mode === "create"
        ? createProjectSchema.safeParse({
            title: draft.title,
            slug: draft.slug,
            description: draft.description,
            year: draft.year,
            color: draft.color,
          })
        : updateProjectSchema.safeParse({
            title: draft.title,
            slug: draft.slug,
            description: draft.description,
            year: draft.year,
            color: draft.color,
            thumbnailUrl: draft.thumbnailUrl,
            isPublished: draft.isPublished,
          });

    if (!schemaResult.success) {
      setErrors(getErrorMessage(schemaResult.error.issues));
      return;
    }

    setErrors({});

    const requestUrl = mode === "create" ? "/api/projects" : `/api/projects/${initialProject?.id}`;
    const requestMethod = mode === "create" ? "POST" : "PATCH";

    startTransition(async () => {
      const response = await fetch(requestUrl, {
        method: requestMethod,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(schemaResult.data),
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

      router.push("/projects");
      router.refresh();
    });
  };

  return (
    <section className="mx-auto w-full max-w-5xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-950/5 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
            Admin Project Studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
            {heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
            프로젝트 기본 정보와 공개 상태를 정리하고, 저장 후 목록 화면에서 순서와 공개 여부를 관리할 수 있습니다.
          </p>
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
        >
          목록으로 돌아가기
        </Link>
      </div>

      <form className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]" onSubmit={handleSubmit}>
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm font-medium text-zinc-800">
            제목
            <input
              className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
              name="title"
              value={draft.title}
              onChange={(event) => handleTitleChange(event.target.value)}
              placeholder="예: Blue Room"
            />
            {errors.title ? <span className="text-sm text-rose-600">{errors.title}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-medium text-zinc-800">
            슬러그
            <input
              className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
              name="slug"
              value={draft.slug}
              onChange={(event) => handleSlugChange(event.target.value)}
              placeholder="blue-room"
            />
            <span className="text-xs text-zinc-500">
              제목 입력 중에는 자동 생성되고, 직접 수정하면 그 값을 유지합니다.
            </span>
            {errors.slug ? <span className="text-sm text-rose-600">{errors.slug}</span> : null}
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-zinc-800">
              제작 연도
              <input
                className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                inputMode="numeric"
                name="year"
                value={draft.year}
                onChange={(event) => updateField("year", event.target.value)}
                placeholder="2026"
              />
              {errors.year ? <span className="text-sm text-rose-600">{errors.year}</span> : null}
            </label>

            <label className="grid gap-2 text-sm font-medium text-zinc-800">
              포인트 컬러
              <div className="flex items-center gap-3 rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3">
                <input
                  className="h-10 w-12 rounded-xl border border-zinc-200 bg-transparent p-1"
                  name="colorPicker"
                  type="color"
                  value={draft.color}
                  onChange={(event) => updateField("color", event.target.value)}
                />
                <input
                  className="min-w-0 flex-1 bg-transparent text-sm text-zinc-950 outline-none"
                  name="color"
                  value={draft.color}
                  onChange={(event) => updateField("color", event.target.value)}
                  placeholder="#111827"
                />
              </div>
              {errors.color ? <span className="text-sm text-rose-600">{errors.color}</span> : null}
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium text-zinc-800">
            설명
            <textarea
              className="min-h-40 rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
              name="description"
              value={draft.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="프로젝트 설명을 입력하세요."
            />
            {errors.description ? (
              <span className="text-sm text-rose-600">{errors.description}</span>
            ) : null}
          </label>

          {mode === "edit" ? (
            <>
              <label className="grid gap-2 text-sm font-medium text-zinc-800">
                썸네일 URL
                <input
                  className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                  name="thumbnailUrl"
                  value={draft.thumbnailUrl}
                  onChange={(event) => updateField("thumbnailUrl", event.target.value)}
                  placeholder="https://example.com/thumbnail.jpg"
                />
                {errors.thumbnailUrl ? (
                  <span className="text-sm text-rose-600">{errors.thumbnailUrl}</span>
                ) : null}
              </label>

              <label className="flex items-center justify-between rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-4 py-4 text-sm font-medium text-zinc-800">
                <div>
                  <span className="block text-sm font-semibold text-zinc-950">공개 상태</span>
                  <span className="mt-1 block text-xs text-zinc-500">
                    공개하면 프로젝트가 갤러리 목록에 노출됩니다.
                  </span>
                </div>
                <button
                  className={`inline-flex h-8 w-14 items-center rounded-full p-1 transition ${draft.isPublished ? "bg-zinc-950" : "bg-zinc-300"}`}
                  type="button"
                  onClick={() => updateField("isPublished", !draft.isPublished)}
                >
                  <span
                    className={`h-6 w-6 rounded-full bg-white transition ${draft.isPublished ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </label>
            </>
          ) : null}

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
              <div
                className="h-28 rounded-[1.25rem] border border-white/10"
                style={{ backgroundColor: draft.color || "#111827" }}
              />
              <p className="mt-4 text-lg font-semibold text-white">
                {draft.title || "Untitled project"}
              </p>
              <p className="mt-1 text-sm text-zinc-300">/{draft.slug || "project-slug"}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                {draft.description || "설명이 아직 없습니다."}
              </p>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4 text-sm text-zinc-300">
            <p className="font-medium text-white">저장 흐름</p>
            <ol className="mt-3 grid gap-2 text-sm leading-6">
              <li>1. 입력값을 클라이언트와 서버에서 모두 검증</li>
              <li>2. 성공 시 프로젝트 목록 화면으로 이동</li>
              <li>3. 목록에서 공개 상태와 순서를 관리</li>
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
