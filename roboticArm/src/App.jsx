import { useEffect, useState } from "react";
import "./App.css";
import Header from "./components/Header";
import RobotModel from "./components/RobotModel";
import Panel from "./components/Panel";

function App() {
  const [angles, setAngles] = useState([0, 0, 0]); // shoulder, elbow, wrist

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8765");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.angles) {
          setAngles(data.angles); // Update angles in real-time
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    };

    ws.onopen = () => console.log("✅ WebSocket connected");
    ws.onclose = () => console.log("❌ WebSocket disconnected");

    return () => ws.close();
  }, []);

  return (
    <div className="app">
      <Header />

      <main className="main">
        <section className="model" style={{ border: "1px solid black" }}>
          {/* Pass angles into RobotModel */}
          <RobotModel angles={angles} />
        </section>

        <aside className="panel">
          {/* Optional: show angles numerically */}
          <Panel angles={angles} />
        </aside>
      </main>
    </div>
  );
}

export default App;
