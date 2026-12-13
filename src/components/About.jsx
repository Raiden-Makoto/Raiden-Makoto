function About({ id = 'home' }) {
  return (
    <section id={id} className="content-section">
      <div className="about-content">
        <div className="about-image">
          <div className="circular-frame">
            <img src="/headshot.png" alt="Profile" />
          </div>
        </div>
        <div className="about-text">
          <h2>Hi, I'm Max</h2>
          <p className="education">{import.meta.env.VITE_EDUCATION}</p>
          <p>{import.meta.env.VITE_ABOUT_ME}</p>
        </div>
      </div>
    </section>
  )
}

export default About
