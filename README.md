# Arka Deb — Lead Graphics & Engine Programmer 🏝️✨
### ADAS Graphics @ Valeo • Automotive OpenGL ES • Shaders • Game Engine Architecture

A high-performance, calm low-poly isometric 3D portfolio powered by **Three.js** showcasing real-time graphics engineering experience across **Valeo ADAS (Automotive OpenGL ES), WebGL Shaders & Cloth Simulation (Bigthinx & Custom C++ Engine), MMO Engine Architecture & Volumetric Ray Marching (Tawasol Riyadh), and 3D Math / Inverse Kinematics (Udemy Instructor & Robert Bosch)**.

---

## 🧭 Multi-Page Navigation Structure

The site features an upper panel menu with seamless transitions across three core views:

1. **🏠 Home View**:
   - **One-Line Graphics Engineer Tag**: *"Transforming 3D Math & Shaders into High-Performance Silicon Reality — From Automotive Safety Splines to Scalable Game Engines."*
   - Highlights 8+ years across Valeo ADAS, Target (US) WebGL showrooms, MMO engine architecture, and 1,000+ Udemy students.
   - Includes **"Enter 3D Interactive Portfolio 🏝️"** CTA button and 4 interactive domain preview cards that dive straight into their corresponding 3D islands.
2. **🏝️ Portfolio View**:
   - The full interactive 3D orthographic floating islands diorama with camera diving, 360° rubber-band spline squish, Ackermann guidelines, telemetry HUD, and case study drawers.
3. **✍️ Blog View (Coming Soon)**:
   - Dedicated technical writing portal showcasing upcoming deep dives on superellipse proximity math in automotive OpenGL ES, point-cache shader z-fighting elimination, and mobile cloud ray-marching.

---

## 🏛️ Thematic Floating Islands & Architectural Domains

### 🚗 World 0: Valeo ADAS Graphics World
*Domain: Automotive OpenGL ES / C++ / Embedded GPU*
- **360° Rubber-Band Elastic Spline (Obstacle Detection)**: A continuous proximity envelope wrapping around the vehicle perimeter that elastically squishes inward toward the chassis with radial Gaussian falloff when radar/ultrasonic obstacles approach. Color-shifts dynamically from Safe Cyan (`#06b6d4`) to Warning Amber (`#f59e0b`) to Critical Crimson Red (`#ef4444`).
- **Dynamic Steering Guidelines (Kinematic Bicycle Model)**: Real-time dual-tire trajectory prediction ribbon meshes calculated from CAN bus steering angle sensor (SAS) data with distance notches under strict **ISO 26262 ASIL-B** safety compliance.
- **Surround View (AVM) Parking Slots**: Bird’s-eye Around View Monitoring using Inverse Perspective Mapping (IPM) to calibrate wide fisheye camera feeds onto a unified ground plane.
- **Real-Time Engine Telemetry HUD**: Embedded SoC performance telemetry tracking FPS, draw calls, triangles, steering angle, and spline safety bubble clearance.

### ⚡ World 1: Shaders & WebGL Systems World
*Domain: GLSL / WebGL / C++ OpenGL / Cloth Simulation*
- **Bigthinx (Senior Developer & Tech Lead)**: Led WebGL virtual try-on and 3D showroom development for clients including **Target (US)**, **Infosys**, and **Accenture**.
- **Point Cache Garment Shaders**: Solved vertex displacement and z-fighting / z-tearing artifacts on moving avatar bodies in HDR environments.
- **Cloth Simulation & GLTF/GLB Tooling**: Custom editor tool built with OpenGL/WebGL for model serialization and real-time cloth simulation.
- **Custom C++ OpenGL Engine**: Standalone 3D engine built from scratch with OBJ parsing, mouse orbit camera, shader compilation, and buffer management ([GitHub: CustomEngine-using-OpenGL](https://github.com/mikeAlpha/CustomEngine-using-OpenGL)).

### 🎮 World 2: Engine Architecture & Volumetrics World
*Domain: Unity URP / Ray Marching / Memory Systems*
- **Tawasol Riyadh (*The Lost House* MMO)**: Scalable client architecture for large-scale multiplayer, WebSocket synchronization, and live event streaming during map panning/zooming.
- **Mobile-Optimized Cloud Ray Marching**: Volumetric ray-marching shaders with Beer-Lambert optical depth absorption, dynamic volumetric fog, and screen-space dissolve transitions ([GitHub: Interactive-Cloud-System-for-low-poly-games](https://github.com/mikeAlpha/Interactive-Cloud-System-for-low-poly-games)).
- **Hybrid 2D Isometric Sprites in 3D**: Sorting and depth-buffer pipelines rendering high-resolution 2D building sprites inside 3D environments.
- **Zero-GC Procedural Tilemap Builder**: Asynchronous map builder utilizing UniTask and pre-allocated arrays to eliminate heap allocations (0 GC Alloc) in hot update loops ([GitHub: MapBuilderForTilemap](https://github.com/mikeAlpha/MapBuilderForTilemap)).

### ⚙️ World 3: 3D Math, Inverse Kinematics & Systems World
*Domain: Linear Algebra / Inverse Kinematics / AI Trees*
- **Top-Rated Udemy Instructor**: 1000+ students and 4.82★ average rating teaching 3D vector math, transformation matrices, state machines, and pathfinding ([Udemy Course](https://www.udemy.com/course/3d-platformer-game-using-unity)).
- **Custom Inverse Kinematics (IK) FPS Controller**: Analytical two-bone and three-bone limb solvers, procedural weapon sway, recoil impulse, and inventory systems built from scratch ([GitHub: fps_controller](https://github.com/mikeAlpha/fps_controller)).
- **Visual Node-Editor Behavior Tree**: Standalone node editor and execution engine for hierarchical rule-based AI ([GitHub: BehaviourTree](https://github.com/mikeAlpha/BehaviourTree)).
- **Robert Bosch C++ Internship**: Marker-based Augmented Reality using OpenCV for 3D real estate visualization, and real-time virtual fitting room using Xbox Kinect body tracking.

---

## ⚡ Graphics Engineering & Performance Standards

1. **Zero Garbage Collection in the Render Loop (0 GC)**:
   - Guideline curves and rubber-band spline vertices update in-place within pre-allocated `Float32Array` buffers with `.needsUpdate = true`, avoiding GC frame spikes.
2. **Shared Materials & Geometry Batching**:
   - Single-pass shared materials and geometries across all terrain, pines, cottages, and clouds to minimize GPU state switches.
3. **Throttled Pointer Raycasting**:
   - Throttled to ~30Hz with delta timing to guarantee smooth 60 FPS without micro-stutter.
4. **Hardware-Accelerated Composite Layers**:
   - CSS panels use `transform: translateZ(0)`, `will-change`, and `contain: layout style` to prevent DOM layout repaints during WebGL animation.

---

## 🚀 How to Run

Double-click [start-server.bat](file:///c:/mein_web/start-server.bat) in the project root, or execute:
```powershell
.\serve.ps1
```
Navigate to `http://localhost:5173` in any modern web browser.
