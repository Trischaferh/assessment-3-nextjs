
"use client";

import { useEffect, useRef } from "react";
import { X, FileText } from "lucide-react";

/* =========================
   Edit Attachment Modal
========================= */

export default function EditAttachmentModal({ attachment, onClose }) {
    const dialogRef = useRef(null);

    // Open the modal when an attachment is selected.
    useEffect(() => {
        if (attachment && dialogRef.current) {
            dialogRef.current.showModal();
        }
    }, [attachment]);

    // Close the modal and clear the selected attachment.
    function closeModal() {
        dialogRef.current?.close();
        onClose();
    }

    if (!attachment) {
        return null;
    }

    const filename = attachment.file_path?.split("/").pop() || "Unknown file";

    return (
        <dialog
            ref={dialogRef}
            className="attachment-edit-modal"
            aria-labelledby="attachment-modal-title"
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    closeModal();
                }
            }}
        >
            <div className="attachment-edit-content">

                {/* Modal header */}
                <header className="attachment-edit-header">
                    <div className="attachment-edit-heading">
                        <span className="attachment-edit-icon">
                            <FileText size={22} aria-hidden="true" />
                        </span>

                        <div>
                            <h2 id="attachment-modal-title">Edit Attachment</h2>
                            <p>{filename}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="attachment-modal-close"
                        onClick={closeModal}
                        aria-label="Close edit attachment modal"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </header>

                {/* Modal body */}
                <div className="attachment-edit-body">

                    <section className="attachment-edit-section">
                        <h3>Attachment Information</h3>

                        <p className="attachment-edit-description">
                            Update the details and association for this attachment.
                        </p>

                        <div className="attachment-edit-notice" role="note">
                            The API doesn&apos;t provide this file&apos;s current project or
                            task association. Select where it belongs again.
                        </div>
                    </section>

                    {/* Attachment details */}
                    <section className="attachment-edit-section">
                        <h3>File Details</h3>

                        <div className="attachment-edit-field">
                            <label htmlFor="attachment-filename">
                                File name
                            </label>

                            <input
                                id="attachment-filename"
                                type="text"
                                value={filename}
                                readOnly
                            />
                        </div>
                    </section>

                    {/* Attachment association */}
                    <section className="attachment-edit-section">
                        <h3>Association</h3>

                        <div className="attachment-edit-field">
                            <label htmlFor="attachment-type">
                                Associated with
                            </label>

                            <select id="attachment-type" defaultValue="">
                                <option value="" disabled>
                                    Select project or task
                                </option>
                                <option value="project">Project</option>
                                <option value="task">Task</option>
                            </select>
                        </div>

                        <div className="attachment-edit-field">
                            <label htmlFor="attachment-record">
                                Select record
                            </label>

                            <select id="attachment-record" defaultValue="" disabled>
                                <option value="">
                                    Select an association first
                                </option>
                            </select>
                        </div>
                    </section>

                    {/* Uploader */}
                    <section className="attachment-edit-section">
                        <h3>Upload Information</h3>

                        <div className="attachment-edit-field">
                            <label htmlFor="attachment-uploader">
                                Uploaded by
                            </label>

                            <input
                                id="attachment-uploader"
                                type="text"
                                value={attachment.uploaded_by?.name || "Unknown"}
                                readOnly
                            />
                        </div>
                    </section>

                </div>

                {/* Modal footer */}
                <footer className="attachment-edit-footer">
                    <button
                        type="button"
                        className="attachment-edit-cancel"
                        onClick={closeModal}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="attachment-edit-save"
                        disabled
                        title="Save functionality is not available yet"
                    >
                        Save Changes
                    </button>
                </footer>

            </div>
        </dialog>
    );
}
