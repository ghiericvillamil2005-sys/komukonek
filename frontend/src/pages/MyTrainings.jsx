
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import {
    GraduationCap,
    MapPin,
    CalendarDays,
    Users,
    Clock
} from "lucide-react";
import "./MyTrainings.css";

function MyTrainings() {
    const [trainings, setTrainings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadMyTrainings() {
            try {
                const response = await apiRequest("my-trainings/index.php");

                if (!cancelled) {
                    setTrainings(response.data.trainings || []);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load your trainings.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadMyTrainings();

        return () => {
            cancelled = true;
        };
    }, []);

    const formatDate = (date) => {
        if (!date) return "Date not specified";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    };

    return (
        <main className="my-trainings-page">
            <section className="my-trainings-header">
                <div>
                    <span className="my-trainings-label">
                        YOUR LEARNING JOURNEY
                    </span>
                    <h1>My Trainings</h1>
                    <p>
                        Keep track of the training programs you have joined.
                    </p>
                </div>

                <GraduationCap size={50} />
            </section>

            <section className="my-trainings-content">
                <div className="my-trainings-heading">
                    <div>
                        <h2>Registered Programs</h2>
                        <p>Your training registration records.</p>
                    </div>

                    <span className="my-trainings-count">
                        {trainings.length} Programs
                    </span>
                </div>

                {loading ? (
                    <p className="my-trainings-message">
                        Loading your trainings...
                    </p>
                ) : error ? (
                    <p className="my-trainings-error">{error}</p>
                ) : trainings.length === 0 ? (
                    <div className="my-trainings-empty">
                        <GraduationCap size={48} />
                        <h3>No registered trainings yet</h3>
                        <p>
                            You have not registered for any training programs.
                        </p>
                    </div>
                ) : (
                    <div className="my-trainings-grid">
                        {trainings.map((training) => (
                            <article
                                className="my-training-card"
                                key={training.registration_id}
                            >
                                <div className="my-training-card-top">
                                    <span className="my-training-category">
                                        {training.skill_name || "General Training"}
                                    </span>

                                    <span className={`my-training-status ${training.enrollment_status.toLowerCase()}`}>
                                        {training.enrollment_status}
                                    </span>
                                </div>

                                <h3>{training.title}</h3>

                                <p className="my-training-description">
                                    {training.description || "No description available."}
                                </p>

                                <div className="my-training-details">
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
                                        <Clock size={17} />
                                        <span>
                                            Ends: {formatDate(training.end_date)}
                                        </span>
                                    </div>

                                    <div>
                                        <Users size={17} />
                                        <span>
                                            Trainer: {training.trainer_name || "Not specified"}
                                        </span>
                                    </div>
                                </div>

                                <div className="my-training-footer">
                                    Training Status: {training.training_status}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default MyTrainings;
