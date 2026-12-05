
"use client";

import { useEffect, useRef, useState } from "react";

import ProjectOverview from "./ProjectOverview";
import ProjectTasks from "./ProjectTasks";
import ProjectMilestones from "./ProjectMilestones";
import ProjectDiscussion from "./ProjectDiscussion";

/* =========================
   Tab Configuration
========================= */

const tabs = [
    { id: "overview", label: "Overview" },
    { id: "tasks", label: "Tasks" },
    { id: "milestones", label: "Milestones" },
    { id: "discussion", label: "Discussion" }
];

/* =========================
   Date Helpers
========================= */

function getPerthDate() {
    const dateParts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Australia/Perth",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const parts = Object.fromEntries(
        dateParts.map(({ type, value }) => [type, value])
    );

    return `${parts.year}-${parts.month}-${parts.day}`;
}

function formatDate(date) {
    if (!date) return "No date available";

    return new Intl.DateTimeFormat("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}

/* =========================
   Project Tabs Component
========================= */

export default function ProjectTabs({
    project,
    tasks = [],
    milestones = [],
    comments = [],
    targetTaskId = null
}) {
    const [activeTab, setActiveTab] = useState(targetTaskId ? "tasks" : "overview");
    const [activeTaskFilter, setActiveTaskFilter] = useState("all");
    const [currentMilestones, setCurrentMilestones] = useState(milestones);

    const tabRefs = useRef([]);

    const today = getPerthDate();

    useEffect(() => {
        setActiveTab(targetTaskId ? "tasks" : "overview");
    }, [targetTaskId]);

    // Calculate task totals
    const taskCounts = {
        todo: tasks.filter((task) => task.status === "todo").length,

        inProgress: tasks.filter(
            (task) => task.status === "in_progress"
        ).length,

        done: tasks.filter(
            (task) => task.status === "done"
        ).length,

        overdue: tasks.filter(
            (task) =>
                task.status !== "done" &&
                task.due_date &&
                task.due_date < today
        ).length
    };

    // Summary cards
    const summaryCards = [
        {
            title: "To Do",
            value: taskCounts.todo,
            filter: "todo",
            style: "blue"
        },
        {
            title: "In Progress",
            value: taskCounts.inProgress,
            filter: "in_progress",
            style: "teal"
        },
        {
            title: "Done",
            value: taskCounts.done,
            filter: "done",
            style: "coral"
        },
        {
            title: "Overdue",
            value: taskCounts.overdue,
            filter: "overdue",
            style: "amber"
        }
    ];

    // Find the next incomplete milestones
    const upcomingMilestones = currentMilestones
        .filter(
            (milestone) =>
                !milestone.completed_at &&
                milestone.due_date
        )
        .sort((a, b) =>
            a.due_date.localeCompare(b.due_date)
        )
        .slice(0, 3);

    // Find the latest project discussions
    const recentComments = [...comments]
        .sort((a, b) =>
            (b.created?.string || "").localeCompare(
                a.created?.string || ""
            )
        )
        .slice(0, 3);

    // Handle keyboard navigation between tabs
    function handleTabKeyDown(event, currentIndex) {
        let nextIndex;

        switch (event.key) {
            case "ArrowRight":
                nextIndex = (currentIndex + 1) % tabs.length;
                break;

            case "ArrowLeft":
                nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                break;

            case "Home":
                nextIndex = 0;
                break;

            case "End":
                nextIndex = tabs.length - 1;
                break;

            default:
                return;
        }

        event.preventDefault();

        setActiveTab(tabs[nextIndex].id);
        tabRefs.current[nextIndex]?.focus();
    }

    // Open the Tasks tab with a selected filter
    function openTasks(filter) {
        setActiveTaskFilter(filter);
        setActiveTab("tasks");
    }

    return (
        <section aria-label="Project information">

            {/* Tab Navigation */}
            <div
                className="app-tabs mb-4"
                role="tablist"
                aria-label="Project sections"
            >
                {tabs.map((tab, index) => {
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            ref={(element) => {
                                tabRefs.current[index] = element;
                            }}
                            id={`tab-${tab.id}`}
                            type="button"
                            role="tab"
                            className={`app-tab ${isActive ? "active" : ""}`}
                            aria-selected={isActive}
                            aria-controls={`panel-${tab.id}`}
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => setActiveTab(tab.id)}
                            onKeyDown={(event) =>
                                handleTabKeyDown(event, index)
                            }
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
                tabIndex={0}
            >

                {/* Overview */}
                {activeTab === "overview" && (
                    <ProjectOverview
                        summaryCards={summaryCards}
                        upcomingMilestones={upcomingMilestones}
                        recentComments={recentComments}
                        formatDate={formatDate}
                        openTasks={openTasks}
                        setActiveTab={setActiveTab}
                    />
                )}

                {/* Tasks */}
                {activeTab === "tasks" && (
                    <ProjectTasks
                        tasks={tasks}
                        activeTaskFilter={activeTaskFilter}
                        setActiveTaskFilter={setActiveTaskFilter}
                        today={today}
                        formatDate={formatDate}
                        targetTaskId={targetTaskId}
                    />
                )}

                {/* Milestones */}
                {activeTab === "milestones" && (
                    <ProjectMilestones
                        milestones={currentMilestones}
                        setMilestones={setCurrentMilestones}
                        projectId={project.id}
                        workspaceId={project.workspace?.id}
                        formatDate={formatDate}
                    />
                )}

                {/* Discussion */}
                {activeTab === "discussion" && (
                    <ProjectDiscussion comments={comments} />
                )}

            </div>
        </section>
    );
}
