"""
AI-Based Anti-Cheating System - Vision Monitoring Module

Supports two modes:
1. --demo   : Runs a zero-dependency simulation of exam frames and prints
              flagged suspicious-activity events (multiple faces, looking away,
              mobile-phone presence).
2. Webcam   : Uses OpenCV Haar cascades on a live camera feed (--camera 0) to
              detect multiple faces, no-face intervals, and looking-away states.
"""

from __future__ import annotations

import argparse
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
import json
from pathlib import Path
from typing import List


@dataclass
class IntegrityFlag:
    event_type: str
    severity: str
    timestamp: str
    message: str


@dataclass
class FrameObservation:
    face_count: int
    looking_away: bool
    phone_detected: bool


@dataclass
class ExamSessionMonitor:
    session_id: str
    flags: List[IntegrityFlag] = field(default_factory=list)

    def evaluate_frame(self, obs: FrameObservation) -> List[IntegrityFlag]:
        new_flags: List[IntegrityFlag] = []
        now = datetime.now(timezone.utc).isoformat()

        if obs.face_count > 1:
            new_flags.append(
                IntegrityFlag(
                    event_type="MULTIPLE_FACES",
                    severity="HIGH",
                    timestamp=now,
                    message=f"Detected {obs.face_count} faces in frame.",
                )
            )
        elif obs.face_count == 0:
            new_flags.append(
                IntegrityFlag(
                    event_type="NO_FACE",
                    severity="MEDIUM",
                    timestamp=now,
                    message="Candidate face not visible in frame.",
                )
            )

        if obs.looking_away:
            new_flags.append(
                IntegrityFlag(
                    event_type="LOOKING_AWAY",
                    severity="MEDIUM",
                    timestamp=now,
                    message="Sustained looking-away behavior detected.",
                )
            )

        if obs.phone_detected:
            new_flags.append(
                IntegrityFlag(
                    event_type="MOBILE_PHONE_DETECTED",
                    severity="HIGH",
                    timestamp=now,
                    message="Mobile phone presence detected in frame.",
                )
            )

        self.flags.extend(new_flags)
        return new_flags

    def export_json(self, output_path: Path) -> None:
        payload = {
            "session_id": self.session_id,
            "total_flags": len(self.flags),
            "flags": [asdict(flag) for flag in self.flags],
        }
        output_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def run_demo(monitor: ExamSessionMonitor) -> None:
    sample_frames = [
        FrameObservation(face_count=1, looking_away=False, phone_detected=False),
        FrameObservation(face_count=2, looking_away=False, phone_detected=False),
        FrameObservation(face_count=1, looking_away=True, phone_detected=False),
        FrameObservation(face_count=1, looking_away=False, phone_detected=True),
        FrameObservation(face_count=0, looking_away=False, phone_detected=False),
    ]

    for idx, frame in enumerate(sample_frames, start=1):
        flagged = monitor.evaluate_frame(frame)
        if not flagged:
            print(f"[Frame {idx}] OK - Normal candidate posture")
        for flag in flagged:
            print(f"[Frame {idx}] [{flag.severity}] {flag.event_type}: {flag.message}")


def run_webcam(monitor: ExamSessionMonitor, camera_index: int) -> None:
    try:
        import cv2  # type: ignore
    except ImportError as exc:
        raise SystemExit(
            "OpenCV is required for webcam mode. Install with: pip install -r vision/requirements.txt\n"
            "Or run without OpenCV using: python vision/monitor.py --demo"
        ) from exc

    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    eye_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_eye.xml"
    )

    cap = cv2.VideoCapture(camera_index)
    if not cap.isOpened():
        raise SystemExit(f"Could not open camera index {camera_index}.")

    print("Monitoring started. Press 'q' in the preview window to stop.")
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(gray, scaleFactor=1.2, minNeighbors=5)

            looking_away = False
            for (x, y, w, h) in faces:
                cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 200, 120), 2)
                roi_gray = gray[y : y + h, x : x + w]
                eyes = eye_cascade.detectMultiScale(roi_gray, scaleFactor=1.1, minNeighbors=4)
                if len(eyes) == 0:
                    looking_away = True

            obs = FrameObservation(
                face_count=len(faces),
                looking_away=looking_away,
                phone_detected=False,
            )
            for flag in monitor.evaluate_frame(obs):
                print(f"[{flag.severity}] {flag.event_type}: {flag.message}")

            cv2.imshow("AI-thon Exam Monitor", frame)
            if cv2.waitKey(1) & 0xFF == ord("q"):
                break
    finally:
        cap.release()
        cv2.destroyAllWindows()


def main() -> None:
    parser = argparse.ArgumentParser(description="AI-Based Anti-Cheating Vision Monitor")
    parser.add_argument("--session-id", default="aithon-demo-01", help="Exam session identifier")
    parser.add_argument("--demo", action="store_true", help="Run zero-dependency sample frame simulation")
    parser.add_argument("--camera", type=int, default=0, help="Webcam index for live monitoring")
    parser.add_argument("--output", type=Path, default=None, help="Optional path to save flagged events JSON")
    args = parser.parse_args()

    monitor = ExamSessionMonitor(session_id=args.session_id)
    if args.demo:
        run_demo(monitor)
    else:
        run_webcam(monitor, args.camera)

    if args.output:
        monitor.export_json(args.output)
        print(f"Saved {len(monitor.flags)} flags to {args.output}")


if __name__ == "__main__":
    main()
