
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BriefcaseBusiness, ArrowLeft } from "lucide-react";
import { apiRequest } from "../services/api";
import "./MySkills.css";

function MySkills() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        skill_name: "",
        category: "",
        proficiency: "Beginner",
        experience_years: 0,
        description: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await apiRequest("my-skills/index.php", {
                method: "POST",
                body: JSON.stringify(formData)
            });

            setSuccess(response.message);

            setFormData({
                skill_name: "",
                category: "",
                proficiency: "Beginner",
                experience_years: 0,
                description: ""
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="my-skills-page">
            <div className="my-skills-container">

                <button
                    className="back-button"
                    onClick={() => navigate("/skills")}
                >
                    <ArrowLeft size={18} />
                    Back to Explore Skills
                </button>

                <div className="my-skills-header">
                    <div className="my-skills-icon">
                        <BriefcaseBusiness size={30} />
                    </div>

                    <h1>Share Your Skills</h1>
                    <p>
                        Add your talents and help other members
                        discover what you can offer.
                    </p>
                </div>

                <form className="my-skills-form" onSubmit={handleSubmit}>

                    {error && <div className="form-error">{error}</div>}
                    {success && <div className="form-success">{success}</div>}

                    <div className="form-group">
                        <label>Skill Name *</label>
                        <input
                            type="text"
                            name="skill_name"
                            placeholder="Example: Graphic Design"
                            value={formData.skill_name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Category *</label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select a category</option>
                            <option value="Technology">Technology</option>
                            <option value="Arts and Design">Arts and Design</option>
                            <option value="Education">Education</option>
                            <option value="Home Services">Home Services</option>
                            <option value="Agriculture">Agriculture</option>
                            <option value="Business">Business</option>
                            <option value="Cooking">Cooking</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Proficiency Level *</label>
                            <select
                                name="proficiency"
                                value={formData.proficiency}
                                onChange={handleChange}
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Years of Experience</label>
                            <input
                                type="number"
                                name="experience_years"
                                min="0"
                                max="100"
                                value={formData.experience_years}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Skill Description</label>
                        <textarea
                            name="description"
                            placeholder="Describe your experience and what you can offer..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                        />
                    </div>

                    <button
                        type="submit"
                        className="submit-skill-button"
                        disabled={loading}
                    >
                        {loading ? "Saving Skill..." : "Add My Skill"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default MySkills;
