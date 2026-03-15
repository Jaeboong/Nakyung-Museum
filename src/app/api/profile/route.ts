import { auth } from "@/lib/auth/config";
import { updateProfileSchema } from "@/lib/profile/profileAdmin";
import { ArtistService } from "@/lib/services/ArtistService";

const artistService = new ArtistService();

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid profile payload" }, { status: 400 });

const requireAuth = async () => {
  const session = await auth();

  if (!session) {
    return unauthorizedResponse();
  }

  return null;
};

const readJsonBody = async (request: Request) => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

const createEmptyProfile = () => ({
  name: "",
  bio: "",
  education: [],
  exhibitions: [],
  awards: [],
  profileImageUrl: null,
  contacts: {},
});

export async function GET() {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const profile = await artistService.getProfile();

  return Response.json(profile ?? createEmptyProfile());
}

export async function PATCH(request: Request) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const payload = await readJsonBody(request);

  if (!payload) {
    return invalidPayloadResponse();
  }

  const parsedPayload = updateProfileSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  const profile = await artistService.upsertProfile(parsedPayload.data);

  return Response.json(profile);
}
