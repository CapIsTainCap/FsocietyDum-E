import { useState } from "react";
import "./VoiceMode.css";

function VoiceMode() {
  const [active, setActive] = useState(false);
  const [logs, setLogs] = useState([]);

  const toggleVoice = () => {
    setActive(!active);

    if (!active) {
      // Example: start Python script through backend
      fetch("http://localhost:5000/start-voice")
        .then(() => setLogs((prev) => [...prev, "Voice mode started"]))
        .catch((err) => setLogs((prev) => [...prev, `Error: ${err}`]));
    } else {
      fetch("http://localhost:5000/stop-voice")
        .then(() => setLogs((prev) => [...prev, "Voice mode stopped"]))
        .catch((err) => setLogs((prev) => [...prev, `Error: ${err}`]));
    }
  };

  return (
    <div className="voice-mode">
      <button
        className={`mode-button voice-button ${active ? "active" : "inactive"}`}
        onClick={toggleVoice}
      >
        {active ? "Stop Voice Mode" : "Start Voice Mode"}
      </button>

      {active && (
        <div className="voice-logs">
          <h3>Logs:</h3>
          <ul>
            {logs.map((l, idx) => (
              <li key={idx}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default VoiceMode;
