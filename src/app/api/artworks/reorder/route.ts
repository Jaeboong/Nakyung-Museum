import { auth } from "@/lib/auth/config";
import { reorderArtworksSchema } from "@/lib/artworks/artworkAdmin";
import { ArtworkService } from "@/lib/services/ArtworkService";

const artworkService = new ArtworkService();

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid artwork order payload" }, { status: 400 });

const isInvalidArtworkOrderError = (error: unknown) =>
  error instanceof Error && error.message === "Invalid artwork order payload";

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

export async function POST(request: Request) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const payload = await readJsonBody(request);

  if (!payload) {
    return invalidPayloadResponse();
  }

  const parsedPayload = reorderArtworksSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  try {
    await artworkService.reorderArtworks(parsedPayload.data.ids);
  } catch (error) {
    if (isInvalidArtworkOrderError(error)) {
      return invalidPayloadResponse();
    }

    throw error;
  }

  return Response.json({ success: true });
}
