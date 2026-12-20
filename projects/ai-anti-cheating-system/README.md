# AI-Based Anti-Cheating System for Online Examinations

**Event:** AI-thon Hackathon (**First Prize**)  
**Category:** AI / Computer Vision · Browser Extension  
**Author:** Prakasa Mitran U

## Overview

An AI-assisted online examination monitoring solution designed for **Google Meet integration** and **browser-extension deployment**. The system combines real-time computer-vision analysis with browser-level telemetry to detect suspicious behaviors during remote assessments and flag events for post-session review and examination integrity.

## Key Capabilities

- **Google Meet & Browser-Extension Deployment:** Runs alongside active Google Meet exam sessions via a lightweight Manifest V3 browser extension.
- **Multiple Face Detection:** Identifies when more than one person appears in the candidate's camera frame.
- **Looking-Away Behavior:** Tracks face/eye visibility to detect sustained looking-away intervals.
- **Mobile-Phone Presence:** Flags handheld mobile-device detection events in the monitoring pipeline.
- **Browser-Tab Switching:** Captures tab switches and window focus changes during an active exam session.
- **Suspicious-Activity Flagging:** Aggregates vision and browser events into structured, timestamped flags to support proctor review and examination integrity.

## Folder Structure

```text
ai-anti-cheating-system/
├── README.md
├── extension/
│   ├── manifest.json       # Manifest V3 browser extension configuration
│   ├── background.js       # Tab-switch & Google Meet session event tracker
│   ├── popup.html          # Extension popup UI to inspect/clear flags
│   └── popup.js            # Popup event-list controller
└── vision/
    ├── requirements.txt    # Python dependency (opencv-python)
    └── monitor.py          # Runnable CLI for --demo simulation & webcam monitoring
```

## Quick Start

### 1. Run the Vision Monitor (Python)

Run the built-in simulation (no external dependencies required):

```bash
python vision/monitor.py --demo
```

Or run live webcam monitoring with OpenCV:

```bash
pip install -r vision/requirements.txt
python vision/monitor.py --camera 0 --output session-flags.json
```

### 2. Load the Browser Extension (Chrome / Edge)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder.
4. Open a Google Meet tab and switch tabs to see flagged events in the extension popup.
