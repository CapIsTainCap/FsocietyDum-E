import Navbar from "../navbar";
import Footer from "../footer"
import RoboticModel from "./roboticModel";
import SliderControls from "./sliderControls";
import VoiceMode from "./voiceMode";
import GestureMode from "./gestureMode";
import "./Dashboard.css"
import { useState } from "react";


function Dashboard() {

    return (
        <>
        <Navbar></Navbar>
        <div className="dashboard-container">
            <RoboticModel />
            <SliderControls />
        </div>
        
        <div className="mode-controls">
            <VoiceMode />
            <GestureMode />
        </div>
        
        <Footer />
        </>
    )
}

export default Dashboard;

