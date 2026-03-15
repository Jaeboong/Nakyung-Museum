"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { reorderProjects } from "@/components/admin/projectUi";
import type { ProjectDTO } from "@/types/project";

type LoadingState = "loading" | "ready" | "error";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [status, setStatus] = useState<LoadingState>("loading");
  const [draggingProjectId, setDraggingProjectId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setStatus("loading");

    const response = await fetch("/api/projects", { cache: "no-store" });

    if (!response.ok) {
      setStatus("error");
      return;
    }

    const data = (await response.json()) as ProjectDTO[];
    setProjects(data);
    setStatus("ready");
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const publishedCount = useMemo(
    () => projects.filter((project) => project.isPublished).length,
    [projects],
  );

  const deleteProject = async (project: ProjectDTO) => {
    const confirmed = window.confirm(`'${project.title}' 프로젝트를 삭제할까요?`);

    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/projects/${project.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setMessage("프로젝트 삭제에 실패했습니다.");
      return;
    }

    setProjects((current) => current.filter((item) => item.id !== project.id));
    setMessage("프로젝트를 삭제했습니다.");
  };

  const togglePublish = async (project: ProjectDTO) => {
    const response = await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isPublished: !project.isPublished,
        title: project.title,
        slug: project.slug,
        description: project.description,
        year: project.year,
        color: project.color,
        thumbnailUrl: project.thumbnailUrl ?? "",
      }),
    });

    if (!response.ok) {
      setMessage("공개 상태를 변경하지 못했습니다.");
      return;
    }

    const updatedProject = (await response.json()) as ProjectDTO;
    setProjects((current) =>
      current.map((item) => (item.id === updatedProject.id ? updatedProject : item)),
    );
    setMessage("공개 상태를 업데이트했습니다.");
  };

  const commitReorder = async (nextProjects: ProjectDTO[]) => {
    const response = await fetch("/api/projects/reorder", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: nextProjects.map((project) => project.id) }),
    });

    if (!response.ok) {
      setMessage("순서를 저장하지 못했습니다. 목록을 다시 불러옵니다.");
      await loadProjects();
      return;
    }

    setProjects(nextProjects);
    setMessage("프로젝트 순서를 저장했습니다.");
  };

  const handleDrop = async (targetProjectId: string) => {
    if (!draggingProjectId) {
      return;
    }

    const nextProjects = reorderProjects(projects, draggingProjectId, targetProjectId);
    setDraggingProjectId(null);

    if (nextProjects === projects) {
      return;
    }

    setProjects(nextProjects);
    await commitReorder(nextProjects);
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-950/5 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
              Project Control Room
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
              프로젝트 관리
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
              프로젝트 정보를 수정하고, 공개 여부를 조절하고, 드래그로 전시 순서를 정렬합니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              대시보드
            </Link>
            <Link
              href="/projects/new"
              className="inline-flex items-center justify-center rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              새 프로젝트
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Total</p>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{projects.length}</p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Published</p>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{publishedCount}</p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Drafts</p>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">
              {projects.length - publishedCount}
            </p>
          </div>
        </div>

        {message ? (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
            {message}
          </div>
        ) : null}

        {status === "loading" ? (
          <div className="mt-8 rounded-[1.5rem] border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
            프로젝트 목록을 불러오는 중입니다.
          </div>
        ) : null}

        {status === "error" ? (
          <div className="mt-8 rounded-[1.5rem] border border-rose-200 bg-rose-50 px-6 py-12 text-center text-sm text-rose-700">
            프로젝트 목록을 불러오지 못했습니다.
          </div>
        ) : null}

        {status === "ready" && projects.length === 0 ? (
          <div className="mt-8 rounded-[1.5rem] border border-dashed border-zinc-300 px-6 py-12 text-center">
            <p className="text-sm text-zinc-500">아직 등록된 프로젝트가 없습니다.</p>
            <Link
              href="/projects/new"
              className="mt-4 inline-flex rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white"
            >
              첫 프로젝트 만들기
            </Link>
          </div>
        ) : null}

        <div className="mt-8 grid gap-4">
          {projects.map((project) => (
            <article
              key={project.id}
              className="grid gap-4 rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-950/5 lg:grid-cols-[2.4rem_minmax(0,1fr)_auto] lg:items-center"
              draggable
              onDragStart={() => setDraggingProjectId(project.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => void handleDrop(project.id)}
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-950 text-sm font-semibold text-white">
                {project.order + 1}
              </div>

              <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-semibold text-zinc-950">{project.title}</h2>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${project.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600"}`}
                    >
                      {project.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">/{project.slug}</p>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-600">
                    {project.description || "설명이 아직 없습니다."}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                    type="button"
                    onClick={() => void togglePublish(project)}
                  >
                    {project.isPublished ? "비공개로 전환" : "공개로 전환"}
                  </button>
                  <Link
                    href={`/projects/${project.id}/edit`}
                    className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                  >
                    수정
                  </Link>
                  <button
                    className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 hover:bg-rose-50"
                    type="button"
                    onClick={() => void deleteProject(project)}
                  >
                    삭제
                  </button>
                </div>
              </div>

              <div className="justify-self-start rounded-full bg-zinc-100 px-3 py-2 text-xs font-medium uppercase tracking-[0.24em] text-zinc-500 lg:justify-self-end">
                Drag
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
