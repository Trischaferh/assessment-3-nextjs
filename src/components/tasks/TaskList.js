
import authenticatedRequest from "../../lib/authenticatedApi";
import TaskListClient from "./TaskListClient";

/* =========================
   Task List
========================= */

export default async function TaskList() {

    const [tasksResponse, projectsResponse, usersResponse] = await Promise.all([
        authenticatedRequest("/tasks"),
        authenticatedRequest("/projects"),
        authenticatedRequest("/users")
    ]);

    const tasks = tasksResponse.data.data;
    const projects = projectsResponse.data.data;
    const users = usersResponse.data.data.map(({ id, name }) => ({ id, name }));

    return (
        <TaskListClient
            initialTasks={tasks}
            initialProjects={projects}
            initialUsers={users}
        />
    );
}
