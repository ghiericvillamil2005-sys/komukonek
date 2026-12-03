
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import {
    Users,
    Search,
    MapPin,
    UserRound,
    HandHelping,
    GraduationCap
} from "lucide-react";
import "./Community.css";

function Community() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadMembers() {
            try {
                const response = await apiRequest("community/index.php");

                if (!cancelled) {
                    setMembers(response.data.members || []);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load community members.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadMembers();

        return () => {
            cancelled = true;
        };
    }, []);

    const filteredMembers = members.filter((member) =>
        `${member.full_name} ${member.username} ${member.role} ${member.barangay || ""} ${member.city || ""}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const getRoleIcon = (role) => {
        switch (role?.toLowerCase()) {
            case "volunteer":
                return <HandHelping size={17} />;

            case "trainer":
                return <GraduationCap size={17} />;

            default:
                return <UserRound size={17} />;
        }
    };

    return (
        <main className="community-page">

            <section className="community-header">
                <div>
                    <span className="community-label">
                        CONNECT AND COLLABORATE
                    </span>

                    <h1>Our Community</h1>

                    <p>
                        Meet members, discover volunteers, and connect
                        with people in your community.
                    </p>
                </div>

                <Users size={50} />
            </section>

            <section className="community-search">
                <Search size={20} />

                <input
                    type="text"
                    placeholder="Search members by name, role, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </section>

            <section className="community-content">

                <div className="community-section-heading">
                    <div>
                        <h2>Community Members</h2>
                        <p>Discover people who are part of KOMUKONEK.</p>
                    </div>

                    <span className="community-count">
                        {filteredMembers.length} Members
                    </span>
                </div>

                {loading ? (
                    <p className="community-message">
                        Loading community members...
                    </p>
                ) : error ? (
                    <p className="community-error">{error}</p>
                ) : filteredMembers.length === 0 ? (
                    <div className="community-empty">
                        <Users size={48} />

                        <h3>No members found</h3>

                        <p>
                            {searchTerm
                                ? "Try searching with another keyword."
                                : "There are no other community members yet."}
                        </p>
                    </div>
                ) : (
                    <div className="community-grid">
                        {filteredMembers.map((member) => (
                            <article
                                className="community-card"
                                key={member.id}
                            >
                                <div className="community-avatar">
                                    {member.profile_photo ? (
                                        <img
                                            src={member.profile_photo}
                                            alt={member.full_name}
                                        />
                                    ) : (
                                        <UserRound size={35} />
                                    )}
                                </div>

                                <h3>{member.full_name}</h3>

                                <span className="community-username">
                                    @{member.username}
                                </span>

                                <span className="community-role">
                                    {getRoleIcon(member.role)}
                                    {member.role}
                                </span>

                                <p className="community-bio">
                                    {member.bio || "No introduction available yet."}
                                </p>

                                <div className="community-location">
                                    <MapPin size={16} />

                                    <span>
                                        {[member.barangay, member.city]
                                            .filter(Boolean)
                                            .join(", ") || "Location not specified"}
                                    </span>
                                </div>

                                <div className="community-availability">
                                    Availability: {member.availability || "Not specified"}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

            </section>
        </main>
    );
}

export default Community;
