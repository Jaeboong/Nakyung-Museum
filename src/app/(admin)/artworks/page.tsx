"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import ArtworkForm from "@/components/admin/ArtworkForm";
import { reorderArtworks } from "@/components/admin/artworkUi";
import type { ArtworkDTO } from "@/types/artwork";
import type { ProjectDTO } from "@/types/project";

type LoadingState = "loading" | "ready" | "error" | "missing";

export default function ArtworksPage() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("projectId")?.trim() ?? "";
  const [project, setProject] = useState<ProjectDTO | null>(null);
  const [artworks, setArtworks] = useState<ArtworkDTO[]>([]);
  const [status, setStatus] = useState<LoadingState>(projectId ? "loading" : "missing");
  const [draggingArtworkId, setDraggingArtworkId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const loadArtworks = useCallback(async () => {
    if (!projectId) {
      setStatus("missing");
      setProject(null);
      setArtworks([]);
      return;
    }

    setStatus("loading");

    try {
      const [projectResponse, artworksResponse] = await Promise.all([
        fetch(`/api/projects/${projectId}`, { cache: "no-store" }),
        fetch(`/api/artworks?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" }),
      ]);

      if (projectResponse.status === 404) {
        setStatus("missing");
        setProject(null);
        setArtworks([]);
        return;
      }

      if (!projectResponse.ok || !artworksResponse.ok) {
        setStatus("error");
        return;
      }

      const [projectData, artworksData] = await Promise.all([
        projectResponse.json() as Promise<ProjectDTO>,
        artworksResponse.json() as Promise<ArtworkDTO[]>,
      ]);

      setProject(projectData);
      setArtworks(artworksData);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [projectId]);

  useEffect(() => {
    void loadArtworks();
  }, [loadArtworks]);

  const withYearCount = useMemo(
    () => artworks.filter((artwork) => artwork.year !== null).length,
    [artworks],
  );

  const withDescriptionCount = useMemo(
    () => artworks.filter((artwork) => Boolean(artwork.description?.trim())).length,
    [artworks],
  );

  const deleteArtwork = async (artwork: ArtworkDTO) => {
    const confirmed = window.confirm(`'${artwork.title}' 작품을 삭제할까요?`);

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/artworks/${artwork.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setMessage("작품 삭제에 실패했습니다.");
        return;
      }

      setArtworks((current) => current.filter((item) => item.id !== artwork.id));
      setMessage("작품을 삭제했습니다.");
    } catch {
      setMessage("작품 삭제에 실패했습니다.");
    }
  };

  const commitReorder = async (nextArtworks: ArtworkDTO[]) => {
    try {
      const response = await fetch("/api/artworks/reorder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: nextArtworks.map((artwork) => artwork.id) }),
      });

      if (!response.ok) {
        setMessage("순서를 저장하지 못했습니다. 목록을 다시 불러옵니다.");
        await loadArtworks();
        return;
      }

      setArtworks(nextArtworks);
      setMessage("작품 순서를 저장했습니다.");
    } catch {
      setMessage("순서를 저장하지 못했습니다. 목록을 다시 불러옵니다.");
      await loadArtworks();
    }
  };

  const handleDrop = async (targetArtworkId: string) => {
    if (!draggingArtworkId) {
      return;
    }

    const nextArtworks = reorderArtworks(artworks, draggingArtworkId, targetArtworkId);
    setDraggingArtworkId(null);

    if (nextArtworks === artworks) {
      return;
    }

    setArtworks(nextArtworks);
    await commitReorder(nextArtworks);
  };

  if (!projectId) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-zinc-200 bg-white p-8 text-center shadow-sm shadow-zinc-950/5">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">Artwork Admin</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950">
            먼저 프로젝트를 선택하세요
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            작품은 특정 프로젝트에 연결되어야 하므로 프로젝트 목록에서 전시를 먼저 선택해야 합니다.
          </p>
          <Link
            href="/projects"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            프로젝트 목록으로 이동
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-950/5 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
              Artwork Control Room
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">작품 관리</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
              {project
                ? `${project.title} 프로젝트에 연결된 작품을 정리하고, 드래그로 순서를 조정하고, 상세 정보를 편집합니다.`
                : "프로젝트에 연결된 작품을 정리합니다."}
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
              href="/projects"
              className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              프로젝트 목록
            </Link>
            <button
              className="inline-flex items-center justify-center rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
              type="button"
              onClick={() => setShowCreateForm((current) => !current)}
            >
              {showCreateForm ? "작성 닫기" : "새 작품 추가"}
            </button>
          </div>
        </div>

        {project ? (
          <div className="mt-6 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
            현재 프로젝트: <span className="font-semibold text-zinc-950">{project.title}</span>
            <span className="ml-2 text-zinc-500">/{project.slug}</span>
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Total</p>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{artworks.length}</p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">With Year</p>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{withYearCount}</p>
          </div>
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">With Description</p>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{withDescriptionCount}</p>
          </div>
        </div>

        {message ? (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
            {message}
          </div>
        ) : null}

        {showCreateForm && project ? (
          <div className="mt-8">
            <ArtworkForm mode="create" projectId={project.id} projectSlug={project.slug} />
          </div>
        ) : null}

        {status === "loading" ? (
          <div className="mt-8 rounded-[1.5rem] border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
            작품 목록을 불러오는 중입니다.
          </div>
        ) : null}

        {status === "missing" ? (
          <div className="mt-8 rounded-[1.5rem] border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
            선택한 프로젝트를 찾을 수 없습니다.
          </div>
        ) : null}

        {status === "error" ? (
          <div className="mt-8 rounded-[1.5rem] border border-rose-200 bg-rose-50 px-6 py-12 text-center text-sm text-rose-700">
            작품 목록을 불러오지 못했습니다.
          </div>
        ) : null}

        {status === "ready" && artworks.length === 0 ? (
          <div className="mt-8 rounded-[1.5rem] border border-dashed border-zinc-300 px-6 py-12 text-center">
            <p className="text-sm text-zinc-500">아직 등록된 작품이 없습니다.</p>
            <button
              className="mt-4 inline-flex rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white"
              type="button"
              onClick={() => setShowCreateForm(true)}
            >
              첫 작품 등록하기
            </button>
          </div>
        ) : null}

        <div className="mt-8 grid gap-4">
          {artworks.map((artwork) => {
            const thumbnail = artwork.thumbnailUrl || artwork.imageUrl;

            return (
              <article
                key={artwork.id}
                className="grid gap-4 rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-950/5 lg:grid-cols-[5.5rem_minmax(0,1fr)_auto] lg:items-center"
                draggable
                onDragEnd={() => setDraggingArtworkId(null)}
                onDragOver={(event) => event.preventDefault()}
                onDragStart={() => setDraggingArtworkId(artwork.id)}
                onDrop={() => void handleDrop(artwork.id)}
              >
                <div className="relative overflow-hidden rounded-[1.25rem] border border-zinc-200 bg-zinc-100">
                  <Image
                    alt={artwork.title}
                    src={thumbnail}
                    unoptimized
                    fill
                    className="object-cover"
                  />
                  <div className="h-20 w-20" />
                </div>

                <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex h-10 min-w-10 items-center justify-center rounded-2xl bg-zinc-950 px-3 text-sm font-semibold text-white">
                        {artwork.order + 1}
                      </div>
                      <h2 className="truncate text-lg font-semibold text-zinc-950">{artwork.title}</h2>
                    </div>
                    <p className="mt-2 text-sm text-zinc-500">
                      {[artwork.medium || "재료 미입력", artwork.dimensions || "크기 미입력", artwork.year ?? "연도 미입력"].join(" · ")}
                    </p>
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-600">
                      {artwork.description || "설명이 아직 없습니다."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/artworks/${artwork.id}/edit`}
                      className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                    >
                      수정
                    </Link>
                    <button
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 hover:bg-rose-50"
                      type="button"
                      onClick={() => void deleteArtwork(artwork)}
                    >
                      삭제
                    </button>
                  </div>
                </div>

                <div className="justify-self-start rounded-full bg-zinc-100 px-3 py-2 text-xs font-medium uppercase tracking-[0.24em] text-zinc-500 lg:justify-self-end">
                  Drag
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
