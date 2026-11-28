
import Link from "next/link";
import authenticatedRequest from "../../lib/authenticatedApi";

/* =========================
   Date Helpers
========================= */

function getPerthDate() {
    const dateParts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Australia/Perth",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const parts = Object.fromEntries(
        dateParts.map(({ type, value }) => [type, value])
    );

    return `${parts.year}-${parts.month}-${parts.day}`;
}

function formatDueDate(date) {
    return new Intl.DateTimeFormat("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(`${date}T00:00:00Z`));
}

/* =========================
   Urgent Tasks Component
========================= */

export default async function UrgentTasks() {
    try {
        // Retrieve tasks from JamJar
        const response = await authenticatedRequest("/tasks");
        const tasks = response.data.data;

        // Calculate the date seven days from today
        const today = getPerthDate();

        const sevenDaysDate = new Date(`${today}T00:00:00Z`);
        sevenDaysDate.setUTCDate(sevenDaysDate.getUTCDate() + 7);

        const sevenDaysFromNow = sevenDaysDate.toISOString().slice(0, 10);

        // Find overdue tasks and tasks due within seven days
        const urgentTasks = tasks
            .filter((task) => {
                return (
                    task.status !== "done" &&
                    task.due_date &&
                    task.due_date <= sevenDaysFromNow
                );
            })
            .sort((a, b) => {
                return a.due_date.localeCompare(b.due_date);
            });

        return (
            <section
                className="app-card p-3 h-100"
                aria-labelledby="urgent-tasks-heading"
            >
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2
                        id="urgent-tasks-heading"
                        className="h5 mb-0"
                    >
                        Urgent Tasks
                    </h2>
                </div>

                {urgentTasks.length > 0 ? (
                    <ul className="list-unstyled mb-0">
                        {urgentTasks.map((task) => {
                            const isOverdue = task.due_date < today;

                            return (
                                <li
                                    key={task.id}
                                    className="border-bottom py-3"
                                >
                                    <Link
                                        href={
                                            task.project?.id
                                                ? `/projects/${task.project.id}`
                                                : "/projects"
                                        }
                                        className="d-block text-decoration-none"
                                        aria-label={`Open project ${task.project?.name || "details"} for task ${task.name}`}
                                    >
                                        <div className="d-flex justify-content-between align-items-start gap-3">
                                            <h3 className="h6 mb-1">
                                                {task.name}
                                            </h3>

                                            <span aria-hidden="true">
                                                →
                                            </span>
                                        </div>

                                        <p className="small text-secondary mb-2">
                                            {task.project?.name || "No project assigned"}
                                            {task.assigned_to?.name && (
                                                <> · {task.assigned_to.name}</>
                                            )}
                                        </p>

                                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                            <span
                                                className={`small ${isOverdue
                                                        ? "text-danger fw-semibold"
                                                        : "text-secondary"
                                                    }`}
                                            >
                                                {isOverdue
                                                    ? "Overdue · "
                                                    : "Due "}
                                                {formatDueDate(task.due_date)}
                                            </span>

                                            <span className="badge bg-light text-dark border">
                                                {task.status.replace("_", " ")}
                                            </span>
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-secondary mb-0">
                        No urgent tasks at the moment.
                    </p>
                )}
            </section>
        );
    } catch (error) {
        console.error(
            "Unable to retrieve urgent tasks:",
            error.message
        );

        return (
            <section
                className="app-card p-3 h-100"
                aria-labelledby="urgent-tasks-heading"
            >
                <h2
                    id="urgent-tasks-heading"
                    className="h5 mb-3"
                >
                    Urgent Tasks
                </h2>

                <p className="text-secondary mb-0" role="alert">
                    Unable to load urgent tasks. Please try again later.
                </p>
            </section>
        );
    }
}
