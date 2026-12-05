
import authenticatedRequest from "../../lib/authenticatedApi";
import TaskListClient from "./TaskListClient";

/* =========================
   Task List
========================= */

export default async function TaskList() {

    const [tasksResponse, projectsResponse] = await Promise.all([
        authenticatedRequest("/tasks"),
        authenticatedRequest("/projects")
    ]);

    const tasks = tasksResponse.data.data;
    const projects = projectsResponse.data.data;

    return (
        <TaskListClient initialTasks={tasks} initialProjects={projects} />
    );
}
