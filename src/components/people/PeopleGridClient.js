
"use client";

import { useEffect, useRef, useState } from "react";
import PersonCard from "./PersonCard";

/* =========================
   People Grid Client
========================= */

export default function PeopleGridClient({ people }) {
    const [selectedPerson, setSelectedPerson] = useState(null);
    const dialogRef = useRef(null);

    // Open and close the modal when a person is selected
    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (selectedPerson && !dialog.open) {
            dialog.showModal();
        } else if (!selectedPerson && dialog.open) {
            dialog.close();
        }
    }, [selectedPerson]);

    // Format how long ago the person joined
    function formatJoinedDate(created) {
        const dateValue =
            created?.string ||
            created?.date ||
            created;

        // Use the API's human-readable date when available
        if (created?.human) {
            return created.human;
        }

        if (!dateValue) {
            return "Date unavailable";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        const seconds = Math.floor(
            (Date.now() - date.getTime()) / 1000
        );

        if (seconds < 60) return "Just joined";

        const intervals = [
            { seconds: 31536000, label: "year" },
            { seconds: 2592000, label: "month" },
            { seconds: 604800, label: "week" },
            { seconds: 86400, label: "day" },
            { seconds: 3600, label: "hour" },
            { seconds: 60, label: "minute" }
        ];

        for (const interval of intervals) {
            const amount = Math.floor(seconds / interval.seconds);

            if (amount >= 1) {
                return `${amount} ${interval.label}${amount > 1 ? "s" : ""} ago`;
            }
        }

        return "Just joined";
    }

    // Get today's date in Perth
    function getToday() {
        return new Intl.DateTimeFormat("en-CA", {
            timeZone: "Australia/Perth",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());
    }

    // Check whether an unfinished task is overdue
    function isOverdue(task) {
        if (!task.due_date || task.status === "done") {
            return false;
        }

        const dueDate = String(task.due_date).slice(0, 10);

        return dueDate < getToday();
    }

    // Format task due dates
    function formatDueDate(dateValue) {
        if (!dateValue) return "No due date";

        const date = new Date(`${String(dateValue).slice(0, 10)}T00:00:00`);

        if (Number.isNaN(date.getTime())) {
            return "No due date";
        }

        return new Intl.DateTimeFormat("en-AU", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(date);
    }

    // Close the modal
    function closeModal() {
        setSelectedPerson(null);
    }

    return (
        <>
            {/* Team Members */}
            <section
                className="people-grid"
                aria-label="Team members"
            >
                <div className="row g-4">
                    {people.map((person, index) => (
                        <div
                            className="col-6 col-sm-4 col-md-3 col-xl"
                            key={person.id}
                        >
                            <PersonCard
                                person={person}
                                index={index}
                                onClick={() => setSelectedPerson(person)}
                            />
                        </div>
                    ))}
                </div>

                {people.length === 0 && (
                    <p className="text-secondary">
                        No team members found.
                    </p>
                )}
            </section>

            {/* Person Details Modal */}
            <dialog
                ref={dialogRef}
                className="person-modal"
                aria-labelledby="person-modal-title"
                onClose={closeModal}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeModal();
                    }
                }}
            >
                {selectedPerson && (
                    <>
                        {/* Modal Header */}
                        <div className="person-modal-header">
                            <div className="person-modal-identity">
                                <div className="person-modal-avatar">
                                    <span>
                                        {selectedPerson.firstName.charAt(0)}
                                        {selectedPerson.lastName
                                            .split(" ")
                                            .filter(Boolean)
                                            .pop()
                                            ?.charAt(0) || ""}
                                    </span>
                                </div>

                                <div>
                                    <h2 id="person-modal-title">
                                        {selectedPerson.name}
                                    </h2>

                                    <p>{selectedPerson.email}</p>

                                    <span className="person-modal-joined">
                                        Joined {formatJoinedDate(selectedPerson.created)}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="person-modal-close"
                                onClick={closeModal}
                                aria-label="Close person details"
                            >
                                &times;
                            </button>
                        </div>

                        {/* Verification Status */}
                        <div className="person-modal-verification">
                            {selectedPerson.emailVerified ? (
                                <span className="person-verified">
                                    <span aria-hidden="true">✓</span>
                                    Verified
                                </span>
                            ) : (
                                <span className="person-unverified">
                                    Not verified
                                </span>
                            )}
                        </div>

                        {/* Assigned Tasks */}
                        <section
                            className="person-modal-tasks"
                            aria-labelledby="person-modal-tasks-title"
                        >
                            <div className="person-modal-section-heading">
                                <h3 id="person-modal-tasks-title">
                                    Assigned Tasks
                                </h3>

                                <span>
                                    {selectedPerson.assignedTasks.length}
                                </span>
                            </div>

                            {selectedPerson.assignedTasks.length > 0 ? (
                                <ul className="person-task-list">
                                    {selectedPerson.assignedTasks.map((task) => (
                                        <li key={task.id}>
                                            <div className="person-task-details">
                                                <strong>{task.name}</strong>

                                                <span>
                                                    Due: {formatDueDate(task.due_date)}
                                                </span>
                                            </div>

                                            <div className="person-task-badges">
                                                {task.status === "in_progress" && (
                                                    <span className="person-status person-status--progress">
                                                        In Progress
                                                    </span>
                                                )}

                                                {isOverdue(task) && (
                                                    <span className="person-status person-status--overdue">
                                                        Overdue
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="person-no-tasks">
                                    No tasks are currently assigned to this person.
                                </p>
                            )}
                        </section>
                    </>
                )}
            </dialog>
        </>
    );
}
