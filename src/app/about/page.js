
import {
    FolderKanban,
    ListChecks,
    Users,
    Library
} from "lucide-react";

import "./about.css";

const features = [
    {
        icon: FolderKanban,
        title: "Projects",
        description: "Create projects and monitor their progress."
    },
    {
        icon: ListChecks,
        title: "Tasks",
        description: "Create, assign and track tasks and deadlines."
    },
    {
        icon: Users,
        title: "People",
        description: "View team members and their assigned work."
    },
    {
        icon: Library,
        title: "Library",
        description: "Manage project attachments and time logs."
    }
];

export default function AboutPage() {
    return (
        <main className="about-page">

            <section className="about-hero">
                <h1>About MyJamJar</h1>

                <p>
                    MyJamJar is my interpretation of the JamJar project
                    management dashboard. It recreates the core functionality
                    of the original platform, providing a workspace for
                    managing projects, tasks, team members and shared resources.
                </p>
            </section>

            <section className="about-features">
                <h2>Dashboard Features</h2>

                <div className="about-feature-grid">
                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <article
                                className="about-feature-card"
                                key={feature.title}
                            >
                                <Icon size={26} aria-hidden="true" />

                                <h3>{feature.title}</h3>

                                <p>{feature.description}</p>
                            </article>
                        );
                    })}
                </div>
            </section>

            <p className="about-closing">
                The aim of MyJamJar is to bring these features together
                in one accessible and easy-to-use dashboard.
            </p>

        </main>
    );
}
