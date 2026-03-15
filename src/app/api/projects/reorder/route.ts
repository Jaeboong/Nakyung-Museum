import { auth } from "@/lib/auth/config";
import { reorderProjectsSchema } from "@/lib/projects/projectAdmin";
import { ProjectService } from "@/lib/services/ProjectService";

const projectService = new ProjectService();

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid project order payload" }, { status: 400 });

const isInvalidProjectOrderError = (error: unknown) =>
  error instanceof Error && error.message === "Invalid project order payload";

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

  const parsedPayload = reorderProjectsSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  try {
    await projectService.reorderProjects(parsedPayload.data.ids);
  } catch (error) {
    if (isInvalidProjectOrderError(error)) {
      return invalidPayloadResponse();
    }

    throw error;
  }

  return Response.json({ success: true });
}
