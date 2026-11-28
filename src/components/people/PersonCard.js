
const placeholderGradients = ["blue", "teal", "lavender", "grey"];

export default function PersonCard({ person }) {
    const fullName = `${person.firstName} ${person.lastName}`;

    // Give each person a consistent placeholder colour.
    const gradientIndex = (person.id - 1) % placeholderGradients.length;
    const placeholderColour = placeholderGradients[gradientIndex];

    return (
        <article className="app-card person-card h-100">

            {/* Profile image */}
            <div className="person-card-image">
                {person.image ? (
                    <img src={person.image} alt={`Portrait of ${fullName}`} />
                ) : (
                    <div className={`person-image-placeholder placeholder--${placeholderColour}`}>
                        <span>{person.firstName.charAt(0)}{person.lastName.charAt(0)}</span>
                    </div>
                )}
            </div>

            {/* Person details */}
            <div className="person-card-content">
                <h2>{fullName}</h2>
                <p className="person-email">{person.email}</p>

                <div className="person-card-task-total">
                    <span>Assigned Tasks</span>
                    <strong>{person.assignedTasks}</strong>
                </div>

                <div className="person-card-task-status">
                    <span className="person-status person-status--progress">
                        {person.inProgressTasks} In Progress
                    </span>

                    <span className="person-status person-status--overdue">
                        {person.overdueTasks} Overdue
                    </span>
                </div>
            </div>

        </article>
    );
}
