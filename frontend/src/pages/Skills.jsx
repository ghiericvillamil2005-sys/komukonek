
import { useEffect, useState } from "react";
import { Search, BriefcaseBusiness, MapPin, User, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./Skills.css";

function Skills() {
    const [skills, setSkills] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const response = await apiRequest("skills/index.php");
                setSkills(response.data.skills || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSkills();
    }, []);

    const filteredSkills = skills.filter((skill) =>
        `${skill.skill_name} ${skill.category || ""} ${skill.provider_name || ""} ${skill.city || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="skills-page">

            <div className="skills-header">
                <p className="skills-label">KOMUKONEK COMMUNITY</p>

                <h1>Explore Community Skills</h1>

                <p>
                    Discover talents, learn new things, and connect
                    with skilled people in your community.
                </p>

                <div className="skills-search">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search skills, members, or locations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <section className="skills-content">

                <div className="skills-heading">
                    <div>
                        <h2>Available Community Skills</h2>
                        <p>{skills.length} skill providers available</p>
                    </div>

                    <Link to="/my-skills" className="add-skill-button">
                        <Plus size={18} />
                        Add My Skill
                    </Link>
                </div>

                {loading && (
                    <p className="skills-message">
                        Loading community skills...
                    </p>
                )}

                {error && (
                    <p className="skills-error">{error}</p>
                )}

                {!loading && !error && filteredSkills.length === 0 && (
                    <div className="skills-empty">
                        <BriefcaseBusiness size={45} />

                        <h3>
                            {search
                                ? "No matching skills found"
                                : "No skills available yet"}
                        </h3>

                        <p>
                            {search
                                ? "Try searching with another keyword."
                                : "Be the first to share your skills with the community."}
                        </p>

                        <Link to="/my-skills" className="add-skill-button">
                            <Plus size={18} />
                            Share Your Skills
                        </Link>
                    </div>
                )}

                {!loading && !error && filteredSkills.length > 0 && (
                    <div className="skills-grid">

                        {filteredSkills.map((skill) => (
                            <div className="skill-card" key={skill.user_skill_id}>

                                <div className="skill-card-top">
                                    <div className="skill-card-icon">
                                        <BriefcaseBusiness size={25} />
                                    </div>

                                    <span className="skill-category">
                                        {skill.category || "General"}
                                    </span>
                                </div>

                                <h3>{skill.skill_name}</h3>
                                <Link
                                    to={`/providers/${skill.user_id}`}
                                    className="skill-provider">
                                    <User size={17} />
                                        <span>{skill.provider_name}</span>
                                        </Link>
                                <div className="skill-details">
                                    <span>
                                        {skill.proficiency}
                                    </span>

                                    <span>
                                        {skill.experience_years} years experience
                                    </span>
                                </div>

                                <p className="skill-description">
                                    {skill.provider_description ||
                                        skill.description ||
                                        "No description provided."}
                                </p>

                                {(skill.barangay || skill.city) && (
                                    <div className="skill-location">
                                        <MapPin size={16} />

                                        <span>
                                            {[skill.barangay, skill.city]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </span>
                                    </div>
                                )}

                            </div>
                        ))}

                    </div>
                )}

            </section>
        </div>
    );
}

export default Skills;
