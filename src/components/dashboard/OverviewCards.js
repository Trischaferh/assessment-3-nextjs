
export default function OverviewCards() {
    const cards = [
        {
            title: "Total Tasks",
            value: "Placeholder",
            style: "blue"
        },
        {
            title: "Open Tasks",
            value: "Placeholder",
            style: "teal"
        },
        {
            title: "Overdue Tasks",
            value: "Placeholder",
            style: "coral"
        },
        {
            title: "Milestones Due",
            value: "Placeholder",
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
