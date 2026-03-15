import { auth } from "@/lib/auth/config";
import { createArtworkSchema } from "@/lib/artworks/artworkAdmin";
import { ArtworkService } from "@/lib/services/ArtworkService";

const artworkService = new ArtworkService();

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid artwork payload" }, { status: 400 });

const missingProjectIdResponse = () =>
  Response.json({ error: "Project id is required" }, { status: 400 });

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

export async function GET(request: Request) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const projectId = new URL(request.url).searchParams.get("projectId")?.trim();

  if (!projectId) {
    return missingProjectIdResponse();
  }

  const artworks = await artworkService.listArtworksByProject(projectId);

  return Response.json(artworks);
}

export async function POST(request: Request) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const payload = await readJsonBody(request);

  if (!payload) {
    return invalidPayloadResponse();
  }

  const parsedPayload = createArtworkSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  const artwork = await artworkService.createArtwork(parsedPayload.data);

  return Response.json(artwork, { status: 201 });
}
