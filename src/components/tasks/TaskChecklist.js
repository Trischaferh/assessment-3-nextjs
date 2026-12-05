"use client";

import { useEffect, useState } from "react";

const REFRESH_ATTEMPTS = 6;
const REFRESH_DELAY_MS = 400;

function isCompleted(value) {
    return value === true || value === 1 || value === "1";
}

async function fetchChecklistItems(taskId) {
    const response = await fetch(
        `/api/tasks/${encodeURIComponent(taskId)}`,
        { cache: "no-store" }
    );
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Unable to load the task checklist.");
    }

    const task = result?.data ?? result;
    return Array.isArray(task?.checklist_items) ? task.checklist_items : [];
}

async function waitForChecklistItems(taskId, isUpdated) {
    let items = [];

    for (let attempt = 0; attempt < REFRESH_ATTEMPTS; attempt += 1) {
        items = await fetchChecklistItems(taskId);

        if (isUpdated(items)) {
            return { items, confirmed: true };
        }

        if (attempt < REFRESH_ATTEMPTS - 1) {
            await new Promise((resolve) => setTimeout(resolve, REFRESH_DELAY_MS));
        }
    }

    return { items, confirmed: false };
}

async function sendChecklistRequest(url, options) {
    const response = await fetch(url, options);
    const result = response.status === 204 ? {} : await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Unable to save the checklist item.");
    }
}

export default function TaskChecklist({ taskId }) {
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [busyItemId, setBusyItemId] = useState(null);
    const [draftLabel, setDraftLabel] = useState("");
    const [editingItemId, setEditingItemId] = useState(null);
    const [editingLabel, setEditingLabel] = useState("");
    const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
    const [error, setError] = useState("");
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        let isCurrent = true;

        async function loadItems() {
            setIsLoading(true);
            setError("");

            try {
                const fetchedItems = await fetchChecklistItems(taskId);
                if (isCurrent) {
                    setItems(fetchedItems);
                }
            } catch (loadError) {
                if (isCurrent) {
                    setError(loadError.message);
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        }

        setItems([]);
        setDraftLabel("");
        setEditingItemId(null);
        setConfirmingDeleteId(null);
        loadItems();

        return () => {
            isCurrent = false;
        };
    }, [taskId]);

    const completedCount = items.filter((item) => isCompleted(item.completed)).length;
    const hasPendingMutation = isAdding || busyItemId !== null;

    async function refreshItems() {
        setIsLoading(true);
        setError("");
        setStatusMessage("");

        try {
            setItems(await fetchChecklistItems(taskId));
        } catch (loadError) {
            setError(loadError.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleAddItem(event) {
        event.preventDefault();
        const label = draftLabel.trim();

        if (!label) {
            return;
        }

        setIsAdding(true);
        setError("");
        setStatusMessage("");

        const existingIds = new Set(items.map((item) => String(item.id)));

        try {
            await sendChecklistRequest("/api/checklist-items", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    task_id: taskId,
                    label,
                    completed: false
                })
            });

            setDraftLabel("");
            const result = await waitForChecklistItems(
                taskId,
                (latestItems) => latestItems.some(
                    (item) =>
                        item.label === label &&
                        !existingIds.has(String(item.id))
                )
            );
            setItems(result.items);

            if (!result.confirmed) {
                setError("The item was accepted, but has not appeared yet. Refresh the checklist to check again.");
            } else {
                setStatusMessage("Checklist item added.");
            }
        } catch (requestError) {
            console.error("Unable to add checklist item:", requestError);
            setError(requestError.message || "Unable to add checklist item.");
        } finally {
            setIsAdding(false);
        }
    }

    async function updateItem(item, changes) {
        const itemId = String(item.id);
        const label = changes.label ?? item.label;
        const completed = changes.completed ?? isCompleted(item.completed);

        setBusyItemId(itemId);
        setError("");
        setStatusMessage("");

        try {
            await sendChecklistRequest(
                `/api/checklist-items/${encodeURIComponent(item.id)}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        task_id: taskId,
                        label,
                        completed
                    })
                }
            );

            const result = await waitForChecklistItems(
                taskId,
                (latestItems) => latestItems.some(
                    (latestItem) =>
                        String(latestItem.id) === itemId &&
                        latestItem.label === label &&
                        isCompleted(latestItem.completed) === completed
                )
            );
            setItems(result.items);

            if (!result.confirmed) {
                setError("The update was accepted, but has not appeared yet. Refresh the checklist to check again.");
                return false;
            }

            setStatusMessage("Checklist item updated.");
            return true;
        } catch (requestError) {
            console.error("Unable to update checklist item:", requestError);
            setError(requestError.message || "Unable to update checklist item.");
            return false;
        } finally {
            setBusyItemId(null);
        }
    }

    async function handleEditSubmit(event, item) {
        event.preventDefault();

        if (!editingLabel.trim()) {
            setError("Checklist item label is required.");
            return;
        }

        const saved = await updateItem(item, { label: editingLabel.trim() });
        if (saved) {
            setEditingItemId(null);
        }
    }

    async function handleDeleteItem(item) {
        const itemId = String(item.id);
        setBusyItemId(itemId);
        setError("");
        setStatusMessage("");

        try {
            await sendChecklistRequest(
                `/api/checklist-items/${encodeURIComponent(item.id)}`,
                { method: "DELETE" }
            );

            const result = await waitForChecklistItems(
                taskId,
                (latestItems) => !latestItems.some(
                    (latestItem) => String(latestItem.id) === itemId
                )
            );
            setItems(result.items);
            setConfirmingDeleteId(null);

            if (!result.confirmed) {
                setError("The deletion was accepted, but the item still appears. Refresh the checklist to check again.");
            } else {
                setStatusMessage("Checklist item deleted.");
            }
        } catch (requestError) {
            console.error("Unable to delete checklist item:", requestError);
            setError(requestError.message || "Unable to delete checklist item.");
        } finally {
            setBusyItemId(null);
        }
    }

    return (
        <section className="task-detail-section task-checklist-section">
            <div className="task-checklist-heading">
                <h3>Checklist</h3>
                <span className="small text-secondary" aria-live="polite">
                    {completedCount} of {items.length} complete
                </span>
            </div>

            {error && (
                <p className="text-danger" role="alert">
                    {error}
                </p>
            )}
            {statusMessage && (
                <p className="text-success" role="status">
                    {statusMessage}
                </p>
            )}

            {isLoading ? (
                <p className="text-secondary" role="status">
                    Loading checklist...
                </p>
            ) : items.length === 0 ? (
                <p className="text-secondary">No checklist items yet.</p>
            ) : (
                <ul className="task-checklist-list">
                    {items.map((item) => {
                        const itemId = String(item.id);
                        const isBusy = busyItemId === itemId;

                        return (
                            <li key={item.id} className="task-checklist-item">
                                {editingItemId === itemId ? (
                                    <form
                                        className="task-checklist-edit-form"
                                        onSubmit={(event) => handleEditSubmit(event, item)}
                                    >
                                        <input
                                            className="form-control"
                                            aria-label="Checklist item label"
                                            value={editingLabel}
                                            onChange={(event) => setEditingLabel(event.target.value)}
                                            maxLength={255}
                                            autoFocus
                                            disabled={isBusy || isAdding}
                                        />
                                        <button
                                            type="submit"
                                            className="btn btn-primary btn-sm"
                                            disabled={isBusy || isAdding || !editingLabel.trim()}
                                        >
                                            {isBusy ? "Saving..." : "Save"}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary btn-sm"
                                            onClick={() => setEditingItemId(null)}
                                            disabled={isBusy || isAdding}
                                        >
                                            Cancel
                                        </button>
                                    </form>
                                ) : (
                                    <>
                                        <label
                                            className={`task-checklist-label ${isCompleted(item.completed) ? "is-complete" : ""}`}
                                            htmlFor={`checklist-item-${itemId}`}
                                        >
                                            <input
                                                id={`checklist-item-${itemId}`}
                                                type="checkbox"
                                                checked={isCompleted(item.completed)}
                                                onChange={(event) => updateItem(item, {
                                                    completed: event.target.checked
                                                })}
                                                disabled={hasPendingMutation}
                                            />
                                            <span>{item.label}</span>
                                        </label>

                                        {confirmingDeleteId === itemId ? (
                                            <div className="task-checklist-actions">
                                                <span className="small">Delete this item?</span>
                                                <button
                                                    type="button"
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleDeleteItem(item)}
                                                    disabled={isBusy || isAdding}
                                                >
                                                    {isBusy ? "Deleting..." : "Confirm"}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => setConfirmingDeleteId(null)}
                                                    disabled={isBusy || isAdding}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="task-checklist-actions">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => {
                                                        setEditingItemId(itemId);
                                                        setEditingLabel(item.label);
                                                        setError("");
                                                        setStatusMessage("");
                                                    }}
                                                    disabled={hasPendingMutation}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => setConfirmingDeleteId(itemId)}
                                                    disabled={hasPendingMutation}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            <form className="task-checklist-add-form" onSubmit={handleAddItem}>
                <label htmlFor="new-checklist-item" className="form-label">
                    Add an item
                </label>
                <div className="task-checklist-add-controls">
                    <input
                        id="new-checklist-item"
                        className="form-control"
                        value={draftLabel}
                        onChange={(event) => setDraftLabel(event.target.value)}
                        maxLength={255}
                        placeholder="What needs to be done?"
                        disabled={isLoading || hasPendingMutation}
                        required
                    />
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading || hasPendingMutation || !draftLabel.trim()}
                    >
                        {isAdding ? "Adding..." : "Add"}
                    </button>
                </div>
            </form>

            {!isLoading && (
                <button
                    type="button"
                    className="task-checklist-refresh"
                    onClick={refreshItems}
                    disabled={hasPendingMutation}
                >
                    Refresh checklist
                </button>
            )}
        </section>
    );
}
