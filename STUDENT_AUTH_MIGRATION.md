# Student authentication migration

Current implementation uses anonymous authentication and browser-side password checks. Target: permanent Firebase Authentication identity, trusted student profile provisioning and server-enforced access. Preserve NIS, student document IDs, class assignments and historical submissions.

## Release gates
1. Inventory active student master records and access records without changing them.
2. Define unique NIS-to-UID mapping and detect conflicts. Do not merge or delete automatically.
3. Test permanent authentication using synthetic accounts in an isolated environment.
4. Test rules denying anonymous profile creation and cross-student access, while permitting legitimate class and assignment workflows.
5. Verify historical submissions remain visible by NIS and authorized group membership.
6. Coordinate frontend and rules cutover only after tests pass. Do not disable anonymous provider prematurely.
7. Verify login, logout, account recovery, class changes and disabled access. Keep rollback plan and audit trail.

Never expose password hashes or service credentials. Use verified account recovery and individual temporary credentials rather than a permanent shared password. No paid service activation or production deletion.
