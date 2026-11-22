
import tasks from "../../data/tasks";

export default function TaskList() {
    return (
        <section className="app-card task-list" aria-label="Task list">

            <div className="table-responsive">
                <table className="table align-middle mb-0">

                    <thead>
                        <tr>
                            <th scope="col">Task</th>
                            <th scope="col">Project</th>
                            <th scope="col">Assignee</th>
                            <th scope="col">Due Date</th>
                            <th scope="col">Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tasks.map((task) => (
                            <tr key={task.id}>

                                <td>
                                    <span className="task-name">
                                        {task.title}
                                    </span>
                                </td>

                                <td>{task.project}</td>

                                <td>{task.assignee}</td>

                                <td>
                                    {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("en-AU", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric"
                                    })}
                                </td>

                                <td>
                                    <span className={`task-status task-status--${task.status}`}>
                                        {task.status.replace("-", " ")}
                                    </span>
                                </td>

                            </tr>
                        ))}
                    </tbody>

                </table>
            </div>

        </section>
    );
}
