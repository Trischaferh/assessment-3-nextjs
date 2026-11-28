
import attachments from "../../data/attachments";
import AttachmentRow from "./AttachmentRow";

export default function AttachmentList() {
    return (
        <div className="library-table-wrapper">
            <table className="table library-table">
                <thead>
                    <tr>
                        <th scope="col">File</th>
                        <th scope="col">Type</th>
                        <th scope="col">Size</th>
                        <th scope="col">Date Added</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {attachments.map((attachment) => (
                        <AttachmentRow
                            key={attachment.id}
                            attachment={attachment}
                        />
                    ))}
                </tbody>
            </table>

            <div className="library-list-footer">
                <p>
                    Showing 1–{attachments.length} of {attachments.length} attachments
                </p>
            </div>
        </div>
    );
}
