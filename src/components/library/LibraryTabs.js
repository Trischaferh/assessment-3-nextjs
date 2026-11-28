
"use client";

import { useState } from "react";
import attachments from "../../data/attachments";
import timeLogs from "../../data/timeLogs";
import AttachmentFilters from "./AttachmentFilters";
import AttachmentList from "./AttachmentList";

export default function LibraryTabs() {
    const [activeTab, setActiveTab] = useState("attachments");

    return (
        <section className="library-content">

            {/* Tab navigation */}
            <div className="library-tabs" role="tablist" aria-label="Library sections">
                <button
                    type="button"
                    role="tab"
                    id="attachments-tab"
                    aria-selected={activeTab === "attachments"}
                    aria-controls="attachments-panel"
                    className={`library-tab ${activeTab === "attachments" ? "active" : ""}`}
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
                    className={`library-tab ${activeTab === "timeLogs" ? "active" : ""}`}
                    onClick={() => setActiveTab("timeLogs")}
                >
                    Time Logs
                    <span className="library-tab-count">{timeLogs.length}</span>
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
                    <AttachmentFilters />
                    <AttachmentList />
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

        </section>
    );
}
