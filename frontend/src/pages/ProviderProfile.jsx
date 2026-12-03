
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    User,
    MapPin,
    BriefcaseBusiness,
    ArrowLeft,
    GraduationCap,
    CalendarDays
} from "lucide-react";
import { apiRequest } from "../services/api";
import "./ProviderProfile.css";

function ProviderProfile() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [provider, setProvider] = useState(null);
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProvider = async () => {
            try {
                const response = await apiRequest(
                    `providers/profile.php?id=${id}`
                );

                setProvider(response.data.provider);
                setSkills(response.data.skills || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProvider();
    }, [id]);

    if (loading) {
        return <div className="provider-loading">Loading provider profile...</div>;
    }

    if (error || !provider) {
        return (
            <div className="provider-error">
                <h2>Provider not found</h2>
                <p>{error || "This provider profile is unavailable."}</p>
                <button onClick={() => navigate("/skills")}>
                    Back to Explore Skills
                </button>
            </div>
        );
    }

    return (
        <div className="provider-profile-page">
            <div className="provider-profile-container">

                <button
                    className="provider-back-button"
                    onClick={() => navigate("/skills")}
                >
                    <ArrowLeft size={18} />
                    Back to Explore Skills
                </button>

                <section className="provider-profile-header">
                    <div className="provider-avatar">
                        {provider.profile_photo ? (
                            <img
                                src={provider.profile_photo}
                                alt={provider.full_name}
                            />
                        ) : (
                            <User size={50} />
                        )}
                    </div>

                    <div className="provider-main-info">
                        <p className="provider-label">COMMUNITY MEMBER</p>
                        <h1>{provider.full_name}</h1>
                        <p className="provider-username">
                            @{provider.username}
                        </p>

                        {(provider.barangay || provider.city) && (
                            <div className="provider-location">
                                <MapPin size={17} />
                                {[provider.barangay, provider.city]
                                    .filter(Boolean)
                                    .join(", ")}
                            </div>
                        )}
                    </div>
                </section>

                <section className="provider-about">
                    <h2>About the Provider</h2>
                    <p>
                        {provider.bio || "This member has not added a biography yet."}
                    </p>

                    {provider.availability && (
                        <p className="provider-availability">
                            Availability: {provider.availability}
                        </p>
                    )}

                    <div className="provider-member-since">
                        <CalendarDays size={17} />
                        Member since{" "}
                        {new Date(provider.created_at).toLocaleDateString()}
                    </div>
                </section>

                <section className="provider-skills-section">
                    <div className="provider-section-heading">
                        <h2>Skills Offered</h2>
                        <span>{skills.length} skills</span>
                    </div>

                    {skills.length === 0 ? (
                        <div className="provider-no-skills">
                            <BriefcaseBusiness size={35} />
                            <p>This member has not added any skills yet.</p>
                        </div>
                    ) : (
                        <div className="provider-skills-grid">
                            {skills.map((skill) => (
                                <div className="provider-skill-card" key={skill.id}>
                                    <div className="provider-skill-icon">
                                        <GraduationCap size={24} />
                                    </div>

                                    <span className="provider-skill-category">
                                        {skill.category || "General"}
                                    </span>

                                    <h3>{skill.skill_name}</h3>

                                    <div className="provider-skill-details">
                                        <span>{skill.proficiency}</span>
                                        <span>
                                            {skill.experience_years} years experience
                                        </span>
                                    </div>

                                    <p>
                                        {skill.description ||
                                            "No skill description provided."}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}

export default ProviderProfile;
