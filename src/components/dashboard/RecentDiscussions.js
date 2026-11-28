
import authenticatedRequest from "../../lib/authenticatedApi";

/* =========================
   Recent Discussions
========================= */

export default async function RecentDiscussions() {
    // Retrieve comments from JamJar
    const response = await authenticatedRequest("/comments");

    const comments = response.data.data;

    // Sort comments newest first and display the latest five
    const recentComments = [...comments]
        .sort((a, b) =>
            (b.created?.string || "").localeCompare(
                a.created?.string || ""
            )
        )
        .slice(0, 5);

    return (
        <section className="dashboard-discussions">
            <div className="app-card dashboard-panel">
                <h2>Recent Discussions</h2>

                {recentComments.length === 0 ? (
                    <p className="text-secondary mb-0">
                        No recent discussions available.
                    </p>
                ) : (
                    <ul className="list-unstyled mb-0">
                        {recentComments.map((comment) => (
                            <li
                                key={comment.id}
                                className="py-3 border-bottom"
                            >
                                <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                                    <h3 className="h6 mb-0">
                                        {comment.user?.name || "Unknown user"}
                                    </h3>

                                    <span className="small text-secondary flex-shrink-0">
                                        {comment.created?.human || "Date unavailable"}
                                    </span>
                                </div>

                                <p className="text-secondary mb-0">
                                    {comment.content}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
