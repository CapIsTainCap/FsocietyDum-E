import "./Hero.css";
import placeholderImg from "../assets/robot.png"; // you can replace this later

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        {/* Left - Tagline + Paragraph */}
        <div className="hero-text">
          <h1 className="hero-title">
            Precision in Every Move.
          </h1>
          <p className="hero-subtitle">
            Our mechanical robotic arm is designed for accuracy, efficiency, and adaptability. 
            Whether in industry, research, or learning, it bridges the gap between automation and creativity.
          </p>
        
        {/* CTA button */}
        <a href="#model" className="try-btn hero-btn">
            Try Our Model
        </a>
        
        </div>

        {/* Right - Image */}
        <div className="hero-image">
          <img src={placeholderImg} alt="Robotic Arm" />
        </div>
      </div>
    </section>
  );
}


export default Hero;