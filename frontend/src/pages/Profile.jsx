
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Save, LogOut } from "lucide-react";

import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

import "./Profile.css";

function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        full_name: "",
        username: "",
        email: "",
        role: "",
        phone: "",
        bio: "",
        address: "",
        barangay: "",
        city: "",
        availability: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load profile information
    useEffect(() => {
        let cancelled = false;

        async function loadProfile() {
            try {
                const response = await apiRequest("profile/index.php");

                if (!cancelled) {
                    setFormData(previous => ({
                        ...previous,
                        ...response.data.user
                    }));
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load profile.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, []);

    // Handle input changes
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Save profile information
    async function handleSubmit(e) {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await apiRequest("profile/update.php", {
                method: "POST",
                body: JSON.stringify({
                    full_name: formData.full_name,
                    phone: formData.phone,
                    bio: formData.bio,
                    address: formData.address,
                    barangay: formData.barangay,
                    city: formData.city,
                    availability: formData.availability
                })
            });

            setMessage(
                response.message || "Profile updated successfully!"
            );
        } catch (err) {
            setError(err.message || "Unable to update profile.");
        } finally {
            setSaving(false);
        }
    }

    // Logout account
    async function handleLogout() {
        try {
            await logout();
            navigate("/login");
        } catch (err) {
            console.error("Logout failed:", err);
            setError("Unable to log out. Please try again.");
        }
    }

    if (loading) {
        return (
            <main className="profile-page">
                <p>Loading profile...</p>
            </main>
        );
    }

    return (
        <main className="profile-page">

            {/* Profile Header */}
            <section className="profile-header">
                <div>
                    <span>ACCOUNT SETTINGS</span>
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal information and
                        community details.
                    </p>
                </div>

                <User size={48} />
            </section>

            {/* Account Information and Logout */}
            <section className="profile-account-card">
                <div className="profile-account-info">
                    <div className="profile-account-avatar">
                        <User size={30} />
                    </div>

                    <div>
                        <h2>
                            {user?.full_name || formData.full_name}
                        </h2>

                        <p>
                            @{user?.username || formData.username}
                        </p>

                        <span>
                            {user?.role || formData.role || "Member"}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    className="profile-logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </section>

            {/* Personal Information */}
            <section className="profile-content">

                <div className="profile-section-heading">
                    <User size={22} />

                    <div>
                        <h2>Personal Information</h2>
                        <p>
                            Update your profile details below.
                        </p>
                    </div>
                </div>

                {message && (
                    <p className="profile-success">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="profile-error">
                        {error}
                    </p>
                )}

                <form
                    className="profile-form"
                    onSubmit={handleSubmit}
                >

                    <div className="profile-field">
                        <label>Full Name</label>

                        <input
                            type="text"
                            name="full_name"
                            value={formData.full_name || ""}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label>Username</label>

                        <input
                            type="text"
                            value={formData.username || ""}
                            readOnly
                        />
                    </div>

                    <div className="profile-field">
                        <label>Email Address</label>

                        <input
                            type="email"
                            value={formData.email || ""}
                            readOnly
                        />
                    </div>

                    <div className="profile-field">
                        <label>Account Role</label>

                        <input
                            type="text"
                            value={formData.role || "Member"}
                            readOnly
                        />
                    </div>

                    <div className="profile-field">
                        <label>Phone Number</label>

                        <input
                            type="text"
                            name="phone"
                            value={formData.phone || ""}
                            onChange={handleChange}
                            placeholder="Enter your phone number"
                        />
                    </div>

                    <div className="profile-field profile-full-width">
                        <label>About Me</label>

                        <textarea
                            name="bio"
                            value={formData.bio || ""}
                            onChange={handleChange}
                            placeholder="Tell the community about yourself..."
                            rows="4"
                        />
                    </div>

                    <div className="profile-field profile-full-width">
                        <label>Complete Address</label>

                        <input
                            type="text"
                            name="address"
                            value={formData.address || ""}
                            onChange={handleChange}
                            placeholder="Enter your address"
                        />
                    </div>

                    <div className="profile-field">
                        <label>Barangay</label>

                        <input
                            type="text"
                            name="barangay"
                            value={formData.barangay || ""}
                            onChange={handleChange}
                            placeholder="Enter your barangay"
                        />
                    </div>

                    <div className="profile-field">
                        <label>City / Municipality</label>

                        <input
                            type="text"
                            name="city"
                            value={formData.city || ""}
                            onChange={handleChange}
                            placeholder="Enter your city"
                        />
                    </div>

                    <div className="profile-field profile-full-width">
                        <label>Availability</label>

                        <select
                            name="availability"
                            value={formData.availability || ""}
                            onChange={handleChange}
                        >
                            <option value="">
                                Select availability
                            </option>

                            <option value="Available">
                                Available
                            </option>

                            <option value="Busy">
                                Busy
                            </option>

                            <option value="Unavailable">
                                Unavailable
                            </option>
                        </select>
                    </div>

                    <div className="profile-full-width">
                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={saving}
                        >
                            <Save size={18} />

                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>
                    </div>

                </form>
            </section>
        </main>
    );
}

export default Profile;
