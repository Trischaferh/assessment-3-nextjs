
import Link from "next/link";
import LibraryTabs from "../../components/library/LibraryTabs";
import "../../components/library/Library.css";

export default function LibraryPage() {
    return (
        <main className="container mt-3 pb-4">

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-3">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                        <Link href="/">Dashboard</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                        Library
                    </li>
                </ol>
            </nav>

            {/* Page heading */}
            <div className="library-page-header mb-4">
                <div>
                    <h1>Library</h1>
                    <p>Manage project attachments and recorded time.</p>
                </div>
            </div>

            {/* Library content */}
            <LibraryTabs />

        </main>
    );
}
