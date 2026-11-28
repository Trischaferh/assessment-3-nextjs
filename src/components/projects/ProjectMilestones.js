
/* =========================
   Project Milestones
========================= */

export default function ProjectMilestones({
    milestones = [],
    formatDate
}) {
    // Sort milestones by due date, with undated milestones last
    const sortedMilestones = [...milestones].sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;

        return a.due_date.localeCompare(b.due_date);
    });

    return (
        <section aria-labelledby="milestones-heading">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 id="milestones-heading" className="h5 mb-0">
                    Project Milestones
                </h2>

                <span className="text-secondary small">
                    {milestones.length} {milestones.length === 1 ? "milestone" : "milestones"}
                </span>
            </div>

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

                                    <span
                                        className={`badge flex-shrink-0 ${isCompleted
                                                ? "text-bg-success"
                                                : "text-bg-primary"
                                            }`}
                                    >
                                        {isCompleted ? "Completed" : "Upcoming"}
                                    </span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
