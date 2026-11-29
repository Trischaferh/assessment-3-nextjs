
"use client";

import { useState, useEffect } from "react";
import AttachmentFilters from "./AttachmentFilters";
import AttachmentList from "./AttachmentList";
import EditAttachmentModal from "./EditAttachmentModal";

/* =========================
   Library Tabs
========================= */

export default function LibraryTabs() {
    const [activeTab, setActiveTab] = useState("attachments");
    const [attachments, setAttachments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedAttachment, setSelectedAttachment] = useState(null);

    useEffect(() => {
        async function fetchAttachments() {
            try {
                const response = await fetch("/api/attachments");

                if (!response.ok) {
                    throw new Error("Unable to fetch attachments.");
                }

                const result = await response.json();
                setAttachments(result.data || []);

            } catch (error) {
                console.error("Error loading attachments:", error);
                setError("Unable to load attachments.");
            } finally {
                setLoading(false);
            }
        }

        fetchAttachments();
    }, []);

    // Store the attachment selected for editing.
    function handleEdit(attachment) {
        console.log("Edit clicked:", attachment);
        setSelectedAttachment(attachment);
    }

    // Filter attachments by filename or uploader.
    const filteredAttachments = attachments.filter((attachment) => {
        const filename = attachment.file_path?.split("/").pop() || "";
        const uploader = attachment.uploaded_by?.name || "";

        const search = searchTerm.toLowerCase();

        return (
            filename.toLowerCase().includes(search) ||
            uploader.toLowerCase().includes(search)
        );
    });

    return (
        <section className="library-content">

            {/* Tab navigation */}
            <div
                className="app-tabs"
                role="tablist"
                aria-label="Library sections"
            >
                <button
                    type="button"
                    role="tab"
                    id="attachments-tab"
                    aria-selected={activeTab === "attachments"}
                    aria-controls="attachments-panel"
                    className={`app-tab ${activeTab === "attachments" ? "active" : ""}`}
                    onClick={() => setActiveTab("attachments")}
                >
                    Attachments
                    <span className="library-tab-count">{attachments.length}</span>
                </button>

                <button
                    type="button"
                    role="tab"
                    id="time-logs-tab"
                    aria-selected={activeTab === "timeLogs"}
                    aria-controls="time-logs-panel"
                    className={`app-tab ${activeTab === "timeLogs" ? "active" : ""}`}
                    onClick={() => setActiveTab("timeLogs")}
                >
                    Time Logs
                    <span className="library-tab-count">0</span>
                </button>
            </div>

            {/* Tab content */}
            {activeTab === "attachments" ? (
                <div
                    id="attachments-panel"
                    role="tabpanel"
                    aria-labelledby="attachments-tab"
                    className="library-tab-panel"
                >
                    <AttachmentFilters
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                    />

                    {loading ? (
                        <p>Loading attachments...</p>
                    ) : error ? (
                        <p role="alert">{error}</p>
                    ) : (
                        <AttachmentList
                            attachments={filteredAttachments}
                            totalCount={attachments.length}
                            onEdit={handleEdit}
                        />
                    )}
                </div>
            ) : (
                <div
                    id="time-logs-panel"
                    role="tabpanel"
                    aria-labelledby="time-logs-tab"
                    className="library-tab-panel"
                >
                    <p>Time logs will appear here.</p>
                </div>
            )}

            {/* Edit attachment modal */}
            <EditAttachmentModal
                attachment={selectedAttachment}
                onClose={() => setSelectedAttachment(null)}
            />

        </section>
    );
}
