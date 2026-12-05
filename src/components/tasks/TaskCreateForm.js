"use client";

import { useRef, useState } from "react";

function getTaskFromResponse(result) {
    return (
        result?.task ??
        result?.data?.task ??
        result?.data?.data ??
        result?.data ??
        result
    );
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
    const [acceptedSignature, setAcceptedSignature] = useState("");
    const currentSignature = JSON.stringify([
        name.trim(),
        description.trim(),
        projectId,
        dueDate
    ]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        const submittedName = name.trim();
        const submittedDescription = description.trim();
        let creationSucceeded = false;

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

            creationSucceeded = true;
            setAcceptedSignature(JSON.stringify([
                submittedName,
                submittedDescription,
                projectId,
                dueDate
            ]));

            const createdTask = getTaskFromResponse(result);
            let savedTask = null;

            if (createdTask?.id != null) {
                const taskResponse = await fetch(
                    `/api/tasks/${encodeURIComponent(createdTask.id)}`,
                    { cache: "no-store" }
                );

                if (taskResponse.ok) {
                    const taskResult = await taskResponse.json();
                    const fetchedTask = getTaskFromResponse(taskResult);

                    if (String(fetchedTask?.id) === String(createdTask.id)) {
                        savedTask = fetchedTask;
                    }
                }
            }

            if (!savedTask) {
                const tasksResponse = await fetch("/api/tasks", {
                    cache: "no-store"
                });
                const tasksResult = await tasksResponse.json();
                const latestTasks = tasksResult.data;

                if (!tasksResponse.ok || !Array.isArray(latestTasks)) {
                    throw new Error("Unable to refresh the task list.");
                }

                savedTask = latestTasks.find((task) => (
                    (createdTask?.id != null &&
                        String(task.id) === String(createdTask.id)) ||
                    (
                        task.name === submittedName &&
                        String(task.project?.id ?? task.project_id) === String(projectId) &&
                        String(task.due_date || "").slice(0, 10) === dueDate
                    )
                ));
            }

            if (!savedTask?.id) {
                setError("The API accepted the request, but the saved task could not be retrieved.");
                return;
            }

            const selectedProject = projects.find(
                (project) => String(project.id) === String(projectId)
            );
            onTaskCreated({
                ...savedTask,
                name: savedTask.name || submittedName,
                description: savedTask.description || submittedDescription,
                project: savedTask.project || selectedProject,
                project_id: savedTask.project_id || projectId,
                status: savedTask.status || "todo",
                due_date: savedTask.due_date || dueDate || null
            });
            setName("");
            setDescription("");
            setProjectId("");
            setDueDate("");
            setAcceptedSignature("");
            dialogRef.current?.close();
        } catch (requestError) {
            console.error("Unable to create or refresh tasks:", requestError);
            setError(
                creationSucceeded
                    ? "The task was created, but the task list could not be updated."
                    : requestError.message || "Unable to connect. Please try again shortly."
            );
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
                        disabled={isSubmitting || !projectId || acceptedSignature === currentSignature}
                    >
                        {isSubmitting
                            ? "Creating..."
                            : acceptedSignature === currentSignature
                                ? "Task already submitted"
                                : "Create task"}
                    </button>
                </form>
            </dialog>
        </>
    );
}
