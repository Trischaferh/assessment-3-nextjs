
"use client";

import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";

/* =========================
   Project Image Button
========================= */

export default function ProjectImageButton() {
    const dialogRef = useRef(null);

    function openDialog() {
        dialogRef.current?.showModal();
    }

    function closeDialog() {
        dialogRef.current?.close();
    }

    return (
        <>
            <div className="project-image-area">
                <div className="project-image-placeholder">
                    <ImagePlus size={36} aria-hidden="true" />

                    <button
                        type="button"
                        className="btn btn-outline-secondary project-image-add-button"
                        onClick={openDialog}
                    >
                        Add project image
                    </button>
                </div>
            </div>

            <dialog
                ref={dialogRef}
                className="project-image-dialog"
                aria-labelledby="project-image-dialog-title"
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeDialog();
                    }
                }}
            >
                <div className="project-image-dialog-content">
                    <div className="project-image-dialog-header">
                        <h2 id="project-image-dialog-title">
                            Add project image
                        </h2>

                        <button
                            type="button"
                            className="project-image-dialog-close"
                            onClick={closeDialog}
                            aria-label="Close dialog"
                        >
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="project-image-dialog-body">
                        <ImagePlus size={36} aria-hidden="true" />

                        <p className="mb-0">
                            Image uploads not supported yet.
                        </p>
                    </div>

                    <div className="project-image-dialog-footer">
                        <button
                            type="button"
                            className="btn btn-secondary project-image-close-button"
                            onClick={closeDialog}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </dialog>
        </>
    );
}
