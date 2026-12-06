"use client";

import { useRef, useState } from "react";

const PROJECT_REFRESH_ATTEMPTS = 6;
const PROJECT_REFRESH_DELAY_MS = 500;

function getProjectsFromResponse(result) {
    const projects = result?.data?.data ?? result?.data ?? result;
    return Array.isArray(projects) ? projects : null;
}

function getProjectIdFromResponse(result) {
    const project =
        result?.project ??
        result?.data?.project ??
        result?.data?.data ??
        result?.data ??
        result;

    return project?.id == null ? null : String(project.id);
}

async function fetchProjects() {
    const response = await fetch("/api/projects", { cache: "no-store" });
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Unable to retrieve the latest projects.");
    }

    const projects = getProjectsFromResponse(result);
    if (!projects) {
        throw new Error("The project list response was invalid.");
    }

    return projects;
}

async function findCreatedProject(pendingProject) {
    let latestProjects = [];

    for (let attempt = 0; attempt < PROJECT_REFRESH_ATTEMPTS; attempt += 1) {
        latestProjects = await fetchProjects();

        const createdProject = latestProjects.find((project) => {
            if (pendingProject.projectId) {
                return String(project.id) === pendingProject.projectId;
            }

            return (
                !pendingProject.existingProjectIds.includes(String(project.id)) &&
                project.name === pendingProject.name &&
                (project.description || "") === pendingProject.description
            );
        });

        if (createdProject) {
            return { projects: latestProjects, createdProject };
        }

        if (attempt < PROJECT_REFRESH_ATTEMPTS - 1) {
            await new Promise((resolve) =>
                setTimeout(resolve, PROJECT_REFRESH_DELAY_MS)
            );
        }
    }

    return { projects: latestProjects, createdProject: null };
}

export default function ProjectCreateForm() {
    const dialogRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [pendingProject, setPendingProject] = useState(null);
    const [submitStatus, setSubmitStatus] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);
        setSubmitStatus(pendingProject ? "Checking project status..." : "Creating project...");
        let projectToConfirm = pendingProject;

        try {
            if (!projectToConfirm) {
                const existingProjects = await fetchProjects();
                projectToConfirm = {
                    name: name.trim(),
                    description: description.trim(),
                    existingProjectIds: existingProjects.map(
                        (project) => String(project.id)
                    ),
                    projectId: null,
                    accepted: false
                };
                setPendingProject(projectToConfirm);

                const response = await fetch("/api/projects", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: projectToConfirm.name,
                        description: projectToConfirm.description
                    })
                });
                const result = response.status === 204 ? {} : await response.json();

                if (!response.ok) {
                    setPendingProject(null);
                    setError(result.message || "Unable to create project.");
                    return;
                }

                projectToConfirm = {
                    ...projectToConfirm,
                    projectId: getProjectIdFromResponse(result),
                    accepted: true
                };
                setPendingProject(projectToConfirm);
                setSubmitStatus("Confirming project...");
            }

            const { projects, createdProject } = await findCreatedProject(projectToConfirm);

            if (!createdProject) {
                setError(projectToConfirm.accepted
                    ? "The API accepted the request, but the project has not appeared yet. Check status again; this will not submit another project."
                    : "Could not confirm whether the request was accepted. Check status again before submitting another project."
                );
                return;
            }

            window.dispatchEvent(new CustomEvent("projects-refreshed", {
                detail: projects
            }));
            setPendingProject(null);
            setName("");
            setDescription("");
            dialogRef.current?.close();
        } catch (requestError) {
            console.error("Unable to create or confirm project:", requestError);
            setError(projectToConfirm?.accepted
                ? "The project was accepted, but could not be confirmed in the project list. Check status again."
                : projectToConfirm
                    ? "Could not confirm whether the request was accepted. Check status before trying again."
                    : requestError.message || "Unable to connect. Please try again shortly."
            );
        } finally {
            setIsSubmitting(false);
            setSubmitStatus("");
        }
    }

    return (
        <>
            <button
                type="button"
                className="new-project-button"
                aria-expanded={isOpen}
                aria-haspopup="dialog"
                onClick={() => {
                    if (!pendingProject) {
                        setError("");
                    }
                    dialogRef.current?.showModal();
                    setIsOpen(true);
                }}
            >
                + New Project
            </button>

            <dialog
                ref={dialogRef}
                className="project-dialog"
                aria-labelledby="project-create-title"
                onClose={() => setIsOpen(false)}
            >
                <form
                    className="project-dialog-form"
                    onSubmit={handleSubmit}
                >
                    <div className="d-flex align-items-center justify-content-between mb-3">
                        <h2 id="project-create-title">Create a project</h2>
                        <button
                            type="button"
                            className="project-dialog-close"
                            aria-label="Close dialog"
                            onClick={() => dialogRef.current?.close()}
                        >
                            ×
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="mb-3">
                        <label htmlFor="project-name" className="form-label">
                            Project name
                        </label>
                        <input
                            id="project-name"
                            className="form-control"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={255}
                            required
                            disabled={isSubmitting || Boolean(pendingProject)}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="project-description" className="form-label">
                            Description
                        </label>
                        <textarea
                            id="project-description"
                            className="form-control"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            rows={3}
                            disabled={isSubmitting || Boolean(pendingProject)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="new-project-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting
                            ? submitStatus
                            : (pendingProject ? "Check project status" : "Create project")}
                    </button>
                </form>
            </dialog>
        </>
    );
}
