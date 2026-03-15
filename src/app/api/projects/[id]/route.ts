import { auth } from "@/lib/auth/config";
import { updateProjectSchema } from "@/lib/projects/projectAdmin";
import { ProjectService } from "@/lib/services/ProjectService";

const projectService = new ProjectService();

type RouteContext = {
  params: Promise<{ id: string }>;
};

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid project payload" }, { status: 400 });

const notFoundResponse = () =>
  Response.json({ error: "Project not found" }, { status: 404 });

const requireAuth = async () => {
  const session = await auth();

  if (!session) {
    return unauthorizedResponse();
  }

  return null;
};

const getProjectId = async (context: RouteContext) => {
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

  const project = await projectService.getProjectById(await getProjectId(context));

  if (!project) {
    return notFoundResponse();
  }

  return Response.json(project);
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

  const parsedPayload = updateProjectSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  try {
    const project = await projectService.updateProject(
      await getProjectId(context),
      parsedPayload.data,
    );

    return Response.json(project);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Project not found")) {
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

  await projectService.deleteProject(await getProjectId(context));

  return new Response(null, { status: 204 });
}
