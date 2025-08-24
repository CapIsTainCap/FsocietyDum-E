import React from "react";
import "./contact.css";

export default function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="contact-content">
        <h2 className="contact-title">Get in Touch</h2>
        <p className="contact-subtext">
          Have questions or want to try our robotic arm? Send us an email and we'll get back to you!
        </p>
        <a href="mailto:team@fsociety.com" className="contact-btn">
          Send Us an Email
        </a>
      </div>
    </section>
  );
}
