
/* =========================
   Task Filters
========================= */

export default function TaskFilters({
    projects = [],
    assignees = [],
    selectedProject,
    setSelectedProject,
    selectedAssignee,
    setSelectedAssignee,
    sortBy,
    setSortBy
}) {
    return (
        <section
            className="task-filters app-card mb-4"
            aria-label="Task filters"
        >
            <div className="row g-3">

                {/* Project Filter */}
                <div className="col-12 col-md-4">
                    <label htmlFor="project-filter" className="form-label">
                        Project
                    </label>

                    <select
                        id="project-filter"
                        className="form-select"
                        value={selectedProject}
                        onChange={(event) => setSelectedProject(event.target.value)}
                    >
                        <option value="all">All Projects</option>

                        {projects.map((project) => (
                            <option key={project.id} value={project.id}>
                                {project.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Assignee Filter */}
                <div className="col-12 col-md-4">
                    <label htmlFor="assignee-filter" className="form-label">
                        Assignee
                    </label>

                    <select
                        id="assignee-filter"
                        className="form-select"
                        value={selectedAssignee}
                        onChange={(event) => setSelectedAssignee(event.target.value)}
                    >
                        <option value="all">Everyone</option>

                        {assignees.map((assignee) => (
                            <option key={assignee.id} value={assignee.id}>
                                {assignee.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Sort Filter */}
                <div className="col-12 col-md-4">
                    <label htmlFor="sort-filter" className="form-label">
                        Sort By
                    </label>

                    <select
                        id="sort-filter"
                        className="form-select"
                        value={sortBy}
                        onChange={(event) => setSortBy(event.target.value)}
                    >
                        <option value="due-date">Due Date</option>
                        <option value="task-name">Task Name</option>
                    </select>
                </div>

            </div>
        </section>
    );
}
