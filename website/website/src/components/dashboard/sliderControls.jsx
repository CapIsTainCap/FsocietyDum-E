// src/components/controls/SliderControls.jsx
import { useState } from "react";
import "./SliderControls.css";

export default function SliderControls() {
  const [servo1, setServo1] = useState(0);
  const [servo2, setServo2] = useState(180);
  const [servo3, setServo3] = useState(0);

  return (
    <div className="slider-controls">
      <h2>Manual Controls</h2>

      <div className="slider-group">
        <label>Servo 1: {servo1}°</label>
        <input
          type="range"
          min="0"
          max="180"
          value={servo1}
          onChange={(e) => setServo1(Number(e.target.value))}
        />
      </div>

      <div className="slider-group">
        <label>Servo 2: {servo2}°</label>
        <input
          type="range"
          min="0"
          max="180"
          value={servo2}
          onChange={(e) => setServo2(Number(e.target.value))}
        />
      </div>

      <div className="slider-group">
        <label>Servo 3: {servo3}°</label>
        <input
          type="range"
          min="0"
          max="180"
          value={servo3}
          onChange={(e) => setServo3(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
