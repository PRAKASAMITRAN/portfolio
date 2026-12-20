"""
Reference monitoring pipeline for AI-Based Anti-Cheating System.
Handles frame-level checks (multiple faces, looking-away behavior,
mobile-phone presence) and emits structured suspicious-activity flags.
"""

from dataclasses import dataclass, field
from datetime import datetime, timezone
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
