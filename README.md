# Graphics & ADAS Engineer — Floating Islands 3D Portfolio 🏝️✨

A warm, isometric 3D portfolio powered by **Three.js** showcasing real-time graphics engineering experience across **ADAS (OpenGL ES), Unreal Engine, Unity Systems, and Core Graphics Programming**.

---

## 🎯 Clean Overview-First Flow:

1. **Initial State (Archipelago Overview)**:
   - Starts with the **world menu completely hidden**.
   - The camera begins in a wide orthographic overview (`frustumSize = 32.0`) framing all 4 floating islands, waterfalls, cottages, and clouds under warm golden sunlight.
   - Golden floating 3D beacons hover above each island, beckoning interaction.
2. **Click Any Island to Dive Inside**:
   - Clicking directly on any floating island in the 3D scene (or clicking a nav tab or bottom pill):
     - The camera **zooms and dives inside that island** (`frustumSize` tightens from `32.0` down to `17.0`), centering on the hero assets.
     - **Only then does the world menu pop up**, tailored specifically to that world with interactive sliders, physics controls, and shaders.
3. **Return to Overview**:
   - Clicking **"&#9664; Overview"** or the close button (`&times;`) in the popup menu:
     - The world menu hides smoothly.
     - The camera pulls back to the full archipelago overview.

---

## 🫧 Live Feature: Elastic "Rubber-Band" Obstacle Proximity Spline

- **360° Safety Bubble / Rubber-Band Spline**: Continuous closed-loop spline surrounding the vehicle.
- **Dynamic Inward Squish**: When an obstacle penetrates the safety clearance envelope, the spline **deforms and squishes inward toward the car chassis** with radial Gaussian falloff.
- **Dynamic Vertex Colors**:
  - 🔷 **Safe Margin (Normal)**: Vibrant Cyan `rgb(56, 189, 248)`
  - 🟡 **Moderate Indentation (Caution)**: Warm Amber `rgb(245, 158, 11)`
  - 🔴 **Deep Penetration (Critical Hazard)**: Crimson Red `rgb(244, 63, 94)`

---

## 🚀 How to Run

Double-click [start-server.bat](file:///c:/mein_web/start-server.bat) in the project folder, or run:
```powershell
.\serve.ps1
```
This serves the project locally and opens `http://localhost:5173` in your browser.
