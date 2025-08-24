import { useState } from "react";
import "./GestureMode.css";

function GestureMode() {
  const [active, setActive] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);

  const toggleGesture = () => {
    setActive(!active);

    if (!active) {
      fetch("http://localhost:5000/start-gesture")
        .then(() => console.log("Gesture mode started"))
        .catch(console.error);
    } else {
      fetch("http://localhost:5000/stop-gesture")
        .then(() => console.log("Gesture mode stopped"))
        .catch(console.error);
    }
  };

  return (
    <div className="gesture-mode">
      <button 
        className={`mode-button gesture-button ${active ? "active" : "inactive"}`} 
        onClick={toggleGesture}
      >
        {active ? "Stop Gesture Mode" : "Start Gesture Mode"}
      </button>

      {active && (
        <div className="gesture-feed">
          {/* Later replace with live camera feed */}
          {cameraOn ? (
            <video autoPlay playsInline></video>
          ) : (
            <p>Camera feed will appear here...</p>
          )}
        </div>
      )}
    </div>
  );
}

export default GestureMode;
