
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
    formatDate
}) {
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

    // Apply the selected task filter
    const filteredTasks = tasks.filter((task) => {
        if (activeTaskFilter === "all") {
            return true;
        }

        if (activeTaskFilter === "overdue") {
            return isOverdue(task);
        }

        return task.status === activeTaskFilter;
    });

    // Sort tasks by due date
    const sortedTasks = [...filteredTasks].sort((a, b) => {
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
        .filter((group) =>
            activeTaskFilter === "overdue"
                ? group.tasks.length > 0
                : true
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
                        Project Tasks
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

            {/* Empty State */}
            {sortedTasks.length === 0 && (
                <div className="app-card p-3">
                    <p className="text-secondary mb-0">
                        {activeTaskFilter === "overdue"
                            ? "There are no overdue tasks."
                            : "There are no tasks in this category."}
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

                            {group.tasks.length > 0 ? (
                                <ul className="list-unstyled mb-0">
                                    {group.tasks.map((task) => (
                                        <li
                                            key={task.id}
                                            className={`py-3 ${group.tasks.length > 1 && task.id !== group.tasks[group.tasks.length - 1].id ? "border-bottom" : ""}`}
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
                            ) : (
                                <p className="small text-secondary mb-0">
                                    No tasks in this group.
                                </p>
                            )}
                        </section>
                    ))}
                </div>
            )}

        </section>
    );
}
