
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import {
    ClipboardList,
    MapPin,
    User,
    Clock
} from "lucide-react";
import "./MyAssistance.css";

function MyAssistance() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadRequests = async () => {
            try {
                const response = await apiRequest(
                    "assistance/my-requests.php"
                );

                if (!cancelled) {
                    setRequests(response.data.requests || []);
                }

            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to load your requests."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadRequests();

        return () => {
            cancelled = true;
        };
    }, []);

    const getStatusClass = (status) => {
        return `my-assistance-status ${(
            status || "pending"
        ).toLowerCase().replace(/\s+/g, "-")}`;
    };

    return (
        <div className="my-assistance-page">

            <div className="my-assistance-header">
                <p>MY ACTIVITY</p>
                <h1>My Assistance Requests</h1>
                <span>
                    Track your requests and see who is helping you.
                </span>
            </div>

            <div className="my-assistance-container">

                <div className="my-assistance-title">
                    <ClipboardList size={25} />

                    <div>
                        <h2>Your Requests</h2>
                        <p>
                            All assistance requests you have submitted.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <p className="my-assistance-empty">
                        Loading your requests...
                    </p>
                ) : error ? (
                    <div className="my-assistance-error">
                        {error}
                    </div>
                ) : requests.length === 0 ? (
                    <div className="my-assistance-empty">
                        <ClipboardList size={40} />
                        <h3>No requests yet</h3>
                        <p>
                            You have not submitted any assistance requests.
                        </p>
                    </div>
                ) : (
                    <div className="my-assistance-list">

                        {requests.map((request) => (
                            <article
                                className="my-assistance-card"
                                key={request.id}
                            >

                                <div className="my-assistance-card-top">
                                    <h3>{request.title}</h3>

                                    <span className={getStatusClass(request.status)}>
                                        {request.status}
                                    </span>
                                </div>

                                <p className="my-assistance-description">
                                    {request.description}
                                </p>

                                <div className="my-assistance-details">

                                    <span>
                                        <MapPin size={16} />
                                        {request.location}
                                    </span>

                                    <span>
                                        <Clock size={16} />
                                        {request.urgency} urgency
                                    </span>

                                    <span>
                                        <ClipboardList size={16} />
                                        {request.skill_name || "Any skill"}
                                    </span>

                                </div>

                                <div className="my-assistance-volunteer">
                                    <User size={18} />

                                    <span>
                                        {request.volunteer_name
                                            ? `Volunteer: ${request.volunteer_name}`
                                            : "Waiting for a volunteer"}
                                    </span>
                                </div>

                                <div className="my-assistance-date">
                                    Submitted: {request.created_at}
                                </div>

                            </article>
                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default MyAssistance;
