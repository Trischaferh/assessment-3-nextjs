import OverviewCards from "../components/dashboard/OverviewCards";
import UrgentTasks from "../components/dashboard/UrgentTasks";
import ProjectProgress from "../components/dashboard/ProjectProgress";
import RecentDiscussions from "../components/dashboard/RecentDiscussions";

export default function DashboardPage() {
    return (
        <main className="container mt-3 pb-4">

            <section className="dashboard-welcome">
                <h1>Dashboard</h1>
                <p>An overview of projects, tasks and activity.</p>
            </section>

            <div className="row g-3">

                <div className="col-12">
                    <OverviewCards />
                </div>

                <div className="col-lg-6">
                    <UrgentTasks />
                </div>

                <div className="col-lg-6">
                    <ProjectProgress />
                </div>

                <div className="col-12">
                    <RecentDiscussions />
                </div>

            </div>

        </main>
    );
}