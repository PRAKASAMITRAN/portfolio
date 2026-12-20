# Footstep Power Generation System

**Hardware:** Arduino Uno · Piezoelectric Sensors  
**Showcase:** TECHNOZARE (College Technical Fest)  
**Category:** IoT / Embedded Hardware  
**Author:** Prakasa Mitran U

## Overview

A footstep-based power-generation prototype built using **piezoelectric sensors** and an **Arduino Uno**. The prototype demonstrates the principle of converting mechanical pressure from human footsteps into usable electrical energy and monitoring the generated output in real time.

## Key Highlights

- **Mechanical-to-Electrical Transduction:** Piezoelectric sensor array captures pressure from footsteps and produces electrical pulses.
- **Signal Conditioning & Sensing:** Interfaces the harvested voltage with an Arduino Uno analog input (`A0`) for step detection and voltage measurement.
- **TECHNOZARE Presentation:** Built and demonstrated as a working hardware prototype at **TECHNOZARE**, a college technical fest.

## Hardware Wiring

| Component | Arduino Uno Pin | Notes |
| --- | --- | --- |
| Piezoelectric Array (+) via Bridge Rectifier | `A0` | Use a `1 MΩ` parallel bleed resistor and `5.1 V` Zener clamp for ADC protection |
| Piezoelectric Array (-) / Ground | `GND` | Common ground reference |
| Status LED (built-in) | `13` | Blinks on each detected footstep pulse |

## Folder Structure

```text
footstep-power-generation/
├── README.md
└── arduino/
    └── footstep_power_monitor.ino  # Arduino Uno analog sensing & step counter sketch
```

## Quick Start (Arduino IDE)

1. Open [footstep_power_monitor.ino](arduino/footstep_power_monitor.ino) in **Arduino IDE**.
2. Select **Tools → Board → Arduino Uno** and choose your COM port.
3. Click **Upload**.
4. Open **Tools → Serial Monitor** at `9600` baud and press the piezo tile to observe step counts and voltage readings.
