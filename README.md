## ESP32CAM-RTSP

**ESP32-based RTSP network camera with web configuration UI, diagnostics, and multiple board variants (PlatformIO / Arduino-ESP32).**

This project turns a range of ESP32 camera boards (OV2640) into a small RTSP/IP camera.  
It exposes:

- **RTSP stream** suitable for NVRs and media players.
- **Motion JPEG HTTP stream** and **snapshot endpoint**.
- **Responsive web UI** for camera tuning, Wi‑Fi configuration, and runtime diagnostics.

The codebase is organized as a **PlatformIO** project using **Arduino-ESP32**, **IotWebConf** for configuration/captive portal, and a small RTSP server library.

---

### Features

- **RTSP video streaming**
  - Uses a custom `rtsp_server` around `OV2640` (`lib/rtsp_server`) to serve RTSP at a configurable port (default `554`).
  - mDNS advertises the RTSP service (`_rtsp._tcp`).

- **HTTP control & status UI**
  - Root page (`/`) rendered from an embedded, minified HTML template (`html/index.html` → `html/index.min.html` → linked via `board_build.embed_txtfiles`).
  - Displays CPU, heap/PSRAM, flash, Wi‑Fi, and camera diagnostics.
  - Provides links to the configuration page and special URLs (RTSP, HTTP stream, snapshot, restart).

- **Camera configuration**
  - Extensive runtime control over OV2640 parameters via `IotWebConf`:
    - Frame size, frame duration (FPS), JPEG quality.
    - Brightness, contrast, saturation, and special effects.
    - White balance, exposure control, AEC/AEC2, gain control and ceilings.
    - Lens correction, gamma, mirroring/flip, etc.
  - Parameters are defined in `src/main.cpp` and default values in `include/settings.h`.

- **Wi‑Fi and captive portal**
  - Device initially exposes its own AP with SSID taken from `WIFI_SSID` (`ESP32CAM-RTSP` by default).
  - `IotWebConf` handles configuration, captive portal, and reconnection.
  - Optional OTA password via `OTA_PASSWORD`.

- **Board abstraction**
  - Multiple ESP32 camera boards supported via `platformio.ini` and JSON board definitions in `boards/`.
  - Each variant maps to correct pinout, PSRAM settings, and camera configuration macros.

---

### Repository Structure

- **`platformio.ini`** – PlatformIO configuration, environments for each supported board, global build flags, and dependencies.
- **`src/main.cpp`** – Application entry point:
  - Initializes serial, power rails, status LEDs, and optional flash LED.
  - Initializes `IotWebConf`, parameter groups, and Wi‑Fi lifecycle callbacks.
  - Attempts camera initialization (with retries), applies camera settings, registers HTTP handlers, and drives the main loop.
- **`include/`**
  - `settings.h` – Application constants and default settings (title, version, Wi‑Fi defaults, RTSP port, camera defaults).
  - `lookup_camera_*` headers – Lookup tables for camera frame sizes, effects, gain ceilings, WB modes.
  - `format_*` headers – Helpers for formatting durations and memory sizes for the UI.
- **`lib/rtsp_server/`**
  - `rtsp_server.h` / `.cpp` – Lightweight RTSP server built on `WiFiServer`, `CStreamer`, and `CRtspSession`.
  - `library.json` – Local library metadata for PlatformIO.
- **`html/`**
  - `index.html` – Human-readable HTML template for the status/config landing page (Mustache-style placeholders).
  - `index.min.html` – Generated & minified version embedded into flash (see `generate_html.*`).
- **`boards/`**
  - JSON files describing different ESP32 camera boards and pin layouts (e.g., `esp32cam_ai_thinker.json`, M5Stack, TTGO, Freenove, Seeed, etc.).
- **`.github/`**
  - CI workflows and dependency metadata.

---

### Supported Boards & Environments

PlatformIO environments are declared in `platformio.ini`, with additional board definitions in `boards/`.  
Examples (non-exhaustive):

- `esp32cam_ai_thinker`
- `esp32cam_espressif_esp_eye`
- `esp32cam_espressif_esp32s2_cam_board`, `esp32s2_cam_header`
- `esp32cam_espressif_esp32s3_cam_lcd`, `esp32s3_eye`, `esp32cam_s3_wroom_n16r8`
- `esp32cam_freenove_wrover_kit`, various Freenove S3 boards
- M5Stack camera and UnitCam variants (`m5stack_camera`, `m5stack_camera_psram`, `m5stack_unitcam`, `m5stack_unitcams3`, `m5stack_wide`, `m5stack_m5poecam_w`, `m5stack-timer-cam`)
- TTGO camera boards (`ttgo_t_camera`, `ttgo_t_journal`)
- Seeed XIAO ESP32S3 Sense

To use a given board, select or set the corresponding environment (see below).

---

### Build & Flash (PlatformIO)

**Prerequisites**

- PlatformIO Core (`pio`) or VS Code + PlatformIO extension.
- ESP32 toolchain and USB/serial drivers for your OS.

**1. Select an environment**

Either:

- Edit `platformio.ini` and set one of the `default_envs` in the `[platformio]` section (uncomment the desired environment), or
- Pass the environment explicitly on the command line via `-e`.

**2. Build**

```bash
pio run -e esp32cam_ai_thinker
```

**3. Flash**

With the board attached over USB/serial:

```bash
pio run -e esp32cam_ai_thinker -t upload
```

**4. Monitor serial output**

```bash
pio device monitor -b 115200
```

The project is configured with:

- `monitor_speed = 115200`
- Additional filters including `esp32_exception_decoder`.

---

### Network Configuration & First Boot

On first boot or when configuration is missing/invalid:

1. The device starts an **access point** with SSID derived from `WIFI_SSID` (`ESP32CAM-RTSP` by default) and internal device ID.
2. Connect to that AP from a laptop/phone.
3. The captive portal / `IotWebConf` UI will appear (or open a browser to `http://192.168.4.1`).
4. Configure:
   - Target Wi‑Fi SSID and password.
   - Optional AP timeout and other IotWebConf parameters.
   - Camera parameters (frame size, quality, exposure, etc.).
5. Save & reboot; the device will attempt to join the configured Wi‑Fi network.

On subsequent boots, if Wi‑Fi connection succeeds, the device will:

- Start the HTTP web server on port `80`.
- Initialize the camera and apply settings.
- Start the RTSP server on port defined in `settings.h` (`RTSP_PORT`, default `554`).
- Register mDNS (`esp32-<MAC>.local`) and advertise HTTP + RTSP services.

---

### Web UI & Endpoints

Assuming the device has IP `192.168.1.50` on your LAN:

- **Landing page / diagnostics**
  - `http://192.168.1.50/`
  - Shows board, CPU, memory, Wi‑Fi, and camera configuration & status.
  - Provides button to open configuration UI (IotWebConf).

- **Configuration UI**
  - `http://192.168.1.50/config`
  - Full configuration for Wi‑Fi and all camera parameters.

- **RTSP stream**
  - `rtsp://192.168.1.50:554/mjpeg/1`
  - Use with VLC, ffmpeg, Home Assistant, NVRs, etc. (port configurable via `RTSP_PORT`).

- **HTTP Motion JPEG stream**
  - `http://192.168.1.50/stream`
  - Multipart MJPEG stream suitable for browser-based preview or integrations that expect MJPEG over HTTP.

- **Snapshot**
  - `http://192.168.1.50/snapshot`
  - Returns a single JPEG frame.

- **Restart device**
  - `http://192.168.1.50/restart`
  - Triggers a software restart after disconnecting Wi‑Fi.

Exact URLs displayed in the web UI are generated dynamically using the current IPv4 address and RTSP port.

---

### Configuration & Tuning

Most tunable defaults live in `include/settings.h`:

- **Application metadata**
  - `APP_TITLE`, `APP_VERSION`.
- **Network & security**
  - `WIFI_SSID` (default AP SSID when unconfigured).
  - `WIFI_PASSWORD` (can be `nullptr` to allow open AP in configuration mode).
  - `OTA_PASSWORD` (for OTA updates via IotWebConf / Arduino-ESP32 facilities).
  - `CONFIG_VERSION` (bump when changing persistent config layout to force reset).
- **RTSP**
  - `RTSP_PORT` (default `554`).
- **Camera defaults**
  - `DEFAULT_FRAME_DURATION`, `DEFAULT_FRAME_SIZE`, `DEFAULT_JPEG_QUALITY` (PSRAM-aware).
  - Exposure, gain, WB, lens correction, and other image processing defaults.

Runtime parameters are stored in non-volatile memory via `IotWebConf`.  
Any changes made via the configuration UI are persisted and applied on subsequent boots.

---

### HTML Template Workflow

The landing page uses a minified, embedded HTML asset:

- Source: `html/index.html` (with Mustache-style placeholders).
- Minified output: `html/index.min.html`.
- Embedded via `board_build.embed_txtfiles` in `platformio.ini`.

Helper scripts:

- `generate_html.sh` / `generate_html.ps1` – Generate and minify the HTML for inclusion in firmware.

If you modify `index.html`, re-run the appropriate script for your platform before building so `index.min.html` stays in sync.

---

### Extending / Integrating

- **Adding a new board**
  - Create a new JSON under `boards/` describing the board, pins, and camera configuration.
  - Add a corresponding `[env:...]` block in `platformio.ini` referencing that board JSON.

- **Adding HTTP APIs**
  - Extend the `web_server` routes in `src/main.cpp` to expose new endpoints.
  - Use the existing snapshot/stream/restart handlers as reference patterns.

- **Changing default behavior**
  - Adjust constants in `settings.h` (titles, defaults, ports, config version).
  - Consider bumping `CONFIG_VERSION` when the layout or semantic meaning of stored parameters changes.

---

### Known Considerations

- **Camera initialization**
  - Camera init is retried a limited number of times on boot. Failures are surfaced via the web UI with both error code and text (`CameraInitResultText`).
  - Incorrect pin mappings or insufficient PSRAM bandwidth will typically show up here.

- **Performance vs. quality**
  - Frame size and JPEG quality significantly impact bandwidth and latency, especially on constrained Wi‑Fi or when using multiple RTSP clients.
  - `DEFAULT_JPEG_QUALITY` is tuned to use a lower (better) quality value when PSRAM is present.

---

### License / Attribution

This project is structured as a standard PlatformIO Arduino-ESP32 application with local libraries.  
Refer to the repository’s license file (if present) or commit history for original authorship and contribution details.

