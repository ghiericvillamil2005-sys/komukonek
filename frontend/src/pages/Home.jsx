
import "./Home.css";

function Home() {
  return (
    <div className="home">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO KOMUKONEK</span>

          <h1>
            Connect Skills.
            <br />
            Build Communities.
          </h1>

          <p>
            Discover local talents, find opportunities, and
            connect with people who can help you grow.
          </p>

          <div className="hero-buttons">
            <button className="primary-btn">
              Explore Skills
            </button>

            <button className="secondary-btn">
              Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="section-heading">
          <h2>What Can You Find?</h2>
          <p>Everything you need to connect and grow.</p>
        </div>

        <div className="feature-grid">

          <div className="feature-card">
            <h3>Nearby Skills</h3>
            <p>
              Discover talented individuals and services
              within your community.
            </p>
          </div>

          <div className="feature-card">
            <h3>Assistance</h3>
            <p>
              Find people who can help you with your
              everyday needs.
            </p>
          </div>

          <div className="feature-card">
            <h3>Training</h3>
            <p>
              Improve your skills through learning
              and training opportunities.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}

export default Home;
