
/* =========================
   Project Overview
========================= */

export default function ProjectOverview({
    summaryCards,
    upcomingMilestones,
    recentComments,
    formatDate,
    openTasks,
    setActiveTab
}) {
    return (
        <div>
            <h2 className="h5 mb-3">
                Project Overview
            </h2>

            {/* Task Summary Cards */}
            <div className="row g-3 mb-4">
                {summaryCards.map((card) => (
                    <div
                        className="col-6 col-lg-3"
                        key={card.filter}
                    >
                        <button
                            type="button"
                            className={`app-card dashboard-card dashboard-card--${card.style} project-summary-card w-100 p-3`}
                            onClick={() => openTasks(card.filter)}
                            aria-label={`View ${card.value} ${card.title} tasks`}
                        >
                            <h3 className="h6">
                                {card.title}
                            </h3>

                            <p className="mb-0">
                                {card.value}
                            </p>
                        </button>
                    </div>
                ))}
            </div>

            {/* Milestones and Discussion */}
            <div className="row g-3">

                {/* Upcoming Milestones */}
                <div className="col-lg-6">
                    <section
                        className="app-card p-3 h-100"
                        aria-labelledby="upcoming-milestones-heading"
                    >
                        <h3
                            id="upcoming-milestones-heading"
                            className="h6 mb-3"
                        >
                            Upcoming Milestones
                        </h3>

                        {upcomingMilestones.length > 0 ? (
                            <ul className="list-unstyled mb-0">
                                {upcomingMilestones.map((milestone) => (
                                    <li
                                        key={milestone.id}
                                        className="border-bottom py-2"
                                    >
                                        <p className="mb-1 fw-semibold">
                                            {milestone.title}
                                        </p>

                                        <p className="small text-secondary mb-0">
                                            Due {formatDate(milestone.due_date)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-secondary mb-0">
                                No upcoming milestones.
                            </p>
                        )}

                        <button
                            type="button"
                            className="btn btn-link px-0 mt-3"
                            onClick={() => setActiveTab("milestones")}
                        >
                            View all milestones
                        </button>
                    </section>
                </div>

                {/* Recent Discussion */}
                <div className="col-lg-6">
                    <section
                        className="app-card p-3 h-100"
                        aria-labelledby="recent-discussion-heading"
                    >
                        <h3
                            id="recent-discussion-heading"
                            className="h6 mb-3"
                        >
                            Recent Discussion
                        </h3>

                        {recentComments.length > 0 ? (
                            <ul className="list-unstyled mb-0">
                                {recentComments.map((comment) => (
                                    <li
                                        key={comment.id}
                                        className="border-bottom py-2"
                                    >
                                        <p className="mb-1 fw-semibold">
                                            {comment.user?.name || "Unknown user"}
                                        </p>

                                        <p className="small text-secondary mb-1">
                                            {comment.created?.human || ""}
                                        </p>

                                        <p className="mb-0">
                                            {comment.content}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-secondary mb-0">
                                No recent discussion.
                            </p>
                        )}

                        <button
                            type="button"
                            className="btn btn-link px-0 mt-3"
                            onClick={() => setActiveTab("discussion")}
                        >
                            View discussion
                        </button>
                    </section>
                </div>
            </div>
        </div>
    );
}
