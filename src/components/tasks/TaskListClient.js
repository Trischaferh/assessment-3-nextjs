
"use client";

import { useEffect, useRef, useState } from "react";
import TaskFilters from "./TaskFilters";
import TaskTabs from "./TaskTabs";

/* =========================
   Task List Client
========================= */

const COMMENTS_PER_PAGE = 5;

export default function TaskListClient({ initialTasks = [] }) {
    const [tasks, setTasks] = useState(initialTasks);

    // Task filter state
    const [selectedProject, setSelectedProject] = useState("all");
    const [selectedAssignee, setSelectedAssignee] = useState("all");
    const [sortBy, setSortBy] = useState("due-date");
    const [activeStatus, setActiveStatus] = useState("all");

    // Task modal state
    const [selectedTaskId, setSelectedTaskId] = useState(null);

    // Comment state
    const [taskComments, setTaskComments] = useState([]);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentsError, setCommentsError] = useState("");
    const [commentsPage, setCommentsPage] = useState(1);

    const [commentContent, setCommentContent] = useState("");
    const [commentSubmitting, setCommentSubmitting] = useState(false);
    const [commentError, setCommentError] = useState("");
    const [commentSuccess, setCommentSuccess] = useState("");

    const dialogRef = useRef(null);
    const commentsSectionRef = useRef(null);

    const selectedTask = tasks.find(
        (task) => task.id === selectedTaskId
    );

    // Build unique project options from task data
    const projects = Array.from(
        new Map(
            tasks
                .filter((task) => task.project?.id)
                .map((task) => [
                    task.project.id,
                    {
                        id: task.project.id,
                        name: task.project.name
                    }
                ])
        ).values()
    ).sort((a, b) => a.name.localeCompare(b.name));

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

    // Apply all selected filters
    const filteredTasks = tasks.filter((task) => {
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
        dialogRef.current?.close();
        setSelectedTaskId(null);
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

    // Update task status locally
    function handleStatusChange(event) {
        const newStatus = event.target.value;

        setTasks((currentTasks) =>
            currentTasks.map((task) =>
                task.id === selectedTaskId
                    ? { ...task, status: newStatus }
                    : task
            )
        );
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

    return (
        <>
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
                <div className="table-responsive">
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
            </section>

            {/* Task Detail Modal */}
            <dialog
                key={selectedTaskId}
                ref={dialogRef}
                className="task-detail-modal"
                aria-labelledby="task-modal-title"
                onClose={() => setSelectedTaskId(null)}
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
                            >
                                ×
                            </button>
                        </div>

                        {/* Task Status */}
                        <div className="task-detail-section">
                            <label htmlFor="task-status-select">
                                Status
                            </label>

                            <select
                                id="task-status-select"
                                className="form-select"
                                value={selectedTask.status}
                                onChange={handleStatusChange}
                            >
                                <option value="todo">To Do</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Completed</option>
                            </select>
                        </div>

                        {/* Task Description */}
                        <div className="task-detail-section">
                            <h3>Description</h3>
                            <p>
                                {selectedTask.description || "No description available."}
                            </p>
                        </div>

                        {/* Task Information */}
                        <div className="task-detail-section">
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

                        {/* Task Comments */}
                        <div
                            className="task-detail-section"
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
                        <div className="task-detail-section">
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
        </>
    );
}
