
import authenticatedRequest from "../../lib/authenticatedApi";
import PeopleGridClient from "./PeopleGridClient";

/* =========================
   People Grid
========================= */

export default async function PeopleGrid() {
    // Retrieve users and tasks from JamJar
    const [usersResponse, tasksResponse] = await Promise.all([
        authenticatedRequest("/users"),
        authenticatedRequest("/tasks")
    ]);

    const users = usersResponse.data.data;
    const tasks = tasksResponse.data.data;

    // Match each user with their assigned tasks
    const people = users.map((user) => {
        const assignedTasks = tasks.filter(
            (task) => String(task.assigned_to?.id) === String(user.id)
        );

        const openTasks = assignedTasks.filter(
            (task) => task.status !== "done"
        ).length;

        // Split the name for the existing initials placeholder
        const nameParts = user.name.trim().split(/\s+/);

        return {
            id: user.id,
            name: user.name,
            firstName: nameParts[0] || "",
            lastName: nameParts.slice(1).join(" "),
            email: user.email?.address || "",
            emailVerified: Boolean(user.email?.verified),
            created: user.created,
            image: "",
            openTasks,
            assignedTasks
        };
    });

    return <PeopleGridClient people={people} />;
}
