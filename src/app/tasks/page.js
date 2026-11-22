
import "../../components/tasks/Tasks.css";
import TaskFilters from "../../components/tasks/TaskFilters";
import TaskTabs from "../../components/tasks/TaskTabs";
import TaskList from "../../components/tasks/TaskList";

export default function TasksPage() {
    return (
        <main className="container mt-3 pb-4">

            {/* Page Introduction */}
            <section className="tasks-intro mb-4">
                <nav aria-label="Breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                            <a href="/">Home</a>
                        </li>
                        <li
                            className="breadcrumb-item active"
                            aria-current="page"
                        >
                            Tasks
                        </li>
                    </ol>
                </nav>

                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <div>
                        <h1>Tasks</h1>
                        <p>View, organise and track all project tasks.</p>
                    </div>

                    <button
                        type="button"
                        className="new-task-button"
                    >
                        + New Task
                    </button>
                </div>
            </section>

            {/* Task Filters */}
            <TaskFilters />

            {/* Task Tabs */}
            <TaskTabs />

            {/* Task List */}
            <TaskList />

        </main>
    );
}
