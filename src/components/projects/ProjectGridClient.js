"use client";

import { useEffect, useRef, useState } from "react";
import ProjectCard from "./ProjectCard";

export default function ProjectGridClient({ initialProjects }) {
    const [projects, setProjects] = useState(initialProjects);
    const [selectedProject, setSelectedProject] = useState(null);
    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");
    const [modalError, setModalError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const dialogRef = useRef(null);

    function openEditModal(project) {
        setSelectedProject(project);
        setProjectName(project.name || "");
        setProjectDescription(project.description || "");
        setModalError("");
        setIsConfirmingDelete(false);
        dialogRef.current?.showModal();
    }

    async function handleUpdateProject(event) {
        event.preventDefault();

        if (!selectedProject || isConfirmingDelete) {
            return;
        }

        setModalError("");
        setIsSubmitting(true);

        try {
            const response = await fetch(
                `/api/projects/${encodeURIComponent(selectedProject.id)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: projectName.trim(),
                        description: projectDescription.trim()
                    })
                }
            );
            const result = response.status === 204 ? {} : await response.json();

            if (!response.ok) {
                setModalError(result.message || "Unable to update project.");
                return;
            }

            const updatedProject =
                result.project ??
                result.data?.data ??
                result.data ??
                result;

            setProjects((currentProjects) => currentProjects.map((project) => (
                String(project.id) === String(selectedProject.id)
                    ? {
                        ...project,
                        ...(updatedProject.id != null ? updatedProject : {}),
                        name: projectName.trim(),
                        description: projectDescription.trim()
                    }
                    : project
            )));
            dialogRef.current?.close();
        } catch (error) {
            console.error("Unable to update project:", error);
            setModalError("Unable to connect. Please try updating the project again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleDeleteProject() {
        if (!selectedProject) {
            return;
        }

        setModalError("");
        setIsSubmitting(true);

        try {
            const response = await fetch(
                `/api/projects/${encodeURIComponent(selectedProject.id)}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                const result = await response.json().catch(() => ({}));
                setModalError(result.message || "Unable to delete project.");
                return;
            }

            setProjects((currentProjects) => currentProjects.filter(
                (project) => String(project.id) !== String(selectedProject.id)
            ));
            dialogRef.current?.close();
        } catch (error) {
            console.error("Unable to delete project:", error);
            setModalError("Unable to connect. Please try deleting the project again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    useEffect(() => {
        function handleProjectsRefreshed(event) {
            const latestProjects = event.detail;

            setProjects((currentProjects) => {
                return latestProjects.map((project) => {
                    const existingProject = currentProjects.find(
                        (item) => String(item.id) === String(project.id)
                    );

                    return {
                        ...project,
                        progress: existingProject?.progress ?? project.progress ?? 0
                    };
                });
            });
        }

        window.addEventListener("projects-refreshed", handleProjectsRefreshed);

        return () => {
            window.removeEventListener("projects-refreshed", handleProjectsRefreshed);
        };
    }, []);

    return (
        <section className="projects-grid" aria-label="Projects">
            <div className="row g-3">
                {projects.map((project) => (
                    <div className="col-12 col-md-6 col-lg-4" key={project.id}>
                        <ProjectCard
                            project={project}
                            onEdit={openEditModal}
                        />
                    </div>
                ))}
            </div>

            <dialog
                ref={dialogRef}
                className="project-dialog"
                aria-labelledby="project-edit-title"
                onClose={() => {
                    setSelectedProject(null);
                    setIsConfirmingDelete(false);
                }}
            >
                <form className="project-dialog-form" onSubmit={handleUpdateProject}>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                        <h2 id="project-edit-title">Edit project</h2>
                        <button
                            type="button"
                            className="project-dialog-close"
                            aria-label="Close dialog"
                            disabled={isSubmitting}
                            onClick={() => dialogRef.current?.close()}
                        >
                            ×
                        </button>
                    </div>

                    {modalError && (
                        <div className="alert alert-danger" role="alert">
                            {modalError}
                        </div>
                    )}

                    <div className="mb-3">
                        <label htmlFor="edit-project-name" className="form-label">
                            Project name
                        </label>
                        <input
                            id="edit-project-name"
                            className="form-control"
                            type="text"
                            value={projectName}
                            onChange={(event) => setProjectName(event.target.value)}
                            maxLength={255}
                            required
                            disabled={isSubmitting || isConfirmingDelete}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="edit-project-description" className="form-label">
                            Description
                        </label>
                        <textarea
                            id="edit-project-description"
                            className="form-control"
                            value={projectDescription}
                            onChange={(event) => setProjectDescription(event.target.value)}
                            rows={3}
                            disabled={isSubmitting || isConfirmingDelete}
                        />
                    </div>

                    <div className="project-dialog-actions">
                        {isConfirmingDelete ? (
                            <div
                                className="project-delete-confirmation"
                                role="group"
                                aria-labelledby="project-delete-confirmation-title"
                            >
                                <p id="project-delete-confirmation-title">
                                    Delete <strong>{selectedProject?.name}</strong>? This action cannot be undone.
                                </p>
                                <div className="d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setIsConfirmingDelete(false)}
                                        disabled={isSubmitting}
                                    >
                                        Keep project
                                    </button>
                                    <button
                                        type="button"
                                        className="project-delete-button"
                                        onClick={handleDeleteProject}
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Deleting..." : "Delete project"}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    className="project-delete-button"
                                    onClick={() => {
                                        setModalError("");
                                        setIsConfirmingDelete(true);
                                    }}
                                    disabled={isSubmitting}
                                >
                                    Delete project
                                </button>

                                <div className="d-flex gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => dialogRef.current?.close()}
                                        disabled={isSubmitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="new-project-button"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Saving..." : "Save changes"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </form>
            </dialog>
        </section>
    );
}
