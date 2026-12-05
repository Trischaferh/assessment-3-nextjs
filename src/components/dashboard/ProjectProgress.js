
import Link from "next/link";

import authenticatedRequest from "../../lib/authenticatedApi";

/* =========================
   Project Progress
========================= */

export default async function ProjectProgress() {
    // Retrieve projects and tasks from JamJar
    const [projectsResponse, tasksResponse] = await Promise.all([
        authenticatedRequest("/projects"),
        authenticatedRequest("/tasks")
    ]);

    const projects = projectsResponse.data.data;
    const tasks = tasksResponse.data.data;

    // Calculate progress for each project
    const projectProgress = projects.map((project) => {
        const projectTasks = tasks.filter(
            (task) => String(task.project?.id ?? task.project_id) === String(project.id)
        );

        const completedTasks = projectTasks.filter(
            (task) => task.status === "done" || task.status === "completed"
        ).length;

        const totalTasks = projectTasks.length;

        const percentage = totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        return {
            ...project,
            completedTasks,
            totalTasks,
            percentage
        };
    });

    // Display the first five projects
    const displayedProjects = projectProgress.slice(0, 5);

    return (
        <div className="app-card dashboard-panel">
            <h2>Project Progress</h2>

            {displayedProjects.length === 0 ? (
                <p className="text-secondary mb-0">
                    No projects available.
                </p>
            ) : (
                <ul className="list-unstyled mb-0">
                    {displayedProjects.map((project) => (
                        <li
                            key={project.id}
                            className="dashboard-progress-item py-3 border-bottom"
                        >
                            <div className="d-flex justify-content-between align-items-center gap-3 mb-2">
                                <Link
                                    href={`/projects/${project.id}`}
                                    className="dashboard-link"
                                >
                                    {project.name}
                                </Link>

                                <span className="small text-secondary flex-shrink-0">
                                    {project.percentage}%
                                </span>
                            </div>

                            <div
                                className="progress"
                                role="progressbar"
                                aria-label={`${project.name} progress`}
                                aria-valuenow={project.percentage}
                                aria-valuemin="0"
                                aria-valuemax="100"
                                style={{ height: "8px" }}
                            >
                                <div
                                    className="progress-bar"
                                    style={{
                                        width: `${project.percentage}%`
                                    }}
                                />
                            </div>

                            <p className="small text-secondary mt-1 mb-0">
                                {project.completedTasks} of {project.totalTasks} tasks completed
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
