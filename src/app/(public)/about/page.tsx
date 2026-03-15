import ArtistProfile from "@/components/public/about/ArtistProfile";
import { ArtistService } from "@/lib/services/ArtistService";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const artistService = new ArtistService();
  const profile = await artistService.getProfile();

  return (
    <div className="px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 pt-10 lg:gap-14 lg:pt-16">
        <ArtistProfile profile={profile} />
      </div>
    </div>
  );
}
