import projects from "../../data/projects";
import ProjectCard from "./ProjectCard";

export default function ProjectGrid() {
    return (
        <section className="projects-grid" aria-label="Projects">
            <div className="row g-3">
                {projects.map((project) => (
                    <div className="col-12 col-md-6 col-lg-4" key={project.id}>
                        <ProjectCard project={project} />
                    </div>
                ))}
            </div>
        </section>
    );
}