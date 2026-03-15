"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type { ProjectDTO } from "@/types/project";

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let isActive = true;

    const loadProjects = async () => {
      const response = await fetch("/api/projects", { cache: "no-store" });

      if (!isActive) {
        return;
      }

      if (!response.ok) {
        setStatus("error");
        return;
      }

      const data = (await response.json()) as ProjectDTO[];
      setProjects(data);
      setStatus("ready");
    };

    void loadProjects();

    return () => {
      isActive = false;
    };
  }, []);

  const publishedCount = useMemo(
    () => projects.filter((project) => project.isPublished).length,
    [projects],
  );

  const recentProjects = useMemo(() => projects.slice(0, 3), [projects]);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-950/5 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
              Museum Admin
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
              관리자 대시보드
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
              전시 프로젝트 현황을 확인하고, 새 프로젝트를 추가하거나 기존 프로젝트를 빠르게 편집합니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/profile"
              className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              프로필 관리
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              프로젝트 목록
            </Link>
            <Link
              href="/projects/new"
              className="inline-flex items-center justify-center rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              새 프로젝트
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Projects</p>
            <p className="mt-3 text-4xl font-semibold text-zinc-950">{projects.length}</p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Published</p>
            <p className="mt-3 text-4xl font-semibold text-zinc-950">{publishedCount}</p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Drafts</p>
            <p className="mt-3 text-4xl font-semibold text-zinc-950">
              {projects.length - publishedCount}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section className="rounded-[1.75rem] border border-zinc-200 bg-zinc-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-950">최근 프로젝트</p>
                <p className="mt-1 text-sm text-zinc-500">가장 최근 정렬 순서를 기준으로 빠르게 이동합니다.</p>
              </div>
              <Link href="/projects" className="text-sm font-medium text-zinc-700 hover:text-zinc-950">
                전체 보기
              </Link>
            </div>

            {status === "loading" ? (
              <div className="mt-6 text-sm text-zinc-500">프로젝트 현황을 불러오는 중입니다.</div>
            ) : null}

            {status === "error" ? (
              <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                프로젝트 현황을 불러오지 못했습니다.
              </div>
            ) : null}

            {status === "ready" ? (
              <div className="mt-6 grid gap-3">
                {recentProjects.length > 0 ? (
                  recentProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.id}/edit`}
                      className="rounded-[1.35rem] border border-white bg-white px-4 py-4 transition hover:-translate-y-0.5 hover:border-zinc-300"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-zinc-950">{project.title}</p>
                          <p className="mt-1 text-sm text-zinc-500">/{project.slug}</p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${project.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600"}`}
                        >
                          {project.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-[1.35rem] border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-500">
                    아직 프로젝트가 없습니다. 새 프로젝트를 만들어 시작하세요.
                  </div>
                )}
              </div>
            ) : null}
          </section>

          <section className="rounded-[1.75rem] border border-zinc-200 bg-zinc-950 p-5 text-white">
            <p className="text-sm font-semibold">오늘의 작업 순서</p>
            <ol className="mt-4 grid gap-3 text-sm leading-6 text-zinc-300">
              <li>1. 새 프로젝트를 생성하거나 기존 프로젝트를 수정합니다.</li>
              <li>2. 공개 상태를 조정하고 목록에서 노출 순서를 정렬합니다.</li>
              <li>3. 다음 단계에서 작품 업로드와 프로필 편집으로 이어갑니다.</li>
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
