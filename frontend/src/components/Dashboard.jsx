
import {
    Bug,
    CircleAlert,
    Clock,
    CheckCircle,
    FlaskConical
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from "recharts";

export default function Dashboard({ bugs }) {
    const countStatus = status =>
        bugs.filter(bug => bug.status === status).length;

    const cards = [
        {
            label: "Total Bugs",
            value: bugs.length,
            icon: Bug,
            color: "indigo"
        },
        {
            label: "Open",
            value: countStatus("Open"),
            icon: CircleAlert,
            color: "red"
        },
        {
            label: "In Progress",
            value: countStatus("In Progress"),
            icon: Clock,
            color: "amber"
        },
        {
            label: "Testing",
            value: countStatus("Testing"),
            icon: FlaskConical,
            color: "blue"
        },
        {
            label: "Resolved",
            value: countStatus("Resolved"),
            icon: CheckCircle,
            color: "green"
        }
    ];

    const severities = [
        "Critical", "High", "Medium", "Low"
    ];

    const colors = [
        "#ef4444", "#f97316", "#eab308", "#22c55e"
    ];

    const chartData = severities.map(severity => ({
        name: severity,
        count: bugs.filter(
            bug => bug.severity === severity
        ).length
    }));

    const resolutionRate = bugs.length
        ? Math.round(countStatus("Resolved") / bugs.length * 100)
        : 0;

    return (
        <>
            <div className="stats-grid">
                {cards.map(({ label, value, icon: Icon, color }) => (
                    <article className="stat-card" key={label}>
                        <div className={`stat-icon ${color}`}>
                            <Icon size={21} />
                        </div>
                        <div className="stat-value">{value}</div>
                        <div className="muted">{label}</div>
                    </article>
                ))}
            </div>

            <div className="analytics-grid">
                <section className="panel">
                    <h3>Bugs by severity</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={chartData}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                {chartData.map((item, index) => (
                                    <Cell
                                        key={item.name}
                                        fill={colors[index]}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </section>

                <section className="panel resolution-panel">
                    <h3>Resolution progress</h3>

                    <div
                        className="progress-ring"
                        style={{
                            "--progress": `${resolutionRate}%`
                        }}
                    >
                        <div className="progress-center">
                            {resolutionRate}%
                            <small>Resolved</small>
                        </div>
                    </div>

                    <p className="muted">
                        {countStatus("Resolved")} of {bugs.length} bugs resolved
                    </p>
                </section>
            </div>
        </>
    );
}
