"use client";

import { useRef, useState } from "react";

export default function ProjectCreateForm() {
    const dialogRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);
        const submittedName = name.trim();
        const submittedDescription = description.trim();

        try {
            const response = await fetch("/api/projects", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: submittedName,
                    description: submittedDescription
                })
            });
            const result = await response.json();

            if (!response.ok) {
                setError(result.message || "Unable to create project.");
                return;
            }

            try {
                const projectsResponse = await fetch("/api/projects", {
                    cache: "no-store"
                });
                const projectsResult = await projectsResponse.json();
                const latestProjects = projectsResult.data;

                if (!projectsResponse.ok || !Array.isArray(latestProjects)) {
                    throw new Error("Unable to retrieve the latest projects.");
                }

                const createdProject =
                    result.project ??
                    result.data?.project ??
                    result.data?.data ??
                    result.data ??
                    result;
                const projectIsListed = latestProjects.some((project) => (
                    createdProject?.id != null
                        ? String(project.id) === String(createdProject.id)
                        : project.name === submittedName &&
                            (project.description || "") === submittedDescription
                ));

                if (!projectIsListed) {
                    setError("The API accepted the request, but the project was not found in its project list.");
                    return;
                }

                window.dispatchEvent(new CustomEvent("projects-refreshed", {
                    detail: latestProjects
                }));
                setName("");
                setDescription("");
                dialogRef.current?.close();
            } catch (refreshError) {
                console.error("Unable to refresh the project list after creation:", refreshError);
                setError("The project was accepted, but could not be confirmed in the project list.");
            }
        } catch {
            setError("Unable to connect. Please try again shortly.");
        } finally {
            setIsSubmitting(false);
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
                    setError("");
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
                        />
                    </div>

                    <button
                        type="submit"
                        className="new-project-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Creating..." : "Create project"}
                    </button>
                </form>
            </dialog>
        </>
    );
}
