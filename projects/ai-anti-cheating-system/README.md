# AI-Based Anti-Cheating System for Online Examinations

**Event:** AI-thon Hackathon (**First Prize**)  
**Category:** AI / Computer Vision · Browser Extension  
**Author:** Prakasa Mitran U

## Overview

An AI-assisted online examination monitoring solution designed for **Google Meet integration** and **browser-extension deployment**. The system combines real-time computer-vision analysis with browser-level telemetry to detect suspicious behaviors during remote assessments and flag events for post-session review and examination integrity.

## Key Capabilities

- **Google Meet & Browser-Extension Deployment:** Runs alongside active Google Meet exam sessions via a lightweight browser extension.
- **Multiple Face Detection:** Identifies when more than one person appears in the candidate's camera frame.
- **Looking-Away Behavior:** Tracks head/gaze orientation to detect sustained looking-away intervals.
- **Mobile-Phone Presence:** Detects handheld mobile devices in the webcam feed.
- **Browser-Tab Switching:** Captures tab switches and window focus changes during an active exam session.
- **Suspicious-Activity Flagging:** Aggregates vision and browser events into structured, timestamped flags to support proctor review and examination integrity.

## Folder Structure

```text
ai-anti-cheating-system/
├── README.md
├── extension/
│   ├── manifest.json       # Manifest V3 browser extension configuration
│   └── background.js       # Tab-switch & Google Meet session event tracker
└── vision/
    └── monitor.py          # Computer-vision monitoring & event flagging module
```

## Tech Stack

- **Computer Vision:** Python, OpenCV / Vision Pipeline
- **Browser Extension:** JavaScript (Manifest V3), Chrome Tabs & Windows APIs
- **Integration Target:** Google Meet
