
/* =========================
   Task Tabs
========================= */

const tabs = [
    { id: "all", label: "All Tasks" },
    { id: "todo", label: "To Do" },
    { id: "in_progress", label: "In Progress" },
    { id: "done", label: "Completed" },
    { id: "overdue", label: "Overdue" }
];

export default function TaskTabs({
    activeStatus,
    setActiveStatus
}) {
    return (
        <div
            className="app-tabs mb-3"
            role="group"
            aria-label="Filter tasks by status"
        >
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    className={`app-tab ${activeStatus === tab.id ? "active" : ""}`}
                    aria-pressed={activeStatus === tab.id}
                    onClick={() => setActiveStatus(tab.id)}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
