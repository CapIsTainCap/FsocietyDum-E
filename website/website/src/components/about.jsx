import "./about.css";
import pfp from "../assets/pfp.jpg"; // replace with unique images later
import pfp2 from "../assets/pfp2.jpg"; // replace with unique images later
import pfp3 from "../assets/pfp3.jpg"; // replace with unique images later
import pfp4 from "../assets/pfp4.jpg"; // replace with unique images later

function AboutUs() {
  const team = [
    { name: "Shivam Bhadane", role: "ML Specialist", img: pfp },
    { name: "Siddesh Mahajan", role: "Backend Developer", img: pfp2 },
    { name: "Yash Khairnar", role: "Systems Architect", img: pfp3 },
    { name: "Pratik Deore", role: "Frontend Developer", img: pfp4 },
  ];

  return (
    <section className="about-section" id="about">
      <h2 className="about-title">Meet The Team</h2>
      <p className="about-desc">
        We are a passionate group of builders, hackers, and innovators
        working together to create cutting-edge solutions in robotics and AI.
      </p>

      <div className="team-grid">
        {team.map((member, idx) => (
          <div className="team-card" key={idx}>
            <img src={member.img} alt={member.name} className="team-img" />
            <h3 className="team-name">{member.name}</h3>
            <p className="team-role">{member.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AboutUs;