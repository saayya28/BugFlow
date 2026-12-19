
import { Pencil, Trash2, Bug } from "lucide-react";

export default function BugTable({
    bugs,
    onEdit,
    onDelete,
    disabled = false
}) {
    if (!bugs.length) {
        return (
            <div className="empty-state">
                <Bug size={36} />
                <h3>No bugs found</h3>
                <p>Report a bug or change your search filters.</p>
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <table className="bug-table">
                <thead>
                    <tr>
                        <th>Issue</th>
                        <th>Project</th>
                        <th>Severity</th>
                        <th>Status</th>
                        <th>Assigned to</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {bugs.map(bug => (
                        <tr key={bug._id}>
                            <td>
                                <strong>{bug.title}</strong>
                                <small>
                                    {new Date(
                                        bug.createdAt
                                    ).toLocaleDateString()}
                                </small>
                            </td>

                            <td>{bug.project}</td>

                            <td>
                                <span className={`tag ${bug.severity.toLowerCase()}`}>
                                    {bug.severity}
                                </span>
                            </td>

                            <td>
                                <span className={`tag ${bug.status.toLowerCase().replaceAll(" ", "-")}`}>
                                    {bug.status}
                                </span>
                            </td>

                            <td>{bug.assignedTo || "Unassigned"}</td>

                            <td>
                                <div className="table-actions">
                                    <button
                                        className="icon-button"
                                        title="Edit bug"
                                        aria-label={`Edit ${bug.title}`}
                                        onClick={() => onEdit(bug)}
                                        disabled={disabled}
                                    >
                                        <Pencil size={17} />
                                    </button>

                                    <button
                                        className="icon-button delete-button"
                                        title="Delete bug"
                                        aria-label={`Delete ${bug.title}`}
                                        onClick={() => onDelete(bug)}
                                        disabled={disabled}
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
