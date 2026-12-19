
const statuses = [
    "Open",
    "In Progress",
    "Testing",
    "Resolved"
];

export default function BugBoard({
    bugs,
    onEdit,
    onStatusChange,
    disabled
}) {
    return (
        <div className="board-grid">
            {statuses.map(status => {
                const items = bugs.filter(
                    bug => bug.status === status
                );

                return (
                    <section className="board-column" key={status}>
                        <div className="column-heading">
                            <h3>{status}</h3>
                            <span>{items.length}</span>
                        </div>

                        {items.map(bug => (
                            <article
                                className="board-card"
                                key={bug._id}
                            >
                                <span className={`tag ${bug.severity.toLowerCase()}`}>
                                    {bug.severity}
                                </span>

                                <h4>{bug.title}</h4>
                                <p>{bug.project}</p>

                                <p className="muted">
                                    {bug.assignedTo || "Unassigned"}
                                </p>

                                <label className="status-label">
                                    Move to
                                    <select
                                        value={bug.status}
                                        disabled={disabled}
                                        onChange={event =>
                                            onStatusChange(
                                                bug,
                                                event.target.value
                                            )
                                        }
                                    >
                                        {statuses.map(value => (
                                            <option
                                                key={value}
                                                value={value}
                                            >
                                                {value}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <button
                                    className="secondary-button"
                                    onClick={() => onEdit(bug)}
                                    disabled={disabled}
                                >
                                    Edit details
                                </button>
                            </article>
                        ))}

                        {!items.length && (
                            <p className="board-empty">No issues</p>
                        )}
                    </section>
                );
            })}
        </div>
    );
}
