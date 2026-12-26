# Backup

Backup exports all local data as a JSON file and imports a file with Replace (this browser becomes a copy of the file) or Merge (records combined by id).

## Sub-features

- `backup-export` downloads the JSON backup.
- `backup-import-replace` replaces all data from a file.
- `backup-import-merge` merges by id.
- `backup-invalid` rejects a file that is not a backup.

## How to get to it (user POV)

- On the home page choose `Backup`.

## Driving it with verify-web

Preconditions:

- The instance is healthy. Save a match first so the export is not empty.

- **Export.** Open Backup, click export. Run `$V browser downloads`; the JSON file is listed in the run dir.
- **Import.** Run `$V browser upload 'input[type=file]' <file>`, choose Replace or Merge.
- **Proof.** Downloaded file contents, and `localStorage` after import.

## Gotchas

- Downloads land in the run dir, which cleanup deletes; copy the file into the evidence dir before cleanup if it is proof.
- Import asks for confirmation through the app's confirm dialog.
