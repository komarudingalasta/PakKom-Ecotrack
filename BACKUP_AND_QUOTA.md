# Backup and quota

## D — Read budget
The master page currently loads students, users and studentAccess concurrently. One full load costs approximately the sum of documents returned (minimum one read per query, excluding rule-dependent reads). Switching local tabs should not reload those collections. Measure actual usage in Firebase before introducing caching. Invalidate cached data after writes and never share caches between users.

## F — Backup
Export only authorized master data and historical environmental records. Exclude password hashes, tokens, service credentials and temporary authentication profiles. Include schema version, timestamp, collection counts and document IDs. Keep backups private. Validate restoration in isolation before allowing production restore. Never automatically overwrite or delete production records.
