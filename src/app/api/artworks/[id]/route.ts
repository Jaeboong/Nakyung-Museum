import { auth } from "@/lib/auth/config";
import { updateArtworkSchema } from "@/lib/artworks/artworkAdmin";
import { ArtworkService } from "@/lib/services/ArtworkService";

const artworkService = new ArtworkService();

type RouteContext = {
  params: Promise<{ id: string }>;
};

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid artwork payload" }, { status: 400 });

const notFoundResponse = () =>
  Response.json({ error: "Artwork not found" }, { status: 404 });

const requireAuth = async () => {
  const session = await auth();

  if (!session) {
    return unauthorizedResponse();
  }

  return null;
};

const getArtworkId = async (context: RouteContext) => {
  const params = await context.params;

  return params.id;
};

const readJsonBody = async (request: Request) => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

export async function GET(_request: Request, context: RouteContext) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const artwork = await artworkService.getArtworkById(await getArtworkId(context));

  if (!artwork) {
    return notFoundResponse();
  }

  return Response.json(artwork);
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const payload = await readJsonBody(request);

  if (!payload) {
    return invalidPayloadResponse();
  }

  const parsedPayload = updateArtworkSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  try {
    const artwork = await artworkService.updateArtwork(
      await getArtworkId(context),
      parsedPayload.data,
    );

    return Response.json(artwork);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Artwork not found")) {
      return notFoundResponse();
    }

    throw error;
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  await artworkService.deleteArtwork(await getArtworkId(context));

  return new Response(null, { status: 204 });
}
