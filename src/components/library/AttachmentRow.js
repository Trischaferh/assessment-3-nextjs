
import {
    FileText,
    FileSpreadsheet,
    FileImage,
    File,
    Download
} from "lucide-react";

const fileIcons = {
    pdf: FileText,
    doc: FileText,
    docx: FileText,
    xls: FileSpreadsheet,
    xlsx: FileSpreadsheet,
    csv: FileSpreadsheet,
    jpg: FileImage,
    jpeg: FileImage,
    png: FileImage,
    gif: FileImage
};

const fileColours = {
    pdf: "attachment-icon--pdf",
    doc: "attachment-icon--word",
    docx: "attachment-icon--word",
    xls: "attachment-icon--excel",
    xlsx: "attachment-icon--excel",
    csv: "attachment-icon--csv",
    jpg: "attachment-icon--image",
    jpeg: "attachment-icon--image",
    png: "attachment-icon--image",
    gif: "attachment-icon--image"
};

export default function AttachmentRow({ attachment, onEdit }) {
    const filename = attachment.file_path?.split("/").pop() || "Unknown file";

    const displayFilename = filename.length > 45
        ? `${filename.substring(0, 42)}...`
        : filename;

    const fileType = filename.includes(".")
        ? filename.split(".").pop().toLowerCase()
        : "";

    const Icon = fileIcons[fileType] || File;

    return (
        <tr>
            {/* File */}
            <td data-label="File">
                <div className="attachment-file">
                    <div className={`attachment-icon ${fileColours[fileType] || ""}`}>
                        <Icon size={20} aria-hidden="true" />
                    </div>

                    <span
                        className="attachment-filename"
                        title={filename}
                    >
                        {displayFilename}
                    </span>

                    {/* Download placeholder */}
                    <span
                        className="attachment-download"
                        title="Download functionality coming soon"
                        aria-label="Download not available yet"
                    >
                        <Download size={14} aria-hidden="true" />
                        <span>Download</span>
                    </span>
                </div>
            </td>

            {/* File type */}
            <td data-label="Type">
                {fileType ? fileType.toUpperCase() : "Unknown"}
            </td>

            {/* File size */}
            <td data-label="Size">—</td>

            {/* Date added */}
            <td data-label="Date Added">—</td>

            {/* Actions */}
            <td data-label="Actions">
                <div className="attachment-actions">
                    <button
                        type="button"
                        className="attachment-action attachment-action--edit"
                        aria-label={`Edit ${filename}`}
                        onClick={() => onEdit(attachment)}
                    >
                        <span aria-hidden="true">✎</span>
                    </button>

                    <button
                        type="button"
                        className="attachment-action attachment-action--delete"
                        aria-label={`Delete ${filename}`}
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
            </td>
        </tr>
    );
}
