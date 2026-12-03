
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import {
    GraduationCap,
    MapPin,
    CalendarDays,
    Users,
    Search
} from "lucide-react";
import "./Training.css";

function Training() {
    const [trainings, setTrainings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [registeringId, setRegisteringId] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function loadTrainings() {
            try {
                const response = await apiRequest("training/index.php");

                if (!cancelled) {
                    setTrainings(response.data.trainings || []);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load training programs.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadTrainings();

        return () => {
            cancelled = true;
        };
    }, []);

    async function handleRegister(trainingId) {
        setRegisteringId(trainingId);
        setMessage("");
        setError("");

        try {
            const response = await apiRequest("training/register.php", {
                method: "POST",
                body: JSON.stringify({
                    training_id: trainingId
                })
            });

            setMessage(response.message);
        } catch (err) {
            setError(err.message || "Registration failed.");
        } finally {
            setRegisteringId(null);
        }
    }

    const filteredTrainings = trainings.filter((training) =>
        `${training.title} ${training.skill_name || ""} ${training.venue || ""}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const formatDate = (date) => {
        if (!date) return "Date not specified";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    };

    return (
        <main className="training-page">

            <section className="training-header">
                <div>
                    <span className="training-label">LEARN AND GROW</span>
                    <h1>Training Programs</h1>
                    <p>
                        Discover learning opportunities and develop new skills
                        with your community.
                    </p>
                </div>

                <div className="training-header-icon">
                    <GraduationCap size={48} />
                </div>
            </section>

            <section className="training-search">
                <Search size={20} />
                <input
                    type="text"
                    placeholder="Search training programs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </section>

            {message && (
                <p className="training-success">{message}</p>
            )}

            {error && (
                <p className="training-error">{error}</p>
            )}

            <section className="training-content">

                <div className="training-section-heading">
                    <div>
                        <h2>Available Programs</h2>
                        <p>
                            Explore upcoming and ongoing community trainings.
                        </p>
                    </div>

                    <span className="training-count">
                        {filteredTrainings.length} Programs
                    </span>
                </div>

                {loading ? (
                    <p className="training-message">
                        Loading training programs...
                    </p>
                ) : filteredTrainings.length === 0 ? (
                    <div className="training-empty">
                        <GraduationCap size={45} />
                        <h3>No training programs found</h3>
                        <p>
                            {searchTerm
                                ? "Try searching with another keyword."
                                : "There are no available training programs yet."}
                        </p>
                    </div>
                ) : (
                    <div className="training-grid">

                        {filteredTrainings.map((training) => (
                            <article
                                className="training-card"
                                key={training.id}
                            >
                                <div className="training-card-top">
                                    <span className="training-category">
                                        {training.skill_name || "General Training"}
                                    </span>

                                    <span
                                        className={`training-status ${training.status.toLowerCase()}`}
                                    >
                                        {training.status}
                                    </span>
                                </div>

                                <h3>{training.title}</h3>

                                <p className="training-description">
                                    {training.description || "No description available."}
                                </p>

                                <div className="training-details">

                                    <div>
                                        <MapPin size={17} />
                                        <span>
                                            {training.venue || "Venue not specified"}
                                        </span>
                                    </div>

                                    <div>
                                        <CalendarDays size={17} />
                                        <span>
                                            {formatDate(training.start_date)}
                                        </span>
                                    </div>

                                    <div>
                                        <Users size={17} />
                                        <span>
                                            {training.capacity
                                                ? `${training.capacity} participants`
                                                : "No participant limit specified"}
                                        </span>
                                    </div>

                                </div>

                                <div className="training-card-footer">
                                    <span>
                                        Trainer: {training.trainer_name || "Not specified"}
                                    </span>
                                </div>

                                {training.status === "Upcoming" && (
                                    <button
                                        type="button"
                                        className="training-register-button"
                                        onClick={() => handleRegister(training.id)}
                                        disabled={registeringId !== null}
                                    >
                                        {registeringId === training.id
                                            ? "Registering..."
                                            : "Register for Training"}
                                    </button>
                                )}

                            </article>
                        ))}

                    </div>
                )}

            </section>
        </main>
    );
}

export default Training;
