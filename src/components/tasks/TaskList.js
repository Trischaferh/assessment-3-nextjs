
import authenticatedRequest from "../../lib/authenticatedApi";
import TaskListClient from "./TaskListClient";

/* =========================
   Task List
========================= */

export default async function TaskList() {

    // Retrieve tasks from JamJar
    const tasksResponse = await authenticatedRequest("/tasks");

    const tasks = tasksResponse.data.data;

    return (
        <TaskListClient initialTasks={tasks} />
    );
}
