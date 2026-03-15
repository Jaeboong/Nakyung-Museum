import { auth } from "@/lib/auth/config";
import { createProjectSchema } from "@/lib/projects/projectAdmin";
import { ProjectService } from "@/lib/services/ProjectService";

const projectService = new ProjectService();

const unauthorizedResponse = () =>
  Response.json({ error: "Unauthorized" }, { status: 401 });

const invalidPayloadResponse = () =>
  Response.json({ error: "Invalid project payload" }, { status: 400 });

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

export async function GET() {
  const authResponse = await requireAuth();

  if (authResponse) {
    return authResponse;
  }

  const projects = await projectService.listProjects(false);

  return Response.json(projects);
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

  const parsedPayload = createProjectSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return invalidPayloadResponse();
  }

  const project = await projectService.createProject(parsedPayload.data);

  return Response.json(project, { status: 201 });
}
