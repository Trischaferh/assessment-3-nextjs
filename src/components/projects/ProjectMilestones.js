"use client";

import { useRef, useState } from "react";

function getMilestonesFromResponse(result) {
    const candidates = [
        result?.data?.data,
        result?.data,
        result?.milestones,
        result
    ];

    return candidates.find(Array.isArray) || null;
}

function getResponseMessage(result, fallback) {
    return result?.message || result?.data?.message || fallback;
}

export default function ProjectMilestones({
    milestones = [],
    setMilestones,
    projectId,
    workspaceId,
    formatDate
}) {
    const createDialogRef = useRef(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [createError, setCreateError] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const [syncMessage, setSyncMessage] = useState("");
    const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    const sortedMilestones = [...milestones].sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;

        return a.due_date.localeCompare(b.due_date);
    });

    async function syncCreatedMilestone(optimisticId, submitted, existingIds) {
        for (let attempt = 0; attempt < 4; attempt += 1) {
            if (attempt > 0) {
                await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
            }

            try {
                const response = await fetch(
                    `/api/milestones?project_id=${encodeURIComponent(projectId)}`,
                    { cache: "no-store" }
                );
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(getResponseMessage(result, "Unable to refresh milestones."));
                }

                const latestMilestones = getMilestonesFromResponse(result);

                if (!latestMilestones) {
                    throw new Error("The milestone list response was invalid.");
                }

                const savedMilestone = latestMilestones.find((milestone) => (
                    !existingIds.has(String(milestone.id)) &&
                    milestone.title === submitted.title &&
                    String(milestone.due_date || "").slice(0, 10) === submitted.dueDate
                ));

                if (savedMilestone) {
                    setMilestones(latestMilestones);
                    setSyncMessage("");
                    return;
                }
            } catch (error) {
                console.error("Unable to confirm created milestone:", error);
            }
        }

        setSyncMessage(
            "The milestone was accepted and is shown here while the server finishes processing."
        );
        setMilestones((currentMilestones) => currentMilestones.map((milestone) => (
            milestone.id === optimisticId
                ? { ...milestone, pending: true }
                : milestone
        )));
    }

    async function handleCreate(event) {
        event.preventDefault();
        setCreateError("");
        setIsCreating(true);

        const submitted = {
            title: title.trim(),
            description: description.trim(),
            dueDate
        };
        const existingIds = new Set(milestones.map((milestone) => String(milestone.id)));

        try {
            const response = await fetch("/api/milestones", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    project_id: projectId,
                    workspace_id: workspaceId,
                    title: submitted.title,
                    description: submitted.description,
                    due_date: submitted.dueDate,
                    completed_at: null
                })
            });
            const result = response.status === 204 ? {} : await response.json();

            if (!response.ok) {
                setCreateError(getResponseMessage(result, "Unable to create milestone."));
                return;
            }

            const optimisticId = `pending-${Date.now()}`;
            setMilestones((currentMilestones) => [
                {
                    id: optimisticId,
                    title: submitted.title,
                    description: submitted.description,
                    due_date: submitted.dueDate || null,
                    completed_at: null,
                    project: { id: projectId },
                    pending: true
                },
                ...currentMilestones
            ]);
            setTitle("");
            setDescription("");
            setDueDate("");
            setSyncMessage("Milestone accepted. Syncing with the server...");
            createDialogRef.current?.close();
            void syncCreatedMilestone(optimisticId, submitted, existingIds);
        } catch (error) {
            console.error("Unable to create milestone:", error);
            setCreateError(error.message || "Unable to connect. Please try again.");
        } finally {
            setIsCreating(false);
        }
    }

    async function handleDelete(milestone) {
        setDeleteError("");
        setDeletingId(milestone.id);

        try {
            const response = await fetch(
                `/api/milestones/${encodeURIComponent(milestone.id)}`,
                { method: "DELETE" }
            );
            const result = response.status === 204 ? {} : await response.json();

            if (!response.ok) {
                setDeleteError(getResponseMessage(result, "Unable to delete milestone."));
                return;
            }

            setMilestones((currentMilestones) => currentMilestones.filter(
                (item) => String(item.id) !== String(milestone.id)
            ));
            setConfirmingDeleteId(null);
        } catch (error) {
            console.error("Unable to delete milestone:", error);
            setDeleteError("Unable to connect. Please try deleting the milestone again.");
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <section aria-labelledby="milestones-heading">
            <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                <h2 id="milestones-heading" className="h5 mb-0">
                    Project Milestones
                </h2>

                <div className="d-flex align-items-center gap-3">
                    <span className="text-secondary small">
                        {milestones.length} {milestones.length === 1 ? "milestone" : "milestones"}
                    </span>
                    <button
                        type="button"
                        className="new-project-button"
                        onClick={() => {
                            setCreateError("");
                            createDialogRef.current?.showModal();
                        }}
                        disabled={!workspaceId}
                        title={!workspaceId ? "Project workspace information is unavailable" : undefined}
                    >
                        + Add milestone
                    </button>
                </div>
            </div>

            {!workspaceId && (
                <p className="text-danger small" role="status">
                    Workspace information is unavailable, so milestones cannot be added right now.
                </p>
            )}

            {syncMessage && (
                <p className="alert alert-info" role="status">
                    {syncMessage}
                </p>
            )}

            {sortedMilestones.length === 0 ? (
                <div className="app-card p-4 text-center">
                    <p className="text-secondary mb-0">
                        No milestones have been added to this project yet.
                    </p>
                </div>
            ) : (
                <ul className="list-unstyled mb-0">
                    {sortedMilestones.map((milestone) => {
                        const isCompleted = Boolean(milestone.completed_at);
                        const isPending = Boolean(milestone.pending);
                        const isConfirmingDelete = String(confirmingDeleteId) === String(milestone.id);

                        return (
                            <li key={milestone.id} className="app-card p-3 mb-3">
                                <div className="d-flex justify-content-between align-items-start gap-3">
                                    <div className="min-w-0">
                                        <h3 className="h6 mb-2">
                                            {milestone.title}
                                        </h3>

                                        <p className="text-secondary small mb-2">
                                            {milestone.description || "No description available."}
                                        </p>

                                        <p className="small text-secondary mb-0">
                                            Due: {formatDate(milestone.due_date)}
                                        </p>
                                    </div>

                                    <div className="milestone-actions">
                                        <span
                                            className={`badge flex-shrink-0 ${isPending
                                                ? "text-bg-secondary"
                                                : isCompleted
                                                    ? "text-bg-success"
                                                    : "text-bg-primary"
                                                }`}
                                        >
                                            {isPending ? "Saving" : isCompleted ? "Completed" : "Upcoming"}
                                        </span>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() => {
                                                setDeleteError("");
                                                setConfirmingDeleteId(milestone.id);
                                            }}
                                            disabled={isPending || deletingId != null}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                {isConfirmingDelete && (
                                    <div className="milestone-delete-confirmation mt-3">
                                        <p>
                                            Delete <strong>{milestone.title}</strong>? This action cannot be undone.
                                        </p>
                                        {deleteError && (
                                            <p className="text-danger" role="alert">
                                                {deleteError}
                                            </p>
                                        )}
                                        <div className="d-flex justify-content-end gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary btn-sm"
                                                onClick={() => {
                                                    setConfirmingDeleteId(null);
                                                    setDeleteError("");
                                                }}
                                                disabled={deletingId != null}
                                            >
                                                Keep milestone
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(milestone)}
                                                disabled={deletingId != null}
                                            >
                                                {deletingId != null ? "Deleting..." : "Delete milestone"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            <dialog
                ref={createDialogRef}
                className="project-dialog milestone-create-dialog"
                aria-labelledby="milestone-create-title"
                onClose={() => setCreateError("")}
            >
                <form className="project-dialog-form" onSubmit={handleCreate}>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                        <h2 id="milestone-create-title">Add a milestone</h2>
                        <button
                            type="button"
                            className="project-dialog-close"
                            aria-label="Close dialog"
                            disabled={isCreating}
                            onClick={() => createDialogRef.current?.close()}
                        >
                            ×
                        </button>
                    </div>

                    {createError && (
                        <div className="alert alert-danger" role="alert">
                            {createError}
                        </div>
                    )}

                    <div className="mb-3">
                        <label htmlFor="milestone-title" className="form-label">
                            Title
                        </label>
                        <input
                            id="milestone-title"
                            className="form-control"
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            maxLength={255}
                            required
                            disabled={isCreating}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="milestone-description" className="form-label">
                            Description
                        </label>
                        <textarea
                            id="milestone-description"
                            className="form-control"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            rows={3}
                            disabled={isCreating}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="milestone-due-date" className="form-label">
                            Due date
                        </label>
                        <input
                            id="milestone-due-date"
                            className="form-control"
                            type="date"
                            value={dueDate}
                            onChange={(event) => setDueDate(event.target.value)}
                            disabled={isCreating}
                        />
                    </div>

                    <button
                        type="submit"
                        className="new-project-button"
                        disabled={isCreating || !title.trim()}
                    >
                        {isCreating ? "Adding..." : "Add milestone"}
                    </button>
                </form>
            </dialog>
        </section>
    );
}
