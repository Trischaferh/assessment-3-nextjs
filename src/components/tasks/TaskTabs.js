const tabs = [
    { id: "all", label: "All Tasks" },
    { id: "to-do", label: "To Do" },
    { id: "in-progress", label: "In Progress" },
    { id: "completed", label: "Completed" }
];

export default function TaskTabs() {
    return (
        <div className="task-tabs mb-3" role="group" aria-label="Filter tasks by status">

            {tabs.map((tab, index) => (
                <button
                    key={tab.id}
                    type="button"
                    className={`task-tab ${index === 0 ? "active" : ""}`}
                    aria-pressed={index === 0}
                >
                    {tab.label}
                </button>
            ))}

        </div>
    );
}