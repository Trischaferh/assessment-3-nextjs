
export default function OverviewCards({ stats }) {
    const cards = [
        {
            title: "Total Projects",
            value: stats.totalProjects,
            style: "blue"
        },
        {
            title: "Open Tasks",
            value: stats.openTasks,
            style: "teal"
        },
        {
            title: "Overdue Tasks",
            value: stats.overdueTasks,
            style: "coral"
        },
        {
            title: "Milestones Due",
            value: stats.milestonesDue,
            style: "amber"
        }
    ];

    return (
        <div className="row g-3">
            {cards.map((card) => (
                <div className="col-6 col-lg-3" key={card.title}>
                    <div className={`app-card dashboard-card dashboard-card--${card.style}`}>
                        <h3>{card.title}</h3>
                        <p>{card.value}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}
