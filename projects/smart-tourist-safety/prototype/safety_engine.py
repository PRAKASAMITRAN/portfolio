"""
Smart Tourist Safety Monitoring & Incident Response System (Concept Prototype)

Zero-dependency Python prototype demonstrating:
1. Blockchain-style hash-chained digital identity verification
2. Geo-fence zone evaluation (SAFE, CAUTION, RESTRICTED)
3. AI-inspired risk scoring & incident-response alert generation
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
import hashlib
import json
import math
from typing import List


@dataclass
class IdentityBlock:
    index: int
    tourist_id: str
    credential_hash: str
    prev_hash: str
    timestamp: str
    block_hash: str = ""

    def compute_hash(self) -> str:
        payload = f"{self.index}|{self.tourist_id}|{self.credential_hash}|{self.prev_hash}|{self.timestamp}"
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()


class DigitalIdentityLedger:
    def __init__(self) -> None:
        self.chain: List[IdentityBlock] = []
        genesis = IdentityBlock(
            index=0,
            tourist_id="GENESIS",
            credential_hash="0" * 64,
            prev_hash="0" * 64,
            timestamp=datetime.now(timezone.utc).isoformat(),
        )
        genesis.block_hash = genesis.compute_hash()
        self.chain.append(genesis)

    def register_tourist(self, tourist_id: str, passport_ref: str) -> IdentityBlock:
        credential_hash = hashlib.sha256(f"{tourist_id}:{passport_ref}".encode("utf-8")).hexdigest()
        prev_block = self.chain[-1]
        block = IdentityBlock(
            index=len(self.chain),
            tourist_id=tourist_id,
            credential_hash=credential_hash,
            prev_hash=prev_block.block_hash,
            timestamp=datetime.now(timezone.utc).isoformat(),
        )
        block.block_hash = block.compute_hash()
        self.chain.append(block)
        return block

    def verify_chain(self) -> bool:
        for i in range(1, len(self.chain)):
            curr = self.chain[i]
            prev = self.chain[i - 1]
            if curr.prev_hash != prev.block_hash or curr.block_hash != curr.compute_hash():
                return False
        return True


@dataclass
class GeoFenceZone:
    name: str
    center_lat: float
    center_lon: float
    radius_km: float
    risk_level: str  # SAFE | CAUTION | RESTRICTED


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(a))


@dataclass
class TelemetryEvent:
    tourist_id: str
    lat: float
    lon: float
    sos_pressed: bool = False
    inactivity_minutes: int = 0


def evaluate_incident(
    event: TelemetryEvent, zones: List[GeoFenceZone], ledger: DigitalIdentityLedger
) -> dict:
    matched_zone = None
    for zone in zones:
        if haversine_km(event.lat, event.lon, zone.center_lat, zone.center_lon) <= zone.radius_km:
            matched_zone = zone
            break

    zone_risk = matched_zone.risk_level if matched_zone else "OUTSIDE_MONITORED_ZONE"
    risk_score = 0.1
    if zone_risk == "CAUTION":
        risk_score += 0.35
    elif zone_risk in ("RESTRICTED", "OUTSIDE_MONITORED_ZONE"):
        risk_score += 0.6
    if event.inactivity_minutes >= 20:
        risk_score += 0.2
    if event.sos_pressed:
        risk_score = 1.0

    risk_score = min(1.0, round(risk_score, 2))
    dispatch = risk_score >= 0.65

    return {
        "tourist_id": event.tourist_id,
        "identity_ledger_valid": ledger.verify_chain(),
        "zone": matched_zone.name if matched_zone else "Unmapped",
        "zone_risk": zone_risk,
        "risk_score": risk_score,
        "incident_dispatch": dispatch,
    }


def main() -> None:
    ledger = DigitalIdentityLedger()
    ledger.register_tourist("TR-2026-001", "IND-PASS-DEMO-8841")

    zones = [
        GeoFenceZone("Heritage Plaza", 9.9195, 78.1193, 1.5, "SAFE"),
        GeoFenceZone("Coastal Cliff Trail", 9.9350, 78.1400, 0.8, "CAUTION"),
        GeoFenceZone("Restricted Forest Sector", 9.9600, 78.1800, 1.0, "RESTRICTED"),
    ]

    scenarios = [
        TelemetryEvent("TR-2026-001", 9.9198, 78.1190, sos_pressed=False, inactivity_minutes=2),
        TelemetryEvent("TR-2026-001", 9.9352, 78.1401, sos_pressed=False, inactivity_minutes=25),
        TelemetryEvent("TR-2026-001", 9.9602, 78.1802, sos_pressed=True, inactivity_minutes=5),
    ]

    for idx, event in enumerate(scenarios, start=1):
        result = evaluate_incident(event, zones, ledger)
        print(f"Scenario {idx}: {json.dumps(result)}")


if __name__ == "__main__":
    main()
