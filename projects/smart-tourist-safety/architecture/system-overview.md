# System Architecture Overview (Proposed Concept)

## 1. High-Level Flow

```text
[Tourist Mobile App / Wearable]
        │
        ├──► Geo-Fence Engine (Safe / Caution / Restricted Zones)
        │
        ├──► Blockchain Digital Identity (Verifiable Traveler Credential)
        │
        └──► AI Safety Monitor (Anomaly & Distress Evaluation)
                    │
                    ▼
        [Incident Response & Alert Dispatch]
```

## 2. Subsystem Responsibilities

1. **Digital Identity Layer**
   - Stores verifiable identity attestations on a blockchain ledger so authorized responders can validate traveler identity and emergency contacts without centralized data exposure.
2. **Geo-Fencing Layer**
   - Evaluates real-time coordinates against designated tourist-zone polygons and emits boundary-crossing events when a traveler enters high-risk or restricted areas.
3. **AI Monitoring & Incident Response**
   - Combines geo-fence transitions, prolonged inactivity, or SOS triggers to raise prioritized incident tickets for local response teams.
