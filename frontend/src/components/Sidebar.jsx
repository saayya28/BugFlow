
import {
    Bug,
    LayoutDashboard,
    List,
    Kanban,
    PlusCircle
} from "lucide-react";

export default function Sidebar({
    page,
    setPage,
    onCreate,
    disabled
}) {
    const navigation = [
        { name: "Dashboard", icon: LayoutDashboard },
        { name: "All Bugs", icon: List },
        { name: "Bug Board", icon: Kanban }
    ];

    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">
                    <Bug size={24} />
                </div>
                <div>
                    <h2>BugFlow</h2>
                    <span>Issue Tracking</span>
                </div>
            </div>

            <nav className="navigation" aria-label="Main navigation">
                {navigation.map(({ name, icon: Icon }) => (
                    <button
                        key={name}
                        className={`nav-link ${page === name ? "active" : ""}`}
                        onClick={() => setPage(name)}
                        disabled={disabled}
                    >
                        <Icon size={19} />
                        {name}
                    </button>
                ))}

                <button
                    className="nav-link"
                    onClick={onCreate}
                    disabled={disabled}
                >
                    <PlusCircle size={19} />
                    Report Bug
                </button>
            </nav>

            <div className="sidebar-footer">
                <span className="avatar">SS</span>
                <div>
                    <strong>Saaya Saleesh</strong>
                    <small>Developer workspace</small>
                </div>
            </div>
        </aside>
    );
}
