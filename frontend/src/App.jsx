
import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";

import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import BugTable from "./components/BugTable";
import BugBoard from "./components/BugBoard";
import BugForm from "./components/BugForm";

import {
    getBugs,
    createBug,
    updateBug,
    deleteBug,
    getErrorMessage
} from "./api/bugApi";

import "./App.css";

export default function App() {
    const [page, setPage] = useState("Dashboard");
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [editingBug, setEditingBug] = useState(null);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [severity, setSeverity] = useState("");
    const [project, setProject] = useState("");
    const [sort, setSort] = useState("desc");

    const busy = loading || saving;

    // Load bugs from MongoDB through the backend API
    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const data = await getBugs();

                if (!cancelled) setBugs(data);
            } catch (err) {
                if (!cancelled) {
                    setError(getErrorMessage(err));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, []);

    async function refresh() {
        setLoading(true);
        setError("");

        try {
            setBugs(await getBugs());
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    function openCreate() {
        setEditingBug(null);
        setMessage("");
        setPage("Report Bug");
    }

    function openEdit(bug) {
        setEditingBug(bug);
        setMessage("");
        setPage("Edit Bug");
    }

    async function handleSave(data) {
        setSaving(true);
        setError("");

        try {
            if (editingBug) {
                const updated = await updateBug(
                    editingBug._id,
                    data
                );

                setBugs(previous => previous.map(bug =>
                    bug._id === updated._id ? updated : bug
                ));

                setMessage("Bug updated successfully.");
            } else {
                const created = await createBug(data);

                setBugs(previous => [created, ...previous]);
                setMessage("Bug reported successfully.");
            }

            setEditingBug(null);
            setPage("All Bugs");
        } catch (err) {
            throw new Error(getErrorMessage(err),{ cause: err });
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(bug) {
        if (!window.confirm(`Delete "${bug.title}"?`)) {
            return;
        }

        setSaving(true);
        setError("");

        try {
            await deleteBug(bug._id);

            setBugs(previous => previous.filter(
                item => item._id !== bug._id
            ));

            setMessage("Bug deleted successfully.");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    async function handleStatusChange(bug, newStatus) {
        if (bug.status === newStatus) return;

        setSaving(true);
        setError("");

        try {
            const updated = await updateBug(bug._id, {
                status: newStatus
            });

            setBugs(previous => previous.map(item =>
                item._id === updated._id ? updated : item
            ));

            setMessage("Bug status updated.");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    const filteredBugs = bugs
        .filter(bug =>
            bug.title.toLowerCase().includes(
                search.trim().toLowerCase()
            ) &&
            (!status || bug.status === status) &&
            (!severity || bug.severity === severity) &&
            (!project || bug.project === project)
        )
        .sort((a, b) =>
            sort === "asc"
                ? new Date(a.createdAt) - new Date(b.createdAt)
                : new Date(b.createdAt) - new Date(a.createdAt)
        );

    const projects = [...new Set(
        bugs.map(bug => bug.project)
    )].sort();

    const descriptions = {
        Dashboard: "Monitor software issues and resolution progress.",
        "All Bugs": "Search, organize and manage reported issues.",
        "Bug Board": "Track issues across each stage of development.",
        "Report Bug": "Create a new software issue.",
        "Edit Bug": "Update the reported issue."
    };

    return (
        <div className="app-shell">
            <Sidebar
                page={page}
                setPage={setPage}
                onCreate={openCreate}
                disabled={busy}
            />

            <main className="workspace">
                <header className="topbar">
                    <div>
                        <h1>{page}</h1>
                        <p>{descriptions[page]}</p>
                    </div>

                    <div className="topbar-actions">
                        <button
                            className="secondary-button"
                            onClick={refresh}
                            disabled={busy}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            className="primary-button"
                            onClick={openCreate}
                            disabled={busy}
                        >
                            <Plus size={18} />
                            Report Bug
                        </button>
                    </div>
                </header>

                {error && (
                    <div className="alert error" role="alert">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="alert success" role="status">
                        {message}
                        <button onClick={() => setMessage("")}>
                            Dismiss
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="panel">Loading bugs...</div>
                ) : (
                    <>
                        {page === "Dashboard" && (
                            <>
                                <Dashboard bugs={bugs} />

                                <section className="panel">
                                    <div className="panel-heading">
                                        <h3>Recent bugs</h3>
                                        <button
                                            className="secondary-button"
                                            onClick={() => setPage("All Bugs")}
                                        >
                                            View all
                                        </button>
                                    </div>

                                    <BugTable
                                        bugs={bugs.slice(0, 5)}
                                        onEdit={openEdit}
                                        onDelete={handleDelete}
                                        disabled={busy}
                                    />
                                </section>
                            </>
                        )}

                        {page === "All Bugs" && (
                            <section className="panel">
                                <div className="filters">
                                    <div className="search-box">
                                        <Search size={18} />
                                        <input
                                            placeholder="Search bugs..."
                                            aria-label="Search bug titles"
                                            value={search}
                                            onChange={event =>
                                                setSearch(event.target.value)
                                            }
                                        />
                                    </div>

                                    <select
                                        aria-label="Filter status"
                                        value={status}
                                        onChange={event =>
                                            setStatus(event.target.value)
                                        }
                                    >
                                        <option value="">All Statuses</option>
                                        {["Open", "In Progress", "Testing", "Resolved"].map(value => (
                                            <option key={value}>{value}</option>
                                        ))}
                                    </select>

                                    <select
                                        aria-label="Filter severity"
                                        value={severity}
                                        onChange={event =>
                                            setSeverity(event.target.value)
                                        }
                                    >
                                        <option value="">All Severities</option>
                                        {["Critical", "High", "Medium", "Low"].map(value => (
                                            <option key={value}>{value}</option>
                                        ))}
                                    </select>

                                    <select
                                        aria-label="Filter project"
                                        value={project}
                                        onChange={event =>
                                            setProject(event.target.value)
                                        }
                                    >
                                        <option value="">All Projects</option>
                                        {projects.map(value => (
                                            <option key={value}>{value}</option>
                                        ))}
                                    </select>

                                    <select
                                        aria-label="Sort bugs"
                                        value={sort}
                                        onChange={event =>
                                            setSort(event.target.value)
                                        }
                                    >
                                        <option value="desc">Newest first</option>
                                        <option value="asc">Oldest first</option>
                                    </select>

                                    <button
                                        className="secondary-button"
                                        onClick={() => {
                                            setSearch("");
                                            setStatus("");
                                            setSeverity("");
                                            setProject("");
                                            setSort("desc");
                                        }}
                                    >
                                        Clear
                                    </button>
                                </div>

                                <p className="muted">
                                    {filteredBugs.length} issues found
                                </p>

                                <BugTable
                                    bugs={filteredBugs}
                                    onEdit={openEdit}
                                    onDelete={handleDelete}
                                    disabled={busy}
                                />
                            </section>
                        )}

                        {page === "Bug Board" && (
                            <BugBoard
                                bugs={bugs}
                                onEdit={openEdit}
                                onStatusChange={handleStatusChange}
                                disabled={busy}
                            />
                        )}

                        {(page === "Report Bug" ||
                            page === "Edit Bug") && (
                            <section className="panel form-panel">
                                <BugForm
                                    key={editingBug?._id || "new"}
                                    initialBug={editingBug}
                                    onSubmit={handleSave}
                                    onCancel={() => {
                                        setEditingBug(null);
                                        setPage("All Bugs");
                                    }}
                                    saving={saving}
                                />
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
