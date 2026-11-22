
import Link from "next/link";

import ProjectGrid from "../../components/projects/ProjectGrid";
import "../../components/projects/Projects.css";

export default function ProjectsPage() {
    return (
        <main className="container mt-3 pb-4">

            {/* Page Introduction */}
            <section className="projects-intro mb-4">

                <nav aria-label="Breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                            <Link href="/">Home</Link>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">
                            Projects
                        </li>
                    </ol>
                </nav>

                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <div>
                        <h1>Projects</h1>
                        <p>View and manage your projects in one place.</p>
                    </div>

                    <button type="button" className="new-project-button">
                        + New Project
                    </button>
                </div>

            </section>

            {/* Project Grid */}
            <ProjectGrid />

        </main>
    );
}
