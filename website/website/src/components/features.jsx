import React from "react";
import "./features.css";

export default function Features() {
  return (
    <section className="features" id="features">
      <div className="features-content">
        <h2 className="features-title">Why choose DUM-E?</h2>
        <ul className="features-list">
          <li>
            <span className="feature-bold">Precision control:</span> Achieves
            consistent, accurate movements every time.
          </li>   
          <li>
            <span className="feature-bold">Easy integration:</span> Simple setup
            and compatibility with existing systems.
          </li>
          <li>
            <span className="feature-bold">Reliable performance:</span> Built to
            handle demanding tasks without downtime.
          </li>
          <li>
            <span className="feature-bold">Future-ready:</span> Adaptable for
            students, hobbyists, and industries alike.
          </li>
        </ul>
      </div>
    </section>
  );
}
