import Image from "next/image";
import Link from "next/link";

const placeholderGradients = [
    "blue",
    "teal",
    "lavender",
    "grey"
];

/* =========================
   Project Card
========================= */

export default function ProjectCard({ project, onEdit }) {

    // Determine progress bar colour
    const progressColour =
        project.progress <= 33 ? "amber" :
            project.progress <= 66 ? "green" :
                "blue";

    // Select a consistent placeholder gradient
    const gradientIndex = String(project.id)
        .split("")
        .reduce((total, character) => total + character.charCodeAt(0), 0)
        % placeholderGradients.length;

    const placeholderColour = placeholderGradients[gradientIndex];

    return (
        <article className="app-card project-card position-relative">

            {/* Project Image */}
            <div className="project-card-image">

                {project.image ? (
                    <Image
                        src={project.image}
                        alt=""
                        width={600}
                        height={300}
                    />
                ) : (
                    <div className={`project-image-placeholder placeholder--${placeholderColour}`}>
                        <span>Image not found</span>
                    </div>
                )}

                {/* Card Actions */}
                <div
                    className="project-card-actions"
                    style={{ zIndex: 2 }}
                >
                    <button
                        type="button"
                        aria-label={`Edit ${project.name}`}
                        title="Edit project"
                        onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            onEdit?.(project);
                        }}
                    >
                        <span aria-hidden="true">✎</span>
                    </button>
                </div>

            </div>

            {/* Project Information */}
            <div className="project-card-content">

                <h2>
                    <Link
                        href={`/projects/${project.id}`}
                        className="stretched-link text-decoration-none"
                    >
                        {project.name}
                    </Link>
                </h2>

                <p>
                    {project.description || "No project description available."}
                </p>

                {/* Project Progress */}
                <div className="project-progress">

                    <div className="d-flex justify-content-between">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                    </div>

                    <div
                        className="progress"
                        role="progressbar"
                        aria-label={`${project.name} progress`}
                        aria-valuenow={project.progress}
                        aria-valuemin="0"
                        aria-valuemax="100"
                    >
                        <div
                            className={`progress-bar progress-bar--${progressColour}`}
                            style={{ width: `${project.progress}%` }}
                        />
                    </div>

                </div>
            </div>

        </article>
    );
}
