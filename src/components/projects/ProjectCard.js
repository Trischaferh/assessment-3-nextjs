
const placeholderGradients = [
    "blue",
    "teal",
    "lavender",
    "grey"
];

export default function ProjectCard({ project }) {

    // Determine progress bar colour
    const progressColour =
        project.progress <= 33 ? "amber" :
            project.progress <= 66 ? "green" :
                "blue";

    // Select a consistent placeholder gradient
    const gradientIndex = (project.id - 1) % placeholderGradients.length;
    const placeholderColour = placeholderGradients[gradientIndex];

    return (
        <article className="app-card project-card">

            {/* Project Image */}
            <div className="project-card-image">

                {project.image ? (
                    <img
                        src={project.image}
                        alt=""
                    />
                ) : (
                    <div className={`project-image-placeholder placeholder--${placeholderColour}`}>
                        <span>Image not found</span>
                    </div>
                )}

                {/* Card Actions */}
                <div className="project-card-actions">
                    <button
                        type="button"
                        aria-label={`Edit ${project.title}`}
                    >
                        <span aria-hidden="true">✎</span>
                    </button>

                    <button
                        type="button"
                        aria-label={`Delete ${project.title}`}
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>

            </div>

            {/* Project Information */}
            <div className="project-card-content">

                <h2>{project.title}</h2>

                <p>{project.description}</p>

                {/* Project Progress */}
                <div className="project-progress">

                    <div className="d-flex justify-content-between">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                    </div>

                    <div
                        className="progress"
                        role="progressbar"
                        aria-label={`${project.title} progress`}
                        aria-valuenow={project.progress}
                        aria-valuemin="0"
                        aria-valuemax="100"
                    >
                        <div
                            className={`progress-bar progress-bar--${progressColour}`}
                            style={{ width: `${project.progress}%` }}
                        ></div>
                    </div>

                </div>
            </div>

        </article>
    );
}
