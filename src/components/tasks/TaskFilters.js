
export default function TaskFilters() {
    return (
        <section className="task-filters app-card mb-4" aria-label="Task filters">

            <div className="row g-3">

                {/* Project Filter */}
                <div className="col-12 col-md-4">
                    <label htmlFor="project-filter" className="form-label">
                        Project
                    </label>

                    <select
                        id="project-filter"
                        className="form-select"
                        defaultValue="all"
                    >
                        <option value="all">All Projects</option>
                        <option value="website-redesign">Website Redesign</option>
                        <option value="marketing-campaign">Marketing Campaign</option>
                        <option value="brand-identity">Brand Identity</option>
                        <option value="research-project">Research Project</option>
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
                        defaultValue="all"
                    >
                        <option value="all">Everyone</option>
                        <option value="alex-morgan">Alex Morgan</option>
                        <option value="jamie-lee">Jamie Lee</option>
                        <option value="sam-taylor">Sam Taylor</option>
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
                        defaultValue="due-date"
                    >
                        <option value="due-date">Due Date</option>
                        <option value="task-name">Task Name</option>
                    </select>
                </div>

            </div>
        </section>
    );
}
