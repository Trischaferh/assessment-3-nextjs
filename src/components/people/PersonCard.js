
import Image from "next/image";
const placeholderGradients = ["blue", "teal", "lavender", "grey"];

/* =========================
   Person Card
========================= */

export default function PersonCard({ person, index, onClick }) {
    const fullName = person.name;

    // Give each person a consistent placeholder colour
    const gradientIndex = index % placeholderGradients.length;
    const placeholderColour = placeholderGradients[gradientIndex];

    return (
        <article className="app-card person-card h-100">

            <button
                type="button"
                className="person-card-button"
                onClick={onClick}
                aria-label={`View details for ${fullName}`}
            >
                {/* Profile Image */}
                <div className="person-card-image">
                    {person.image ? (
                        <Image
                            src={person.image}
                            alt={`Portrait of ${fullName}`}
                            width={300}
                            height={300}
                        />
                    ) : (
                        <div
                            className={`person-image-placeholder placeholder--${placeholderColour}`}
                        >
                            <span>
                                {person.firstName.charAt(0)}
                                {person.lastName
                                    .split(" ")
                                    .filter(Boolean)
                                    .pop()
                                    ?.charAt(0) || ""}
                            </span>
                        </div>
                    )}
                </div>

                {/* Person Details */}
                <div className="person-card-content">
                    <h2>{fullName}</h2>

                    <p className="person-email">
                        {person.email}
                    </p>

                    <div className="person-card-task-total">
                        <span>Open Tasks</span>
                        <strong>{person.openTasks}</strong>
                    </div>
                </div>
            </button>

        </article>
    );
}
