"use client";

import { useEffect, useState } from "react";

import ProfileForm from "@/components/admin/ProfileForm";
import type { ArtistProfileDTO } from "@/types/artist";

type LoadingState = "loading" | "ready" | "error";
type EditableArtistProfile = Omit<ArtistProfileDTO, "id"> & { id?: string };

const emptyProfile: EditableArtistProfile = {
  name: "",
  bio: "",
  education: [],
  exhibitions: [],
  awards: [],
  profileImageUrl: null,
  contacts: {},
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<EditableArtistProfile>(emptyProfile);
  const [status, setStatus] = useState<LoadingState>("loading");

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      setStatus("loading");

      const response = await fetch("/api/profile", { cache: "no-store" });

      if (!isActive) {
        return;
      }

      if (!response.ok) {
        setStatus("error");
        return;
      }

      const data = (await response.json()) as EditableArtistProfile;
      setProfile(data);
      setStatus("ready");
    };

    void loadProfile();

    return () => {
      isActive = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 text-center text-sm text-zinc-500 sm:px-6 lg:px-10">
        프로필 정보를 불러오는 중입니다.
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-20 text-center text-sm text-rose-600 sm:px-6 lg:px-10">
        프로필 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <ProfileForm initialProfile={profile} />
    </div>
  );
}
