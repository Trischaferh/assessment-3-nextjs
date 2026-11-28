
/* =========================
   Project Discussion
========================= */

export default function ProjectDiscussion({
    comments = []
}) {
    // Sort comments newest first
    const sortedComments = [...comments].sort((a, b) =>
        (b.created?.string || "").localeCompare(a.created?.string || "")
    );

    return (
        <section aria-labelledby="discussion-heading">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h2 id="discussion-heading" className="h5 mb-1">
                        Project Discussion
                    </h2>

                    <p className="text-secondary small mb-0">
                        Comments and updates about this project.
                    </p>
                </div>

                <span className="text-secondary small">
                    {comments.length} {comments.length === 1 ? "comment" : "comments"}
                </span>
            </div>

            {sortedComments.length === 0 ? (
                <div className="app-card p-4 text-center">
                    <p className="text-secondary mb-0">
                        No discussion has started for this project yet.
                    </p>
                </div>
            ) : (
                <ul className="list-unstyled mb-0">
                    {sortedComments.map((comment) => (
                        <li key={comment.id} className="app-card p-3 mb-3">
                            <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                                <div>
                                    <h3 className="h6 mb-1">
                                        {comment.user?.name || "Unknown user"}
                                    </h3>

                                    <p className="text-secondary small mb-0">
                                        {comment.created?.human || "Date unavailable"}
                                    </p>
                                </div>

                                {/* Delete control will be added once the API endpoint is confirmed */}
                            </div>

                            <p className="mb-0">
                                {comment.content}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
