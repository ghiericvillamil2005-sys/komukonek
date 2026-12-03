
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import {
    HandHelping,
    MapPin,
    ClipboardList,
    UserPlus
} from "lucide-react";
import "./Assistance.css";

function Assistance() {
    const [skills, setSkills] = useState([]);
    const [requests, setRequests] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        skill_id: "",
        location: "",
        urgency: "Medium"
    });

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [acceptingId, setAcceptingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    // Load skills and community requests.
    useEffect(() => {
        let cancelled = false;

        const loadData = async () => {
            try {
                const [skillsResponse, requestsResponse] =
                    await Promise.all([
                        apiRequest("skills/index.php"),
                        apiRequest("assistance/index.php")
                    ]);

                if (!cancelled) {
                    setSkills(skillsResponse.data.skills || []);
                    setRequests(requestsResponse.data.requests || []);
                    setError("");
                }

            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to load assistance requests."
                    );
                }
            } finally {
                if (!cancelled) {
                    setFetching(false);
                }
            }
        };

        loadData();

        return () => {
            cancelled = true;
        };
    }, [refreshKey]);

    // Handle form input changes.
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Submit a new assistance request.
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const response = await apiRequest("assistance/index.php", {
                method: "POST",
                body: JSON.stringify({
                    ...formData,
                    skill_id: formData.skill_id || null
                })
            });

            setSuccess(response.message);

            setFormData({
                title: "",
                description: "",
                skill_id: "",
                location: "",
                urgency: "Medium"
            });

            setFetching(true);
            setRefreshKey((previousKey) => previousKey + 1);

        } catch (err) {
            setError(
                err.message || "Unable to submit assistance request."
            );
        } finally {
            setLoading(false);
        }
    };

    // Volunteer for an assistance request.
    const handleVolunteer = async (requestId) => {
        setAcceptingId(requestId);
        setError("");
        setSuccess("");

        try {
            const response = await apiRequest("assistance/accept.php", {
                method: "POST",
                body: JSON.stringify({
                    request_id: requestId
                })
            });

            setSuccess(response.message);

            setFetching(true);
            setRefreshKey((previousKey) => previousKey + 1);

        } catch (err) {
            setError(
                err.message || "Unable to accept this request."
            );
        } finally {
            setAcceptingId(null);
        }
    };

    return (
        <div className="assistance-page">

            {/* Page Header */}
            <div className="assistance-header">
                <p>COMMUNITY SUPPORT</p>

                <h1>Find Assistance</h1>

                <span>
                    Ask for help and connect with skilled people
                    in your community.
                </span>
            </div>

            <div className="assistance-container">

                {/* Request Form */}
                <section className="assistance-form-section">

                    <div className="assistance-section-title">
                        <HandHelping size={25} />

                        <div>
                            <h2>Request Assistance</h2>
                            <p>
                                Tell the community what you need help with.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        {error && (
                            <div className="assistance-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="assistance-success">
                                {success}
                            </div>
                        )}

                        <div className="assistance-form-group">
                            <label>Request Title *</label>

                            <input
                                type="text"
                                name="title"
                                placeholder="Example: Need help repairing a computer"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="assistance-form-group">
                            <label>Description *</label>

                            <textarea
                                name="description"
                                placeholder="Explain what kind of assistance you need..."
                                rows="4"
                                value={formData.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="assistance-form-group">
                            <label>Skill Needed</label>

                            <select
                                name="skill_id"
                                value={formData.skill_id}
                                onChange={handleChange}
                            >
                                <option value="">
                                    Any available skill
                                </option>

                                {skills.map((skill) => (
                                    <option
                                        key={skill.id}
                                        value={skill.id}
                                    >
                                        {skill.skill_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="assistance-form-group">
                            <label>Location *</label>

                            <input
                                type="text"
                                name="location"
                                placeholder="Enter your barangay or location"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="assistance-form-group">
                            <label>Urgency Level *</label>

                            <select
                                name="urgency"
                                value={formData.urgency}
                                onChange={handleChange}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="assistance-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Submitting..." : "Submit Request"}
                        </button>

                    </form>
                </section>

                {/* Community Requests */}
                <section className="assistance-requests-section">

                    <div className="assistance-list-heading">
                        <ClipboardList size={24} />

                        <div>
                            <h2>Community Requests</h2>
                            <p>
                                Assistance requests submitted by members.
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="assistance-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="assistance-success">
                            {success}
                        </div>
                    )}

                    {fetching ? (
                        <p className="assistance-empty">
                            Loading requests...
                        </p>
                    ) : requests.length === 0 ? (
                        <p className="assistance-empty">
                            No assistance requests available yet.
                        </p>
                    ) : (
                        <div className="assistance-requests-list">

                            {requests.map((request) => (
                                <article
                                    className="assistance-request-card"
                                    key={request.id}
                                >

                                    <div className="assistance-request-top">
                                        <h3>{request.title}</h3>

                                        <span
                                            className={`urgency-${(
                                                request.urgency || "medium"
                                            ).toLowerCase()}`}
                                        >
                                            {request.urgency}
                                        </span>
                                    </div>

                                    <p className="assistance-request-description">
                                        {request.description}
                                    </p>

                                    <div className="assistance-request-info">

                                        <span>
                                            <MapPin size={15} />
                                            {request.location}
                                        </span>

                                        <span>
                                            {request.skill_name || "Any skill"}
                                        </span>

                                    </div>

                                    <div className="assistance-request-footer">

                                        <span>
                                            Requested by {request.requester_name}
                                        </span>

                                        <span>
                                            {request.status}
                                        </span>

                                    </div>

                                    {request.status === "Pending" && (
                                        <button
                                            type="button"
                                            className="assistance-volunteer-button"
                                            onClick={() => handleVolunteer(request.id)}
                                            disabled={acceptingId !== null}
                                        >
                                            <UserPlus size={17} />

                                            {acceptingId === request.id
                                                ? "Accepting..."
                                                : "Volunteer to Help"}
                                        </button>
                                    )}

                                </article>
                            ))}

                        </div>
                    )}

                </section>

            </div>
        </div>
    );
}

export default Assistance;
