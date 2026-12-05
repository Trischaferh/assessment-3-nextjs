
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TaskFilters from "./TaskFilters";
import TaskTabs from "./TaskTabs";
import TaskCreateForm from "./TaskCreateForm";
import TaskChecklist from "./TaskChecklist";

/* =========================
   Task List Client
========================= */

const COMMENTS_PER_PAGE = 5;

function getTasksFromResponse(result) {
    const pending = [result];

    while (pending.length > 0) {
        const candidate = pending.shift();

        if (Array.isArray(candidate)) {
            return candidate;
        }

        if (candidate && typeof candidate === "object") {
            pending.push(...Object.values(candidate));
        }
    }

    return null;
}

export default function TaskListClient({
    initialTasks = [],
    initialProjects = [],
    initialUsers = []
}) {
    const [tasks, setTasks] = useState(initialTasks);
    const router = useRouter();
    const [taskRefreshError, setTaskRefreshError] = useState("");

    // Task filter state
    const [selectedProject, setSelectedProject] = useState("all");
    const [selectedAssignee, setSelectedAssignee] = useState("all");
    const [sortBy, setSortBy] = useState("due-date");
    const [activeStatus, setActiveStatus] = useState("all");

    // Task modal state
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [isEditingTask, setIsEditingTask] = useState(false);
    const [editTaskName, setEditTaskName] = useState("");
    const [editTaskDescription, setEditTaskDescription] = useState("");
    const [editTaskProjectId, setEditTaskProjectId] = useState("");
    const [editTaskAssigneeId, setEditTaskAssigneeId] = useState("");
    const [editTaskDueDate, setEditTaskDueDate] = useState("");
    const [taskEditSubmitting, setTaskEditSubmitting] = useState(false);
    const [taskEditError, setTaskEditError] = useState("");

    // Comment state
    const [taskComments, setTaskComments] = useState([]);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentsError, setCommentsError] = useState("");
    const [commentsPage, setCommentsPage] = useState(1);

    const [commentContent, setCommentContent] = useState("");
    const [commentSubmitting, setCommentSubmitting] = useState(false);
    const [commentError, setCommentError] = useState("");
    const [commentSuccess, setCommentSuccess] = useState("");
    const [statusUpdating, setStatusUpdating] = useState(false);
    const [statusError, setStatusError] = useState("");
    const [deleteSubmitting, setDeleteSubmitting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const dialogRef = useRef(null);
    const deleteDialogRef = useRef(null);
    const commentsSectionRef = useRef(null);

    const selectedTask = tasks.find(
        (task) => task.id === selectedTaskId
    );

    useEffect(() => {
        setTasks(initialTasks);
    }, [initialTasks]);

    // Build unique project options from task data
    const projects = initialProjects
        .map((project) => ({ id: project.id, name: project.name }))
        .sort((a, b) => a.name.localeCompare(b.name));

    // Build unique assignee options from task data
    const assignees = Array.from(
        new Map(
            tasks
                .filter((task) => task.assigned_to?.id)
                .map((task) => [
                    task.assigned_to.id,
                    {
                        id: task.assigned_to.id,
                        name: task.assigned_to.name
                    }
                ])
        ).values()
    ).sort((a, b) => a.name.localeCompare(b.name));

    const availableAssignees = Array.from(
        new Map(
            [
                ...initialUsers
                    .filter((user) => user.id != null)
                    .map((user) => [
                        String(user.id),
                        { id: user.id, name: user.name }
                    ]),
                ...tasks
                    .filter((task) => task.assigned_to?.id)
                    .map((task) => [
                        String(task.assigned_to.id),
                        {
                            id: task.assigned_to.id,
                            name: task.assigned_to.name
                        }
                    ])
            ]
        ).values()
    ).sort((a, b) => a.name.localeCompare(b.name));

    // Apply all selected filters
    const filteredTasks = tasks.filter((task) => {
        if (activeStatus === "overdue" && !isTaskOverdue(task)) {
            return false;
        }

        if (
            selectedProject !== "all" &&
            String(task.project?.id) !== selectedProject
        ) {
            return false;
        }

        if (
            selectedAssignee !== "all" &&
            String(task.assigned_to?.id) !== selectedAssignee
        ) {
            return false;
        }

        if (
            activeStatus !== "all" &&
            activeStatus !== "overdue" &&
            task.status !== activeStatus
        ) {
            return false;
        }

        return true;
    });

    // Sort the filtered tasks
    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (sortBy === "task-name") {
            return (a.name || "").localeCompare(b.name || "");
        }

        // Tasks without due dates appear last
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;

        return a.due_date.localeCompare(b.due_date);
    });

    // Calculate comment pagination
    const totalCommentPages = Math.ceil(
        taskComments.length / COMMENTS_PER_PAGE
    );

    const startIndex = (commentsPage - 1) * COMMENTS_PER_PAGE;

    const currentComments = taskComments.slice(
        startIndex,
        startIndex + COMMENTS_PER_PAGE
    );

    // Open the modal when a task is selected
    useEffect(() => {
        if (
            selectedTaskId &&
            dialogRef.current &&
            !dialogRef.current.open
        ) {
            dialogRef.current.showModal();
        }
    }, [selectedTaskId]);

    // Retrieve comments for the selected task
    useEffect(() => {
        if (!selectedTaskId) {
            setTaskComments([]);
            return;
        }

        setStatusError("");
        setDeleteError("");

        const controller = new AbortController();

        async function fetchTaskComments() {
            setTaskComments([]);
            setCommentsError("");
            setCommentError("");
            setCommentSuccess("");
            setCommentContent("");
            setCommentsPage(1);
            setCommentsLoading(true);

            try {
                const response = await fetch(
                    `/api/tasks/${selectedTaskId}/comments`,
                    {
                        signal: controller.signal,
                        cache: "no-store"
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to retrieve task comments.");
                }

                const result = await response.json();

                const fetchedComments = Array.isArray(result)
                    ? result
                    : result.data || [];

                if (!controller.signal.aborted) {
                    setTaskComments(fetchedComments);
                }

            } catch (error) {
                if (error.name !== "AbortError") {
                    setCommentsError(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCommentsLoading(false);
                }
            }
        }

        fetchTaskComments();

        return () => controller.abort();

    }, [selectedTaskId]);

    // Scroll to comments after a successful submission
    useEffect(() => {
        if (commentSuccess) {
            commentsSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [commentSuccess]);

    // Close the task modal
    function closeModal() {
        deleteDialogRef.current?.close();
        dialogRef.current?.close();
        setSelectedTaskId(null);
        setIsEditingTask(false);
        setTaskEditError("");
    }

    function openDeleteConfirmation() {
        setDeleteError("");
        deleteDialogRef.current?.showModal();
    }

    function startTaskEdit() {
        if (!selectedTask) {
            return;
        }

        setEditTaskName(selectedTask.name || "");
        setEditTaskDescription(selectedTask.description || "");
        setEditTaskProjectId(String(
            selectedTask.project?.id ?? selectedTask.project_id ?? ""
        ));
        setEditTaskAssigneeId(String(
            selectedTask.assigned_to?.id ?? selectedTask.assigned_to_id ?? ""
        ));
        setEditTaskDueDate(selectedTask.due_date?.slice(0, 10) || "");
        setTaskEditError("");
        setIsEditingTask(true);
    }

    async function handleUpdateTask(event) {
        event.preventDefault();

        if (!selectedTaskId || !selectedTask) {
            return;
        }

        const name = editTaskName.trim();
        if (!name || !editTaskProjectId) {
            setTaskEditError("Task name and project are required.");
            return;
        }

        setTaskEditError("");
        setTaskEditSubmitting(true);

        try {
            const response = await fetch(
                `/api/tasks/${encodeURIComponent(selectedTaskId)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        description: editTaskDescription.trim(),
                        project_id: editTaskProjectId,
                        assigned_to_id: editTaskAssigneeId || null,
                        due_date: editTaskDueDate || null,
                        status: selectedTask.status
                    })
                }
            );
            const result = response.status === 204 ? {} : await response.json();

            if (!response.ok) {
                setTaskEditError(result.message || "Unable to update task details.");
                return;
            }

            const updatedProject = projects.find(
                (project) => String(project.id) === String(editTaskProjectId)
            );
            const updatedAssignee = availableAssignees.find(
                (assignee) => String(assignee.id) === String(editTaskAssigneeId)
            );

            setTasks((currentTasks) => currentTasks.map((task) => (
                String(task.id) === String(selectedTaskId)
                    ? {
                        ...task,
                        name,
                        description: editTaskDescription.trim(),
                        project: updatedProject || null,
                        project_id: editTaskProjectId,
                        assigned_to: updatedAssignee || null,
                        assigned_to_id: editTaskAssigneeId || null,
                        due_date: editTaskDueDate || null
                    }
                    : task
            )));
            setIsEditingTask(false);
        } catch (error) {
            console.error("Unable to update task details:", error);
            setTaskEditError(
                "Unable to connect. Please try updating the task details again."
            );
        } finally {
            setTaskEditSubmitting(false);
        }
    }

    async function handleTaskCreated(createdTask) {
        setTaskRefreshError("");
        if (createdTask.id != null) {
            setTasks((currentTasks) => [
                createdTask,
                ...currentTasks.filter((task) => String(task.id) !== String(createdTask.id))
            ]);
        } else {
            try {
                const response = await fetch("/api/tasks", { cache: "no-store" });
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Unable to refresh the task list.");
                }

                const latestTasks = getTasksFromResponse(result);

                if (!latestTasks) {
                    throw new Error("The task list response was invalid.");
                }

                setTasks(latestTasks);
            } catch (error) {
                console.error("Unable to refresh tasks after creation:", error);
                setTaskRefreshError(
                    "The task was created, but the task list could not be refreshed."
                );
                router.refresh();
            }
        }
        setSelectedProject("all");
        setSelectedAssignee("all");
        setActiveStatus("all");
    }

    async function handleDeleteTask() {
        if (!selectedTaskId) {
            return;
        }

        const taskId = selectedTaskId;
        setDeleteError("");
        setDeleteSubmitting(true);

        try {
            const response = await fetch(
                `/api/tasks/${encodeURIComponent(taskId)}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                const result = await response.json().catch(() => ({}));
                setDeleteError(result.message || "Unable to delete task.");
                return;
            }

            setTasks((currentTasks) => currentTasks.filter(
                (task) => String(task.id) !== String(taskId)
            ));
            closeModal();
        } catch (error) {
            console.error("Unable to delete task:", error);
            setDeleteError("Unable to connect. Please try deleting the task again.");
        } finally {
            setDeleteSubmitting(false);
        }
    }

    // Add a comment to the selected task
    async function handleAddComment(event) {
        event.preventDefault();

        if (!commentContent.trim() || !selectedTaskId) {
            return;
        }

        setCommentSubmitting(true);
        setCommentError("");
        setCommentSuccess("");

        try {
            const response = await fetch(
                `/api/tasks/${selectedTaskId}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        content: commentContent
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to add comment."
                );
            }

            setCommentContent("");
            setCommentsLoading(true);

            // Refresh comments after successful submission
            try {
                const commentsResponse = await fetch(
                    `/api/tasks/${selectedTaskId}/comments`,
                    { cache: "no-store" }
                );

                if (!commentsResponse.ok) {
                    throw new Error();
                }

                const commentsResult = await commentsResponse.json();

                const fetchedComments = Array.isArray(commentsResult)
                    ? commentsResult
                    : commentsResult.data || [];

                setTaskComments(fetchedComments);
                setCommentsPage(1);
                setCommentSuccess("Comment added successfully.");

            } catch {
                setCommentsError(
                    "Comment was added, but the comments could not be refreshed. Please reopen the task."
                );
                setCommentSuccess("Comment added successfully.");
            } finally {
                setCommentsLoading(false);
            }

        } catch (error) {
            setCommentError(error.message);
        } finally {
            setCommentSubmitting(false);
        }
    }

    async function handleStatusChange(event) {
        const newStatus = event.target.value;

        if (!selectedTaskId || !selectedTask) {
            return;
        }

        setStatusError("");
        setStatusUpdating(true);

        try {
            const response = await fetch(
                `/api/tasks/${encodeURIComponent(selectedTaskId)}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: selectedTask.name,
                        description: selectedTask.description || "",
                        project_id: selectedTask.project?.id ?? selectedTask.project_id ?? null,
                        assigned_to_id: selectedTask.assigned_to?.id ?? selectedTask.assigned_to_id ?? null,
                        due_date: selectedTask.due_date || null,
                        status: newStatus
                    })
                }
            );
            const result = response.status === 204 ? {} : await response.json();

            if (!response.ok) {
                setStatusError(result.message || "Unable to update task status.");
                return;
            }

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    String(task.id) === String(selectedTaskId)
                        ? { ...task, status: newStatus }
                        : task
                )
            );
        } catch (error) {
            console.error("Unable to update task status:", error);
            setStatusError("Unable to connect. Please try updating the task status again.");
        } finally {
            setStatusUpdating(false);
        }
    }

    // Format task due dates
    function formatDate(date) {
        if (!date) return "No due date";

        return new Intl.DateTimeFormat("en-AU", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
    }

    // Convert API status values into readable labels
    function formatStatus(status) {
        const statusLabels = {
            todo: "To Do",
            in_progress: "In Progress",
            done: "Completed"
        };

        return statusLabels[status] || status;
    }

    function isTaskOverdue(task) {
        if (
            !task.due_date ||
            task.status === "done" ||
            task.status === "completed"
        ) {
            return false;
        }

        const now = new Date();
        const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");

        return String(task.due_date).slice(0, 10) < today;
    }

    return (
        <>
            <div className="d-flex justify-content-end mb-3">
                <TaskCreateForm
                    projects={projects}
                    onTaskCreated={handleTaskCreated}
                />
            </div>

            {taskRefreshError && (
                <p className="alert alert-warning" role="status">
                    {taskRefreshError}
                </p>
            )}

            {/* Task Filters */}
            <TaskFilters
                projects={projects}
                assignees={assignees}
                selectedProject={selectedProject}
                setSelectedProject={setSelectedProject}
                selectedAssignee={selectedAssignee}
                setSelectedAssignee={setSelectedAssignee}
                sortBy={sortBy}
                setSortBy={setSortBy}
            />

            {/* Task Status Tabs */}
            <TaskTabs
                activeStatus={activeStatus}
                setActiveStatus={setActiveStatus}
            />

            {/* Task Table */}
            <section
                className="app-card task-list"
                aria-label="Task list"
            >
                <div className="table-responsive task-table-desktop">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th scope="col">Task</th>
                                <th scope="col">Project</th>
                                <th scope="col">Assignee</th>
                                <th scope="col">Due Date</th>
                                <th scope="col">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {sortedTasks.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="text-center text-secondary py-4"
                                    >
                                        No tasks match these filters.
                                    </td>
                                </tr>
                            ) : (
                                sortedTasks.map((task) => (
                                    <tr
                                        key={task.id}
                                        className="task-list-row"
                                    >
                                        <td>
                                            <button
                                                type="button"
                                                className="task-name task-name-button"
                                                onClick={() => setSelectedTaskId(task.id)}
                                            >
                                                {task.name}
                                            </button>
                                        </td>

                                        <td>
                                            {task.project?.name || "Unassigned"}
                                        </td>

                                        <td>
                                            {task.assigned_to?.name || "Unassigned"}
                                        </td>

                                        <td>{formatDate(task.due_date)}</td>

                                        <td>
                                            <span className={`task-status task-status--${task.status}`}>
                                                {formatStatus(task.status)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="task-mobile-list" aria-label="Task list">
                    {sortedTasks.length === 0 ? (
                        <p className="task-mobile-empty">
                            No tasks match these filters.
                        </p>
                    ) : (
                        sortedTasks.map((task) => (
                            <article className="task-mobile-card" key={task.id}>
                                <div className="task-mobile-header">
                                    <button
                                        type="button"
                                        className="task-name task-name-button"
                                        onClick={() => setSelectedTaskId(task.id)}
                                    >
                                        {task.name}
                                    </button>
                                    <span className={`task-status task-status--${task.status}`}>
                                        {formatStatus(task.status)}
                                    </span>
                                </div>

                                <dl className="task-mobile-details">
                                    <div>
                                        <dt>Project</dt>
                                        <dd>{task.project?.name || "Unassigned"}</dd>
                                    </div>
                                    <div>
                                        <dt>Assignee</dt>
                                        <dd>{task.assigned_to?.name || "Unassigned"}</dd>
                                    </div>
                                    <div>
                                        <dt>Due date</dt>
                                        <dd>{formatDate(task.due_date)}</dd>
                                    </div>
                                </dl>
                            </article>
                        ))
                    )}
                </div>
            </section>

            {/* Task Detail Modal */}
            <dialog
                key={selectedTaskId}
                ref={dialogRef}
                className="task-detail-modal"
                aria-labelledby="task-modal-title"
                onClose={() => {
                    setSelectedTaskId(null);
                    setIsEditingTask(false);
                    setTaskEditError("");
                }}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeModal();
                    }
                }}
            >
                {selectedTask && (
                    <div className="task-detail-content">

                        {/* Modal Header */}
                        <div className="task-detail-header">
                            <div>
                                <h2 id="task-modal-title">
                                    {selectedTask.name}
                                </h2>

                                <span className={`task-status task-status--${selectedTask.status}`}>
                                    {formatStatus(selectedTask.status)}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="task-modal-close"
                                aria-label="Close task details"
                                onClick={closeModal}
                                disabled={deleteSubmitting || taskEditSubmitting}
                            >
                                ×
                            </button>
                        </div>

                        {/* Task Status */}
                        <div className="task-detail-section task-status-section">
                            <label htmlFor="task-status-select">
                                Status
                            </label>

                            <div className="task-status-controls">
                                <select
                                    id="task-status-select"
                                    className="form-select"
                                    value={selectedTask.status}
                                    onChange={handleStatusChange}
                                    disabled={statusUpdating || isEditingTask || taskEditSubmitting}
                                >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="done">Completed</option>
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-outline-danger"
                                    onClick={openDeleteConfirmation}
                                    disabled={deleteSubmitting || isEditingTask || taskEditSubmitting}
                                >
                                    Delete task
                                </button>
                            </div>

                            {statusError && (
                                <p className="text-danger mt-2 mb-0" role="alert">
                                    {statusError}
                                </p>
                            )}
                            {deleteError && (
                                <p className="text-danger mt-2" role="alert">
                                    {deleteError}
                                </p>
                            )}
                        </div>

                        {isEditingTask ? (
                            <div className="task-detail-section task-edit-section">
                                <h3>Edit task details</h3>

                                <form onSubmit={handleUpdateTask}>
                                    {taskEditError && (
                                        <p className="text-danger" role="alert">
                                            {taskEditError}
                                        </p>
                                    )}

                                    <div className="mb-3">
                                        <label htmlFor="edit-task-name" className="form-label">
                                            Task name
                                        </label>
                                        <input
                                            id="edit-task-name"
                                            className="form-control"
                                            value={editTaskName}
                                            onChange={(event) => setEditTaskName(event.target.value)}
                                            maxLength={255}
                                            required
                                            disabled={taskEditSubmitting}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="edit-task-project" className="form-label">
                                            Project
                                        </label>
                                        <select
                                            id="edit-task-project"
                                            className="form-select"
                                            value={editTaskProjectId}
                                            onChange={(event) => setEditTaskProjectId(event.target.value)}
                                            required
                                            disabled={taskEditSubmitting}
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
                                        <label htmlFor="edit-task-description" className="form-label">
                                            Description
                                        </label>
                                        <textarea
                                            id="edit-task-description"
                                            className="form-control"
                                            value={editTaskDescription}
                                            onChange={(event) => setEditTaskDescription(event.target.value)}
                                            rows={3}
                                            disabled={taskEditSubmitting}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="edit-task-assignee" className="form-label">
                                            Assignee
                                        </label>
                                        <select
                                            id="edit-task-assignee"
                                            className="form-select"
                                            value={editTaskAssigneeId}
                                            onChange={(event) => setEditTaskAssigneeId(event.target.value)}
                                            disabled={taskEditSubmitting}
                                        >
                                            <option value="">Unassigned</option>
                                            {availableAssignees.map((assignee) => (
                                                <option key={assignee.id} value={assignee.id}>
                                                    {assignee.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="edit-task-due-date" className="form-label">
                                            Due date
                                        </label>
                                        <input
                                            id="edit-task-due-date"
                                            className="form-control"
                                            type="date"
                                            value={editTaskDueDate}
                                            onChange={(event) => setEditTaskDueDate(event.target.value)}
                                            disabled={taskEditSubmitting}
                                        />
                                    </div>

                                    <div className="d-flex justify-content-end gap-2">
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => {
                                                setIsEditingTask(false);
                                                setTaskEditError("");
                                            }}
                                            disabled={taskEditSubmitting}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={taskEditSubmitting || !editTaskName.trim() || !editTaskProjectId}
                                        >
                                            {taskEditSubmitting ? "Saving..." : "Save changes"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        ) : (
                            <>
                                <div className="task-detail-section task-description-section">
                                    <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
                                        <h3 className="mb-0">Description</h3>
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary btn-sm"
                                            onClick={startTaskEdit}
                                            disabled={statusUpdating || taskEditSubmitting}
                                        >
                                            Edit task details
                                        </button>
                                    </div>
                                    <p>
                                        {selectedTask.description || "No description available."}
                                    </p>
                                </div>

                                <div className="task-detail-section task-information-section">
                                    <h3>Task Information</h3>

                                    <dl className="task-detail-info">
                                        <div>
                                            <dt>Project</dt>
                                            <dd>{selectedTask.project?.name || "Unassigned"}</dd>
                                        </div>

                                        <div>
                                            <dt>Assignee</dt>
                                            <dd>{selectedTask.assigned_to?.name || "Unassigned"}</dd>
                                        </div>

                                        <div>
                                            <dt>Due Date</dt>
                                            <dd>{formatDate(selectedTask.due_date)}</dd>
                                        </div>
                                    </dl>
                                </div>
                            </>
                        )}

                        <TaskChecklist taskId={selectedTaskId} />

                        {/* Task Comments */}
                        <div
                            className="task-detail-section task-comments-section"
                            ref={commentsSectionRef}
                        >
                            <h3>Comments</h3>

                            {commentsLoading ? (
                                <p className="text-secondary" role="status">
                                    Loading comments...
                                </p>
                            ) : commentsError ? (
                                <p className="text-danger" role="alert">
                                    {commentsError}
                                </p>
                            ) : taskComments.length === 0 ? (
                                <p className="text-secondary">
                                    No comments yet.
                                </p>
                            ) : (
                                <>
                                    <div className="task-comments">
                                        {currentComments.map((comment) => (
                                            <article
                                                key={comment.id}
                                                className="task-comment"
                                            >
                                                <div className="d-flex justify-content-between gap-3">
                                                    <strong>
                                                        {comment.user?.name || "Unknown user"}
                                                    </strong>

                                                    <span className="small text-secondary">
                                                        {comment.created?.human || ""}
                                                    </span>
                                                </div>

                                                <p>{comment.content}</p>
                                            </article>
                                        ))}
                                    </div>

                                    {/* Comment Pagination */}
                                    {totalCommentPages > 1 && (
                                        <div className="d-flex align-items-center justify-content-between gap-3 mt-3">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary btn-sm"
                                                disabled={commentsPage === 1}
                                                onClick={() => setCommentsPage((page) => page - 1)}
                                            >
                                                Previous
                                            </button>

                                            <span className="small text-secondary" aria-live="polite">
                                                Page {commentsPage} of {totalCommentPages}
                                            </span>

                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary btn-sm"
                                                disabled={commentsPage === totalCommentPages}
                                                onClick={() => setCommentsPage((page) => page + 1)}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Add Comment */}
                        <div className="task-detail-section task-add-comment-section">
                            <h3>Add a Comment</h3>

                            <form onSubmit={handleAddComment}>
                                <label
                                    htmlFor="task-comment-content"
                                    className="form-label"
                                >
                                    Your comment
                                </label>

                                <textarea
                                    id="task-comment-content"
                                    className="form-control"
                                    rows="3"
                                    value={commentContent}
                                    onChange={(event) => setCommentContent(event.target.value)}
                                    placeholder="Write a comment..."
                                    required
                                />

                                {commentError && (
                                    <p className="text-danger mt-2" role="alert">
                                        {commentError}
                                    </p>
                                )}

                                {commentSuccess && (
                                    <p className="text-success mt-2" role="status">
                                        {commentSuccess}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="btn btn-primary mt-3"
                                    disabled={commentSubmitting || !commentContent.trim()}
                                >
                                    {commentSubmitting ? "Adding Comment..." : "Add Comment"}
                                </button>
                            </form>
                        </div>

                    </div>
                )}
            </dialog>

            <dialog
                ref={deleteDialogRef}
                className="task-detail-modal task-delete-confirm-modal"
                aria-labelledby="task-delete-confirmation-title"
            >
                <div className="task-detail-content">
                    <h2 id="task-delete-confirmation-title">Delete task?</h2>
                    <p>
                        Delete <strong>{selectedTask?.name}</strong>? This action cannot be undone.
                    </p>
                    {deleteError && (
                        <p className="text-danger" role="alert">
                            {deleteError}
                        </p>
                    )}
                    <div className="d-flex justify-content-end gap-2">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => deleteDialogRef.current?.close()}
                            disabled={deleteSubmitting}
                        >
                            Keep task
                        </button>
                        <button
                            type="button"
                            className="btn btn-danger"
                            onClick={handleDeleteTask}
                            disabled={deleteSubmitting}
                        >
                            {deleteSubmitting ? "Deleting..." : "Delete task"}
                        </button>
                    </div>
                </div>
            </dialog>
        </>
    );
}
