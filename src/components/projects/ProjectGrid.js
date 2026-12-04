
import authenticatedRequest from "../../lib/authenticatedApi";
import ProjectGridClient from "./ProjectGridClient";

/* =========================
   Project Grid
========================= */

export default async function ProjectGrid() {
    // Retrieve projects and tasks from JamJar
    const [projectsResponse, tasksResponse] = await Promise.all([
        authenticatedRequest("/projects"),
        authenticatedRequest("/tasks")
    ]);

    const projects = projectsResponse.data.data;
    const tasks = tasksResponse.data.data;

    // Calculate completion progress for each project
    const projectsWithProgress = projects.map((project) => {
        const projectTasks = tasks.filter(
            (task) => task.project?.id === project.id
        );

        const completedTasks = projectTasks.filter(
            (task) => task.status === "done"
        ).length;

        const totalTasks = projectTasks.length;

        const progress = totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        return {
            ...project,
            progress
        };
    });

    return <ProjectGridClient initialProjects={projectsWithProgress} />;
}
