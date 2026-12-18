import './styles/About.css'

const About = () => {
  return (
    <section className="about-section" id="about">
      <div className="about-character"></div>
      <div className="about-me">
        <h3>About me</h3>
        <h4 className="about-hook">
          CS & AI Engineer building real-time systems, ML models, and AI agents.
        </h4>
        <p className="para">
          I am a Computer Science & AI student pursuing my B.Tech at VIPS Delhi (GPA: 8.67/10.0, Expected 2028). 
          I build real-time systems, ML models, and AI agents in C++, Python, Java, and React.js, backed by 200+ LeetCode problems solved.
        </p>
        <p className="para">
          As a <strong>Software Engineer Intern at 7rd.ai</strong>, I deployed an autonomous AI agent on production VPS infrastructure (cutting manual intervention by 40%), built a Windows native Electron/React/TypeScript ground control app with Vision AI and EW-resilient navigation, and advanced an integrated UAS decision-support platform for the <strong>Indian Army</strong>.
        </p>
        <ul className="about-highlights">
          <li><strong>NASA Space Apps 2026:</strong> Named a <strong>Global Nominee</strong> (Team Unsolved Loop) — 1 of 2,128 projects among 33,735 teams globally.</li>
          <li><strong>Indian Navy iDEX DISC 14:</strong> Built <em>SAIS</em>, a secure indigenous AIS Flutter prototype with AES-256-GCM frames, crypto-derived IFF, and 72 passing automated tests.</li>
          <li><strong>National Finalist & Top 10:</strong> Built <em>AIRAVAT XDR</em> (<strong>India Innovates 2026</strong> Finalist) and <em>NoteNetra</em> (<strong>Samsung Solve for Tomorrow 2025</strong> Top 10 of 20,000+ teams).</li>
          <li><strong>Agentic Systems & Leadership:</strong> Engineered <em>ZeroWaste Kitchen</em> (Alexa+ MCP server, &lt;500ms latency) and selected as a <strong>Google Student Ambassador 2026</strong> (1 of ~50 nationally).</li>
        </ul>
      </div>
    </section>
  )
}

export default About
