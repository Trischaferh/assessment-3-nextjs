
import authenticatedRequest from "./authenticatedApi";

export async function getDashboardStats() {
    // Retrieve projects, tasks and milestones from JamJar
    const [projectsResponse, tasksResponse, milestonesResponse] = await Promise.all([
        authenticatedRequest("/projects"),
        authenticatedRequest("/tasks"),
        authenticatedRequest("/milestones")
    ]);

    const projects = projectsResponse.data.data;
    const tasks = tasksResponse.data.data;
    const milestones = milestonesResponse.data.data;

    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate project statistics
    const totalProjects = projects.length;

    // Calculate task statistics
    const openTasks = tasks.filter(
        (task) => task.status !== "done"
    ).length;

    const overdueTasks = tasks.filter((task) => {
        if (!task.due_date || task.status === "done") {
            return false;
        }

        const dueDate = new Date(task.due_date);
        dueDate.setHours(0, 0, 0, 0);

        return dueDate < today;
    }).length;

    // Count all incomplete milestones that have a due date
    const milestonesDue = milestones.filter(
        (milestone) => milestone.due_date && !milestone.completed_at
    ).length;

    // Return the calculated dashboard statistics
    return {
        totalProjects,
        openTasks,
        overdueTasks,
        milestonesDue
    };
}
