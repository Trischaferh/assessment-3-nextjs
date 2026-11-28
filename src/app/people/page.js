import "../../components/people/People.css";
import Link from "next/link";
import PeopleGrid from "../../components/people/PeopleGrid";

export default function PeoplePage() {
    return (
        <main className="container mt-3 pb-4">

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-3">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                        <Link href="/">Dashboard</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                        People
                    </li>
                </ol>
            </nav>

            {/* Page heading */}
            <div className="people-page-header mb-4">
                <div>
                    <h1>People</h1>
                    <p>View team members and keep track of their assigned work.</p>
                </div>
            </div>

            {/* Team members */}
            <PeopleGrid />

        </main>
    );
}
