
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    BriefcaseBusiness,
    HandHelping,
    GraduationCap,
    ArrowRight,
    User
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import "./Dashboard.css";

function Dashboard() {
    const { user } = useAuth();

    const [statistics, setStatistics] = useState({
        total_skills: 0,
        total_requests: 0,
        total_trainings: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStatistics = async () => {
            try {
                const response = await apiRequest("dashboard/index.php");

                setStatistics(response.data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStatistics();
    }, []);

    const cards = [
        {
            title: "My Skills",
            value: statistics.total_skills,
            icon: <BriefcaseBusiness size={25} />,
            color: "blue"
        },
        {
            title: "Assistance Requests",
            value: statistics.total_requests,
            icon: <HandHelping size={25} />,
            color: "green"
        },
        {
            title: "Training Programs",
            value: statistics.total_trainings,
            icon: <GraduationCap size={25} />,
            color: "orange"
        }
    ];

    return (
        <div className="dashboard-page">

            <div className="dashboard-welcome">
                <div>
                    <p className="dashboard-label">
                        MEMBER DASHBOARD
                    </p>

                    <h1>
                        Welcome back, {user?.full_name || "Member"}!
                    </h1>

                    <p>
                        Manage your skills, discover opportunities,
                        and connect with your community.
                    </p>
                </div>

                <div className="dashboard-user-icon">
                    <User size={35} />
                </div>
            </div>

            <section className="dashboard-stats">
                {cards.map((item) => (
                    <div className="stat-card" key={item.title}>
                        <div className={`stat-icon ${item.color}`}>
                            {item.icon}
                        </div>

                        <div>
                            <h2>
                                {loading ? "..." : item.value}
                            </h2>

                            <p>{item.title}</p>
                        </div>
                    </div>
                ))}
            </section>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <section className="dashboard-section">
                <h2>Quick Actions</h2>

                <div className="quick-actions">

                    <Link to="/skills" className="action-card">
                        <BriefcaseBusiness size={28} />
                        <h3>Explore Skills</h3>
                        <p>
                            Discover skills shared by your community.
                        </p>
                        <span>
                            Explore <ArrowRight size={16} />
                        </span>
                    </Link>

                    <Link to="/assistance" className="action-card">
                        <HandHelping size={28} />
                        <h3>Find Assistance</h3>
                        <p>
                            Find people who can help you.
                        </p>
                        <span>
                            Get Help <ArrowRight size={16} />
                        </span>
                    </Link>

                    <Link to="/training" className="action-card">
                        <GraduationCap size={28} />
                        <h3>Join Training</h3>
                        <p>
                            Discover community training programs.
                        </p>
                        <span>
                            View Training <ArrowRight size={16} />
                        </span>
                    </Link>

                </div>
            </section>

            <section className="dashboard-section">
                <h2>Recent Activity</h2>

                <div className="activity-empty">
                    <p>No recent activity yet.</p>
                    <span>
                        Your activities will appear here as you use KOMUKONEK.
                    </span>
                </div>
            </section>

        </div>
    );
}

export default Dashboard;
