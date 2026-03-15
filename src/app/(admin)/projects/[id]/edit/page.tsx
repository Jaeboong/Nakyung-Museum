"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import ProjectForm from "@/components/admin/ProjectForm";
import type { ProjectDTO } from "@/types/project";

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<ProjectDTO | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");

  useEffect(() => {
    let isActive = true;

    const loadProject = async () => {
      setStatus("loading");

      const response = await fetch(`/api/projects/${params.id}`, {
        cache: "no-store",
      });

      if (!isActive) {
        return;
      }

      if (response.status === 404) {
        setStatus("missing");
        return;
      }

      if (!response.ok) {
        setStatus("error");
        return;
      }

      const data = (await response.json()) as ProjectDTO;
      setProject(data);
      setStatus("ready");
    };

    void loadProject();

    return () => {
      isActive = false;
    };
  }, [params.id]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 text-center text-sm text-zinc-500 sm:px-6 lg:px-10">
        프로젝트 정보를 불러오는 중입니다.
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-zinc-200 bg-white p-8 text-center shadow-sm shadow-zinc-950/5">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
            Project Missing
          </p>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-950">
            요청한 프로젝트를 찾을 수 없습니다.
          </h1>
          <Link
            href="/projects"
            className="mt-6 inline-flex rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
          >
            프로젝트 목록으로 이동
          </Link>
        </div>
      </div>
    );
  }

  if (status === "error" || !project) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 text-center text-sm text-rose-600 sm:px-6 lg:px-10">
        프로젝트 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <ProjectForm initialProject={project} mode="edit" />
    </div>
  );
}
