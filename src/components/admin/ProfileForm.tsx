"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ZodIssue } from "zod";

import { updateProfileSchema } from "@/lib/profile/profileAdmin";
import type { ArtistContactLinks, ArtistProfileDTO } from "@/types/artist";

type EditableArtistProfile = Omit<ArtistProfileDTO, "id"> & { id?: string };

type ExhibitionDraft = {
  id: string;
  title: string;
  year: string;
  venue: string;
};

type ListItemDraft = {
  id: string;
  value: string;
};

type ProfileFormDraft = {
  name: string;
  bio: string;
  education: ListItemDraft[];
  exhibitions: ExhibitionDraft[];
  awards: ListItemDraft[];
  profileImageUrl: string;
  contacts: {
    email: string;
    instagram: string;
    behance: string;
  };
};

type ProfileFormErrors = Partial<
  Record<keyof Omit<ProfileFormDraft, "contacts"> | "contacts" | "form", string>
>;

type ProfileFormProps = {
  initialProfile?: EditableArtistProfile;
};

const createEmptyExhibition = (): ExhibitionDraft => ({
  id: crypto.randomUUID(),
  title: "",
  year: "",
  venue: "",
});

const createListItem = (value = ""): ListItemDraft => ({
  id: crypto.randomUUID(),
  value,
});

const createProfileFormDraft = (profile?: EditableArtistProfile): ProfileFormDraft => ({
  name: profile?.name ?? "",
  bio: profile?.bio ?? "",
  education: profile?.education.length ? profile.education.map(createListItem) : [createListItem()],
  exhibitions: profile?.exhibitions.length
    ? profile.exhibitions.map((exhibition) => ({
        id: crypto.randomUUID(),
        title: exhibition.title,
        year: String(exhibition.year),
        venue: exhibition.venue,
      }))
    : [createEmptyExhibition()],
  awards: profile?.awards.length ? profile.awards.map(createListItem) : [createListItem()],
  profileImageUrl: profile?.profileImageUrl ?? "",
  contacts: {
    email: profile?.contacts.email ?? "",
    instagram: profile?.contacts.instagram ?? "",
    behance: profile?.contacts.behance ?? "",
  },
});

const getErrorMessage = (issues: ZodIssue[]): ProfileFormErrors => {
  const nextErrors: ProfileFormErrors = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (typeof field === "string" && !nextErrors[field as keyof ProfileFormErrors]) {
      nextErrors[field as keyof ProfileFormErrors] = issue.message;
    }
  }

  return nextErrors;
};

const hasFilledExhibition = (exhibition: ExhibitionDraft) =>
  exhibition.title.trim().length > 0 ||
  exhibition.year.trim().length > 0 ||
  exhibition.venue.trim().length > 0;

const toPayload = (draft: ProfileFormDraft) => ({
  name: draft.name,
  bio: draft.bio,
  education: draft.education.map((item) => item.value).filter((item) => item.trim().length > 0),
  exhibitions: draft.exhibitions
    .filter(hasFilledExhibition)
    .map(({ title, year, venue }) => ({ title, year, venue })),
  awards: draft.awards.map((item) => item.value).filter((item) => item.trim().length > 0),
  profileImageUrl: draft.profileImageUrl,
  contacts: {
    email: draft.contacts.email,
    instagram: draft.contacts.instagram,
    behance: draft.contacts.behance,
  },
});

export default function ProfileForm({ initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState(() => createProfileFormDraft(initialProfile));
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadErrorMessage, setUploadErrorMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setDraft(createProfileFormDraft(initialProfile));
    setErrors({});
    setNotice(null);
    setUploadErrorMessage(null);
  }, [initialProfile]);

  const filledEducationCount = useMemo(
    () => draft.education.filter((item) => item.value.trim().length > 0).length,
    [draft.education],
  );
  const filledExhibitionCount = useMemo(
    () => draft.exhibitions.filter(hasFilledExhibition).length,
    [draft.exhibitions],
  );

  const filledAwardCount = useMemo(
    () => draft.awards.filter((item) => item.value.trim().length > 0).length,
    [draft.awards],
  );

  const updateField = <K extends keyof Omit<ProfileFormDraft, "contacts">>(
    field: K,
    value: ProfileFormDraft[K],
  ) => {
    setNotice(null);
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateContactField = <K extends keyof ArtistContactLinks>(field: K, value: string) => {
    setNotice(null);
    setErrors((current) => ({ ...current, contacts: undefined, form: undefined }));
    setDraft((current) => ({
      ...current,
      contacts: {
        ...current.contacts,
        [field]: value,
      },
    }));
  };

  const updateEducationItem = (index: number, value: string) => {
    updateField(
      "education",
      draft.education.map((item, itemIndex) => (itemIndex === index ? { ...item, value } : item)),
    );
  };

  const updateAwardItem = (index: number, value: string) => {
    updateField(
      "awards",
      draft.awards.map((item, itemIndex) => (itemIndex === index ? { ...item, value } : item)),
    );
  };

  const updateExhibitionItem = <K extends keyof ExhibitionDraft>(
    index: number,
    field: K,
    value: ExhibitionDraft[K],
  ) => {
    updateField(
      "exhibitions",
      draft.exhibitions.map((exhibition, exhibitionIndex) =>
        exhibitionIndex === index ? { ...exhibition, [field]: value } : exhibition,
      ),
    );
  };

  const handleProfileImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadErrorMessage("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    setIsUploading(true);
    setUploadErrorMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectSlug", "profile");

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as { error?: string; imageUrl?: string };

      if (!response.ok || !data.imageUrl) {
        setUploadErrorMessage(data.error ?? "프로필 이미지를 업로드하지 못했습니다.");
        return;
      }

      updateField("profileImageUrl", data.imageUrl);
    } catch (error) {
      setUploadErrorMessage(
        error instanceof Error ? error.message : "프로필 이미지를 업로드하지 못했습니다.",
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const schemaResult = updateProfileSchema.safeParse(toPayload(draft));

    if (!schemaResult.success) {
      setNotice(null);
      setErrors(getErrorMessage(schemaResult.error.issues));
      return;
    }

    setErrors({});
    setNotice(null);

    startTransition(async () => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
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

      const updatedProfile = (await response.json()) as EditableArtistProfile;
      setDraft(createProfileFormDraft(updatedProfile));
      setNotice("프로필을 저장했습니다.");
      router.refresh();
    });
  };

  return (
    <section className="mx-auto w-full max-w-6xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-950/5 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
            Artist Profile Studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
            작가 프로필 관리
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
            작가 소개, 약력, 대표 전시 이력을 한 화면에서 정리하고 저장 즉시 공개용 프로필 데이터에 반영합니다.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
        >
          대시보드
        </Link>
      </div>

      <form className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" onSubmit={handleSubmit}>
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm font-medium text-zinc-800">
            이름
            <input
              className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
              name="name"
              value={draft.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="예: 나경"
            />
            {errors.name ? <span className="text-sm text-rose-600">{errors.name}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-medium text-zinc-800">
            소개
            <textarea
              className="min-h-40 rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
              name="bio"
              value={draft.bio}
              onChange={(event) => updateField("bio", event.target.value)}
              placeholder="작가 소개 문장을 입력하세요."
            />
            {errors.bio ? <span className="text-sm text-rose-600">{errors.bio}</span> : null}
          </label>

          <div className="grid gap-3 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-950">학력</p>
                <p className="mt-1 text-xs text-zinc-500">중요 학력이나 수학 이력을 줄 단위로 입력하세요.</p>
              </div>
              <button
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                type="button"
                onClick={() => updateField("education", [...draft.education, createListItem()])}
              >
                학력 추가
              </button>
            </div>
            <div className="grid gap-3">
              {draft.education.map((item, index) => (
                <div key={item.id} className="flex gap-3">
                  <input
                    className="min-w-0 flex-1 rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
                    value={item.value}
                    onChange={(event) => updateEducationItem(index, event.target.value)}
                    placeholder="예: 홍익대학교 미술대학 회화과"
                  />
                  <button
                    className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 hover:bg-rose-50"
                    type="button"
                    onClick={() =>
                      updateField(
                        "education",
                        draft.education.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
            {errors.education ? <span className="text-sm text-rose-600">{errors.education}</span> : null}
          </div>

          <div className="grid gap-3 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-950">전시 이력</p>
                <p className="mt-1 text-xs text-zinc-500">전시명, 연도, 장소를 함께 입력합니다.</p>
              </div>
              <button
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                type="button"
                onClick={() => updateField("exhibitions", [...draft.exhibitions, createEmptyExhibition()])}
              >
                전시 추가
              </button>
            </div>
            <div className="grid gap-3">
              {draft.exhibitions.map((exhibition, index) => (
                <div key={exhibition.id} className="grid gap-3 rounded-[1.25rem] border border-zinc-200 bg-white p-4">
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_8rem]">
                    <input
                      className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                      value={exhibition.title}
                      onChange={(event) => updateExhibitionItem(index, "title", event.target.value)}
                      placeholder="전시명"
                    />
                    <input
                      className="rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                      inputMode="numeric"
                      value={exhibition.year}
                      onChange={(event) => updateExhibitionItem(index, "year", event.target.value)}
                      placeholder="2025"
                    />
                  </div>
                  <div className="flex gap-3">
                    <input
                      className="min-w-0 flex-1 rounded-2xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:bg-white"
                      value={exhibition.venue}
                      onChange={(event) => updateExhibitionItem(index, "venue", event.target.value)}
                      placeholder="장소"
                    />
                    <button
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 hover:bg-rose-50"
                      type="button"
                      onClick={() =>
                        updateField(
                          "exhibitions",
                          draft.exhibitions.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {errors.exhibitions ? (
              <span className="text-sm text-rose-600">{errors.exhibitions}</span>
            ) : null}
          </div>

          <div className="grid gap-3 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-950">수상 및 선정</p>
                <p className="mt-1 text-xs text-zinc-500">수상 경력이나 주요 선정 이력을 입력하세요.</p>
              </div>
              <button
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                type="button"
                onClick={() => updateField("awards", [...draft.awards, createListItem()])}
              >
                항목 추가
              </button>
            </div>
            <div className="grid gap-3">
              {draft.awards.map((item, index) => (
                <div key={item.id} className="flex gap-3">
                  <input
                    className="min-w-0 flex-1 rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
                    value={item.value}
                    onChange={(event) => updateAwardItem(index, event.target.value)}
                    placeholder="예: 올해의 작가상"
                  />
                  <button
                    className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 hover:bg-rose-50"
                    type="button"
                    onClick={() =>
                      updateField(
                        "awards",
                        draft.awards.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
            {errors.awards ? <span className="text-sm text-rose-600">{errors.awards}</span> : null}
          </div>

          <div className="grid gap-3 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <div>
              <p className="text-sm font-semibold text-zinc-950">프로필 이미지</p>
              <p className="mt-1 text-xs text-zinc-500">이미지를 업로드하거나 직접 URL을 입력하세요.</p>
            </div>
            <input
              ref={inputRef}
              accept="image/*"
              className="hidden"
              type="file"
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (!file) {
                  return;
                }

                void handleProfileImageUpload(file);
              }}
            />
            <div className="flex flex-wrap gap-3">
              <button
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:text-zinc-400"
                disabled={isUploading}
                type="button"
                onClick={() => inputRef.current?.click()}
              >
                {isUploading ? "업로드 중..." : "이미지 업로드"}
              </button>
              <button
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                type="button"
                onClick={() => updateField("profileImageUrl", "")}
              >
                이미지 제거
              </button>
            </div>
            <input
              className="rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
              value={draft.profileImageUrl}
              onChange={(event) => updateField("profileImageUrl", event.target.value)}
              placeholder="https://example.com/profile.jpg 또는 /uploads/..."
            />
            {errors.profileImageUrl ? (
              <span className="text-sm text-rose-600">{errors.profileImageUrl}</span>
            ) : null}
            {uploadErrorMessage ? (
              <span className="text-sm text-rose-600">{uploadErrorMessage}</span>
            ) : null}
          </div>

          <div className="grid gap-3 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4">
            <div>
              <p className="text-sm font-semibold text-zinc-950">연락처 및 링크</p>
              <p className="mt-1 text-xs text-zinc-500">공개 페이지에서 함께 노출할 연락 채널입니다.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
                value={draft.contacts.email}
                onChange={(event) => updateContactField("email", event.target.value)}
                placeholder="이메일"
              />
              <input
                className="rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
                value={draft.contacts.instagram}
                onChange={(event) => updateContactField("instagram", event.target.value)}
                placeholder="인스타그램 계정"
              />
            </div>
            <input
              className="rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
              value={draft.contacts.behance}
              onChange={(event) => updateContactField("behance", event.target.value)}
              placeholder="비핸스 계정"
            />
            {errors.contacts ? <span className="text-sm text-rose-600">{errors.contacts}</span> : null}
          </div>

          {errors.form ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errors.form}
            </div>
          ) : null}

          {notice ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {notice}
            </div>
          ) : null}
        </div>

        <aside className="grid gap-4 rounded-[1.75rem] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-lg shadow-zinc-950/10">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-400">Preview</p>
            <div className="mt-4 rounded-[1.5rem] bg-white/8 p-4">
              <div
                className="h-60 rounded-[1.25rem] border border-white/10 bg-white/10 bg-cover bg-center"
                style={{ backgroundImage: draft.profileImageUrl ? `url(${draft.profileImageUrl})` : undefined }}
              >
                {!draft.profileImageUrl ? (
                  <div className="flex h-full items-center justify-center text-sm text-zinc-300">
                    프로필 이미지 미리보기
                  </div>
                ) : null}
              </div>
              <p className="mt-4 text-lg font-semibold text-white">{draft.name || "작가 이름"}</p>
              <p className="mt-1 text-sm leading-6 text-zinc-300">
                {draft.bio || "작가 소개가 아직 없습니다."}
              </p>
            </div>
          </div>

          <div className="grid gap-3 rounded-[1.5rem] border border-white/10 bg-white/6 p-4 text-sm text-zinc-300">
            <div className="flex items-center justify-between gap-3">
              <span>학력</span>
              <span className="font-medium text-white">{filledEducationCount}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>전시</span>
              <span className="font-medium text-white">{filledExhibitionCount}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>수상</span>
              <span className="font-medium text-white">{filledAwardCount}</span>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4 text-sm text-zinc-300">
            <p className="font-medium text-white">저장 흐름</p>
            <ol className="mt-3 grid gap-2 text-sm leading-6">
              <li>1. 입력값을 클라이언트와 서버에서 함께 검증합니다.</li>
              <li>2. 이미지 업로드 후 URL이 자동으로 필드에 반영됩니다.</li>
              <li>3. 저장 후 현재 페이지를 새로고침해 최신 상태를 유지합니다.</li>
            </ol>
          </div>

          <button
            className="inline-flex items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:bg-zinc-300"
            disabled={isPending || isUploading}
            type="submit"
          >
            {isPending ? "저장 중..." : "프로필 저장"}
          </button>
        </aside>
      </form>
    </section>
  );
}
