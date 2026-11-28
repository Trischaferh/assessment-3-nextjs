
import {
    FileText,
    FileSpreadsheet,
    FileImage,
    File
} from "lucide-react";

const fileIcons = {
    pdf: FileText,
    word: FileText,
    excel: FileSpreadsheet,
    csv: FileSpreadsheet,
    image: FileImage
};

const fileColours = {
    pdf: "attachment-icon--pdf",
    word: "attachment-icon--word",
    excel: "attachment-icon--excel",
    csv: "attachment-icon--csv",
    image: "attachment-icon--image"
};

export default function AttachmentRow({ attachment }) {
    const Icon = fileIcons[attachment.fileType] || File;

    const formattedDate = new Date(
        `${attachment.dateAdded}T00:00:00`
    ).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    return (
        <tr>
            <td>
                <div className="attachment-file">
                    <div className={`attachment-icon ${fileColours[attachment.fileType] || ""}`}>
                        <Icon size={20} aria-hidden="true" />
                    </div>
                    <span className="attachment-filename">
                        {attachment.filename}
                    </span>
                </div>
            </td>

            <td>{attachment.fileType.toUpperCase()}</td>

            <td>{attachment.fileSize}</td>

            <td>{formattedDate}</td>

            <td>
                <div className="attachment-actions">
                    <button
                        type="button"
                        className="attachment-action attachment-action--edit"
                        aria-label={`Edit ${attachment.filename}`}
                    >
                        <span aria-hidden="true">✎</span>
                    </button>

                    <button
                        type="button"
                        className="attachment-action attachment-action--delete"
                        aria-label={`Delete ${attachment.filename}`}
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
            </td>
        </tr>
    );
}
