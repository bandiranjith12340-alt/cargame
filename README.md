# Ferrari 458 Italia — 20-Level World Championship 3D

A fast-paced 3D highway racing game built with **Three.js** (`v0.169.0`), featuring a Draco-compressed Ferrari 458 Italia `.glb` model, **20 international locations**, a **20-car competitive grid**, aggressive AI overtaking battles, and a live **top-left circular radar**.

---

## Features

* **20-Level World Championship:** Race across 20 unique stages with increasing distances (1.20 km to 8.50 km), from *Monza Autostrada* and *Monaco Harbor Tunnel* to *Tokyo Wangan Bayshore* and the *Nürburgring World Finale*.
* **20-Car Grid & Rival Overtaking AI:** Compete against 19 AI Ferrari drivers that actively weave between lanes to overtake slower traffic and challenge your position. Includes live alerts when a rival overtakes you and bonus points when you overtake them back.
* **Top-Left Circular Radar:** Real-time radar showing road lanes, all 19 rivals around you, oncoming overtake threats, and the approaching finish gate.
* **Turbo Boost & Sport Mode:** Activate dual exhaust flames with **Turbo Boost** (`B` / `E`) or toggle **Sport Mode** (`Shift`) for higher top speed and sharper acceleration.
* **Custom Paint, Lighting & Headlights:** Switch between 6 Ferrari colors, toggle **Day / Sunset / Night** environments, and control working headlights (`H`).
* **5-Star Rating & Classification:** Cross the finish gate to see the official 20-car standings and earn a star rating up to **S+**.
* **Glass-Break Collision FX:** High-impact crashes trigger a spiderweb glass-crack overlay, flying glass shards, camera shake, and synthesized Web Audio sound effects.
* **Desktop & Mobile Controls:** Supports keyboard controls alongside responsive on-screen steering arrows, gas/brake pedals, and a touch boost button.

---

## Controls

| Action | Keyboard | On-Screen |
| :--- | :--- | :--- |
| Accelerate | `W` or `↑` | Gas Pedal (bottom-right) |
| Brake | `S` or `↓` | Brake Pedal (bottom-right) |
| Steer Left / Right | `A` / `D` or `←` / `→` | Arrow Pads (bottom-left) |
| Turbo Boost | `B` or `E` | `TURBO BOOST` button |
| Sport Mode | `Shift` | `SPORT MODE` button |
| Headlights | `H` | `LIGHTS ON/OFF` button |
| Change Camera | `C` | 📷 button |
| Pause / Level Select | `P` | ⏸ button |
| Restart Stage | `R` | ↻ button |
| Mute / Unmute Audio | `M` | 🔊 button |

---

## How to Run Locally

Because the game uses **Three.js ES Modules** and a remote `.glb` model, run it through a local web server (rather than opening the HTML file directly):

1. Clone or download this repository.
2. Open the folder in **VS Code**.
3. Launch `index.html` using the **Live Server** extension (`ritwickdey.LiveServer`), or run any local HTTP server in the project directory.

---

## Built With

* **HTML5 / CSS3 / JavaScript (ES Modules)**
* **Three.js `v0.169.0`** (`GLTFLoader`, `DRACOLoader`, `RGBELoader`)
* **Web Audio API** (synthesized flat-plane V8 engine & glass-shatter crash audio)
* **HTML5 Canvas 2D** (circular tachometer & real-time radar map)
