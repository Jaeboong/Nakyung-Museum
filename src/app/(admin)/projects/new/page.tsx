import ProjectForm from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ee_0%,#efe8dc_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <ProjectForm mode="create" />
    </div>
  );
}
