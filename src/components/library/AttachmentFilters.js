
export default function AttachmentFilters({ searchTerm, onSearchChange }) {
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
                    value={searchTerm}
                    onChange={(event) => onSearchChange(event.target.value)}
                />
            </div>

            {/* Sort */}
            <div className="attachment-sort">
                <label htmlFor="attachment-sort">Sort By</label>
                <select
                    id="attachment-sort"
                    className="form-select"
                    defaultValue="newest"
                    disabled
                    title="Date sorting is unavailable because the API does not provide an attachment date."
                >
                    <option value="newest">Newest first</option>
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
