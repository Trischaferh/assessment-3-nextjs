
export default function AttachmentFilters() {
    return (
        <div className="attachment-filters">

            {/* Search */}
            <div className="attachment-search">
                <label htmlFor="attachment-search">Search</label>
                <input
                    type="search"
                    id="attachment-search"
                    className="form-control"
                    placeholder="Search attachments..."
                />
            </div>

            {/* Sort */}
            <div className="attachment-sort">
                <label htmlFor="attachment-sort">Sort By</label>
                <select
                    id="attachment-sort"
                    className="form-select"
                    defaultValue="newest"
                >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>
            </div>

            {/* Items per page */}
            <div className="attachment-page-size">
                <label htmlFor="attachment-page-size">Per page</label>
                <select
                    id="attachment-page-size"
                    className="form-select"
                    defaultValue="10"
                >
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="30">30</option>
                    <option value="50">50</option>
                </select>
            </div>

            {/* Add attachment */}
            <div className="attachment-add">
                <button type="button" className="library-add-button">
                    <span aria-hidden="true">+</span>
                    Add Attachment
                </button>
            </div>

        </div>
    );
}
