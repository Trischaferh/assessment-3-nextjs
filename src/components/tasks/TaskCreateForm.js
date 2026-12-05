"use client";

import { useRef, useState } from "react";

function getTaskFromResponse(result) {
    const pending = [result];

    while (pending.length > 0) {
        const candidate = pending.shift();

        if (!candidate || typeof candidate !== "object") {
            continue;
        }

        if (!Array.isArray(candidate) && candidate.id != null) {
            return candidate;
        }

        pending.push(...Object.values(candidate));
    }

    return {};
}

export default function TaskCreateForm({ projects, onTaskCreated }) {
    const dialogRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [projectId, setProjectId] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        const submittedName = name.trim();
        const submittedDescription = description.trim();

        try {
            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: submittedName,
                    description: submittedDescription,
                    project_id: projectId,
                    due_date: dueDate
                })
            });
            const result = response.status === 204 ? {} : await response.json();

            if (!response.ok) {
                setError(result.message || "Unable to create task.");
                return;
            }

            const createdTask = getTaskFromResponse(result);
            const selectedProject = projects.find(
                (project) => String(project.id) === String(projectId)
            );
            onTaskCreated({
                ...createdTask,
                name: createdTask.name || submittedName,
                description: createdTask.description || submittedDescription,
                project: createdTask.project || selectedProject,
                project_id: createdTask.project_id || projectId,
                status: createdTask.status || "todo",
                due_date: createdTask.due_date || dueDate || null
            });
            setName("");
            setDescription("");
            setProjectId("");
            setDueDate("");
            dialogRef.current?.close();
        } catch (requestError) {
            console.error("Unable to create task:", requestError);
            setError(requestError.message || "Unable to connect. Please try again shortly.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <>
            <button
                type="button"
                className="new-task-button"
                aria-expanded={isOpen}
                aria-haspopup="dialog"
                disabled={projects.length === 0}
                title={projects.length === 0 ? "Create a project first" : "Create a task"}
                onClick={() => {
                    setError("");
                    dialogRef.current?.showModal();
                    setIsOpen(true);
                }}
            >
                + New Task
            </button>
            {projects.length === 0 && (
                <span className="small text-secondary ms-2">
                    Create a project first to add tasks.
                </span>
            )}

            <dialog
                ref={dialogRef}
                className="task-create-dialog"
                aria-labelledby="task-create-title"
                onClose={() => setIsOpen(false)}
            >
                <form
                    className="task-create-form"
                    autoComplete="off"
                    onSubmit={handleSubmit}
                >
                    <div className="d-flex align-items-center justify-content-between mb-3">
                        <h2 id="task-create-title">Create a task</h2>
                        <button
                            type="button"
                            className="task-create-close"
                            aria-label="Close dialog"
                            disabled={isSubmitting}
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
                        <label htmlFor="new-task-name" className="form-label">
                            Task name
                        </label>
                        <input
                            id="new-task-name"
                            name="task-name"
                            className="form-control"
                            type="text"
                            autoComplete="off"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={255}
                            required
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="new-task-project" className="form-label">
                            Project
                        </label>
                        <select
                            id="new-task-project"
                            className="form-select"
                            value={projectId}
                            onChange={(event) => setProjectId(event.target.value)}
                            required
                            disabled={isSubmitting}
                        >
                            <option value="">Select a project</option>
                            {projects.map((project) => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="new-task-description" className="form-label">
                            Description
                        </label>
                        <textarea
                            id="new-task-description"
                            className="form-control"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            rows={3}
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="new-task-due-date" className="form-label">
                            Due date
                        </label>
                        <input
                            id="new-task-due-date"
                            className="form-control"
                            type="date"
                            value={dueDate}
                            onChange={(event) => setDueDate(event.target.value)}
                            disabled={isSubmitting}
                        />
                    </div>

                    <button
                        type="submit"
                        className="new-task-button"
                        disabled={isSubmitting || !projectId}
                    >
                        {isSubmitting ? "Creating..." : "Create task"}
                    </button>
                </form>
            </dialog>
        </>
    );
}
