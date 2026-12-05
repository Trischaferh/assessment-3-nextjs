
import Link from "next/link";
import { notFound } from "next/navigation";

import authenticatedRequest from "../../../lib/authenticatedApi";
import ProjectTabs from "../../../components/projects/ProjectTabs";
import ProjectImageButton from "../../../components/projects/ProjectImageButton";
import "../../../components/projects/Projects.css";

/* =========================
   Project Detail Page
========================= */

export default async function ProjectDetailPage({ params, searchParams }) {
    const projectId = params.id;
    const targetTaskId = searchParams?.task || null;

    // Retrieve project-related data from JamJar
    const [
        projectsResponse,
        tasksResponse,
        milestonesResponse,
        commentsResponse
    ] = await Promise.all([
        authenticatedRequest("/projects"),
        authenticatedRequest("/tasks"),
        authenticatedRequest("/milestones"),
        authenticatedRequest("/comments")
    ]);

    const projects = projectsResponse.data.data;
    const allTasks = tasksResponse.data.data;
    const allMilestones = milestonesResponse.data.data;
    const allComments = commentsResponse.data.data;

    // Find the selected project
    const listedProject = projects.find(
        (item) => item.id === projectId
    );

    if (!listedProject) {
        notFound();
    }

    const projectDetailsResponse = await authenticatedRequest(
        `/projects/${encodeURIComponent(projectId)}`
    );
    const projectDetails =
        projectDetailsResponse.data?.data ?? projectDetailsResponse.data ?? {};
    const project = {
        ...listedProject,
        ...projectDetails,
        workspace: projectDetails.workspace || listedProject.workspace
    };

    // Keep only tasks belonging to this project
    const tasks = allTasks.filter(
        (task) => task.project?.id === projectId
    );

    // Keep only milestones belonging to this project
    const milestones = allMilestones.filter(
        (milestone) => milestone.project?.id === projectId
    );

    // Keep only comments associated with this project
    const comments = allComments.filter(
        (comment) => comment.commentable?.id === projectId
    );

    return (
        <main className="container mt-3 pb-4">

            {/* Project Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-3">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                        <Link href="/projects">
                            Projects
                        </Link>
                    </li>

                    <li
                        className="breadcrumb-item active"
                        aria-current="page"
                    >
                        {project.name}
                    </li>
                </ol>
            </nav>

            {/* Project Header */}
            <section
                className="project-detail-header mb-4"
                aria-labelledby="project-heading"
            >
                <div className="project-detail-heading">
                    <h1 id="project-heading">
                        {project.name}
                    </h1>

                    <p className="text-secondary mb-0">
                        {project.description
                            ? project.description.length > 150
                                ? `${project.description.slice(0, 150).trimEnd()}...`
                                : project.description
                            : "No project description available."}
                    </p>
                </div>

                <ProjectImageButton />
            </section>

            {/* Project Tabs */}
            <ProjectTabs
                project={project}
                tasks={tasks}
                milestones={milestones}
                comments={comments}
                targetTaskId={targetTaskId}
            />

        </main>
    );
}
