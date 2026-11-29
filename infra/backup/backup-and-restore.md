# Paperclip Backup and Restore Plan

Status: procedure prepared; no live instance or backup destination exists yet.

## Why a database dump alone is not enough

Paperclip's current documentation separates:
- PostgreSQL database records.
- Persistent uploads and storage files.
- Agent personal files and skill packages.
- Instance configuration and generated environment secrets.
- The secrets master key used to decrypt stored credentials and identities.

A database backup without the matching secrets key cannot fully recover the same instance. A database backup also does not contain uploaded bytes or locally stored agent files.

Official references:
- https://docs.paperclip.ing/reference/deploy/database/
- https://docs.paperclip.ing/reference/deploy/storage/
- https://docs.paperclip.ing/reference/cli/setup-commands/

## Required backup set

For disaster recovery, preserve all of the following as one versioned backup set:

1. A consistent database snapshot created with `paperclipai db:backup`.
2. Instance configuration: `config.json`.
3. Instance environment file: `.env` (contains signing secrets; treat as highly sensitive).
4. Secrets encryption key: `secrets/master.key` (must match the database).
5. Persistent storage directory: `data/storage`.
6. Company and agent files: `companies/` and all other instance-owned persistent directories.
7. A manifest recording Paperclip version, backup timestamp, instance ID, and checksums. Do not include secret values in the manifest.

## Backup destination rules

- The final backup must be encrypted and stored off the VPS.
- Never put backups only on the same VPS disk.
- Never put secrets, raw backups, or private keys in the public GitHub repository.
- Keep the encryption recovery key outside the VPS and separate from the encrypted backup.
- Use the provider's encrypted off-host nightly backups as an additional layer, not as the only tested recovery mechanism.
- Simafri advertises seven nightly encrypted off-host copies for its student VPS, but the actual account's restore process and terms must be confirmed after provisioning.

## Database snapshot command

Run as the dedicated `paperclip` user, after deployment and after confirming the installed CLI version:

```bash
mkdir -p /home/paperclip/backups/database
paperclipai db:backup --dir /home/paperclip/backups/database --retention-days 14 --json
```

Verify that the command reports a successful backup file and that the file is non-empty. This is only the database component, not the complete disaster-recovery set.

## Restore acceptance test

Do not call backups production-ready until a restore has been tested into a separate empty test instance:

1. Provision an isolated test directory/instance, never overwrite production.
2. Restore the database snapshot using the current Paperclip-supported PostgreSQL restore procedure.
3. Restore the matching configuration, environment, storage, company/agent files, and exact secrets master key.
4. Start the test instance with network exposure disabled or restricted.
5. Run `paperclipai doctor`.
6. Verify that the same companies, agents, tasks, uploads, agent files, and encrypted secrets are accessible.
7. Record the result and exact Paperclip version in the recovery log.
8. Destroy the test copy securely after verification.

## Current status

- No Paperclip instance exists yet.
- No database backup exists.
- No external backup destination has been selected or tested.
- No restore drill has been performed.

This is a mandatory deployment gate, not a completed task.
