
import AttachmentRow from "./AttachmentRow";

export default function AttachmentList({ attachments, totalCount, onEdit }) {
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
                    {attachments.length > 0 ? (
                        attachments.map((attachment) => (
                            <AttachmentRow
                                key={attachment.id}
                                attachment={attachment}
                                onEdit={onEdit}
                            />
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5">
                                No attachments found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            <div className="library-list-footer">
                <p>
                    Showing {attachments.length} of {totalCount} attachments
                </p>
            </div>
        </div>
    );
}