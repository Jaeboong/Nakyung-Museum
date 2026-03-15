import { auth } from "@/lib/auth/config";
import { assertValidProjectSlug, ImageService } from "@/lib/services/ImageService";

const imageService = new ImageService();
const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidUploadResponse = (message: string) =>
  Response.json({ error: message }, { status: 400 });

const requireAuth = async () => {
  const session = await auth();

  if (!session) {
    return unauthorizedResponse();
  }

  return null;
};

const getMaxFileSize = () => {
  const envValue = process.env.MAX_FILE_SIZE;

  if (!envValue) {
    return DEFAULT_MAX_FILE_SIZE;
  }

  const parsedValue = Number.parseInt(envValue, 10);

  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : DEFAULT_MAX_FILE_SIZE;
};

export async function POST(request: Request) {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");
    const projectSlugEntry = formData.get("projectSlug");

    if (!(fileEntry instanceof File)) {
      return invalidUploadResponse("File is required");
    }

    if (typeof projectSlugEntry !== "string" || projectSlugEntry.trim().length === 0) {
      return invalidUploadResponse("Project slug is required");
    }

    const projectSlug = assertValidProjectSlug(projectSlugEntry);

    if (fileEntry.size > getMaxFileSize()) {
      return invalidUploadResponse("File size exceeds the maximum allowed size");
    }

    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    const upload = await imageService.processUpload(
      buffer,
      fileEntry.name,
      projectSlug,
    );

    return Response.json(upload, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";

    return invalidUploadResponse(message);
  }
}
