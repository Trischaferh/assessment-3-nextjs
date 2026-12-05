
import { useEffect, useState } from "react";

/* =========================
   Task Group Configuration
========================= */

const taskGroups = [
    { id: "todo", title: "To Do" },
    { id: "in_progress", title: "In Progress" },
    { id: "done", title: "Done" }
];

/* =========================
   Project Tasks
========================= */

export default function ProjectTasks({
    tasks = [],
    activeTaskFilter,
    setActiveTaskFilter,
    today,
    formatDate,
    targetTaskId = null
}) {
    // Filter and sorting state
    const [selectedAssignee, setSelectedAssignee] = useState("all");
    const [sortBy, setSortBy] = useState("task-name");

    useEffect(() => {
        if (!targetTaskId) {
            return;
        }

        document
            .getElementById(`project-task-${targetTaskId}`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, [targetTaskId]);

    // Check whether a task is overdue
    function isOverdue(task) {
        return (
            task.status !== "done" &&
            task.due_date &&
            task.due_date < today
        );
    }

    // Check whether a task has no due date
    function hasNoDueDate(task) {
        return (
            task.status !== "done" &&
            !task.due_date
        );
    }

    // Get unique assignees from the project tasks
    const assignees = Array.from(
        new Map(
            tasks
                .filter((task) => task.assigned_to?.id)
                .map((task) => [
                    task.assigned_to.id,
                    task.assigned_to.name
                ])
        ),
        ([id, name]) => ({ id, name })
    ).sort((a, b) => a.name.localeCompare(b.name));

    // Apply the selected filters
    const filteredTasks = tasks.filter((task) => {
        // Status filter
        if (activeTaskFilter === "overdue" && !isOverdue(task)) {
            return false;
        }

        if (
            activeTaskFilter !== "all" &&
            activeTaskFilter !== "overdue" &&
            task.status !== activeTaskFilter
        ) {
            return false;
        }

        // Assignee filter
        if (
            selectedAssignee !== "all" &&
            String(task.assigned_to?.id) !== selectedAssignee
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

        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;

        return a.due_date.localeCompare(b.due_date);
    });

    // Display only groups that contain tasks
    const visibleGroups = taskGroups
        .map((group) => ({
            ...group,
            tasks: sortedTasks.filter(
                (task) => task.status === group.id
            )
        }))
        .filter((group) => group.tasks.length > 0);

    console.log(
        "Selected assignee:",
        selectedAssignee,
        "Task assignees:",
        tasks.map((task) => ({
            name: task.assigned_to?.name,
            id: task.assigned_to?.id,
            idType: typeof task.assigned_to?.id
        }))
    );

    return (
        <section aria-labelledby="project-tasks-heading">

            {/* Tasks Heading and Filter */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                    <h2
                        id="project-tasks-heading"
                        className="h5 mb-1"
                    >
                        Project Tasksf
                    </h2>

                    <p className="small text-secondary mb-0">
                        {sortedTasks.length}{" "}
                        {sortedTasks.length === 1 ? "task" : "tasks"}
                    </p>
                </div>

                {activeTaskFilter !== "all" && (
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => setActiveTaskFilter("all")}
                    >
                        Show all tasks
                    </button>
                )}
            </div>

            {/* Assignee and Sorting Filters */}
            <div className="row g-3 mb-4">

                <div className="col-12 col-md-6">
                    <label
                        htmlFor="project-assignee-filter"
                        className="form-label"
                    >
                        Assignee
                    </label>

                    <select
                        id="project-assignee-filter"
                        className="form-select"
                        value={selectedAssignee}
                        onChange={(event) =>
                            setSelectedAssignee(event.target.value)
                        }
                    >
                        <option value="all">Everyone</option>

                        {assignees.map((assignee) => (
                            <option
                                key={assignee.id}
                                value={assignee.id}
                            >
                                {assignee.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-12 col-md-6">
                    <label
                        htmlFor="project-task-sort"
                        className="form-label"
                    >
                        Sort By
                    </label>

                    <select
                        id="project-task-sort"
                        className="form-select"
                        value={sortBy}
                        onChange={(event) => setSortBy(event.target.value)}
                    >
                        <option value="due-date">Due Date</option>
                        <option value="task-name">Task Name</option>
                    </select>
                </div>

            </div>

            {/* Empty State */}
            {sortedTasks.length === 0 && (
                <div className="app-card p-3">
                    <p className="text-secondary mb-0">
                        {activeTaskFilter === "overdue"
                            ? "There are no overdue tasks matching these filters."
                            : "There are no tasks matching these filters."}
                    </p>
                </div>
            )}

            {/* Task Groups */}
            {sortedTasks.length > 0 && (
                <div className="d-flex flex-column gap-3">
                    {visibleGroups.map((group) => (
                        <section
                            key={group.id}
                            className="app-card p-3"
                            aria-labelledby={`task-group-${group.id}`}
                        >
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <h3
                                    id={`task-group-${group.id}`}
                                    className="h6 mb-0"
                                >
                                    {group.title}
                                </h3>

                                <span className="badge text-bg-secondary">
                                    {group.tasks.length}
                                </span>
                            </div>

                            <ul className="list-unstyled mb-0">
                                {group.tasks.map((task, index) => (
                                    <li
                                        key={task.id}
                                        id={`project-task-${task.id}`}
                                        className={`project-task-row py-3 ${String(task.id) === String(targetTaskId)
                                            ? "project-task-row--target"
                                            : ""
                                            } ${index < group.tasks.length - 1
                                                ? "border-bottom"
                                                : ""
                                            }`}
                                    >
                                        <div className="d-flex justify-content-between align-items-start gap-3">
                                            <div style={{ minWidth: 0 }}>
                                                <p className="fw-semibold mb-1">
                                                    {task.name}
                                                </p>

                                                <p className="small text-secondary mb-1">
                                                    Assigned to:{" "}
                                                    {task.assigned_to?.name || "Unassigned"}
                                                </p>

                                                <p className="small text-secondary mb-0">
                                                    Due:{" "}
                                                    {task.due_date
                                                        ? formatDate(task.due_date)
                                                        : "No due date"}
                                                </p>
                                            </div>

                                            {/* Task Status Pill */}
                                            {isOverdue(task) ? (
                                                <span className="badge text-bg-danger flex-shrink-0">
                                                    Overdue
                                                </span>
                                            ) : hasNoDueDate(task) ? (
                                                <span className="badge text-bg-secondary flex-shrink-0">
                                                    No Due Date
                                                </span>
                                            ) : null}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}

        </section>
    );
}
