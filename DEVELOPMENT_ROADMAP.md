# EcoTrack development roadmap

A: Account recovery — verify live account audit, secure recovery and student authentication.
B: Data integrity — duplicate identities, class consistency and orphan records.
C: UI/UX — responsive navigation, accessible feedback and clear loading states.
D: Performance — measure Firestore reads before introducing caching; invalidate after writes.
E: Security and reliability — rules tests, authorization tests, retry and error states.
F: Backup — plan administrator-only exports excluding credentials and password hashes; verify restoration in isolation.
G: QA and documentation — CI regression tests and release checkpoints.

Keep Firebase primary, preserve historical data, do not enable paid services, and avoid destructive automatic repairs. Independent changes can proceed while CI runs; dependent production releases require passing checks and runtime verification.
