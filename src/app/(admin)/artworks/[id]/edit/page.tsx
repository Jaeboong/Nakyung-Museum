"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import ArtworkForm from "@/components/admin/ArtworkForm";
import type { ArtworkDTO } from "@/types/artwork";
import type { ProjectDTO } from "@/types/project";

export default function EditArtworkPage() {
  const params = useParams<{ id: string }>();
  const [artwork, setArtwork] = useState<ArtworkDTO | null>(null);
  const [project, setProject] = useState<ProjectDTO | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");

  useEffect(() => {
    let isActive = true;

    const loadArtwork = async () => {
      setStatus("loading");

      try {
        const artworkResponse = await fetch(`/api/artworks/${params.id}`, {
          cache: "no-store",
        });

        if (!isActive) {
          return;
        }

        if (artworkResponse.status === 404) {
          setStatus("missing");
          return;
        }

        if (!artworkResponse.ok) {
          setStatus("error");
          return;
        }

        const artworkData = (await artworkResponse.json()) as ArtworkDTO;
        const projectResponse = await fetch(`/api/projects/${artworkData.projectId}`, {
          cache: "no-store",
        });

        if (!isActive) {
          return;
        }

        if (projectResponse.status === 404) {
          setStatus("missing");
          return;
        }

        if (!projectResponse.ok) {
          setStatus("error");
          return;
        }

        const projectData = (await projectResponse.json()) as ProjectDTO;
        setArtwork(artworkData);
        setProject(projectData);
        setStatus("ready");
      } catch {
        if (isActive) {
          setStatus("error");
        }
      }
    };

    void loadArtwork();

    return () => {
      isActive = false;
    };
  }, [params.id]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 text-center text-sm text-zinc-500 sm:px-6 lg:px-10">
        작품 정보를 불러오는 중입니다.
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-zinc-200 bg-white p-8 text-center shadow-sm shadow-zinc-950/5">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
            Artwork Missing
          </p>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-950">
            요청한 작품을 찾을 수 없습니다.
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

  if (status === "error" || !artwork || !project) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 text-center text-sm text-rose-600 sm:px-6 lg:px-10">
        작품 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <ArtworkForm
        initialArtwork={artwork}
        mode="edit"
        projectId={project.id}
        projectSlug={project.slug}
      />
    </div>
  );
}
