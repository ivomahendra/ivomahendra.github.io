# GitHub project synchronization

The portfolio's project data is generated from the public GitHub API during every site build.

## Sources

- Owned repositories: `GET /users/ivomahendra/repos`
- Repositories starred by the account owner: `GET /users/ivomahendra/starred`

The synchronizer stores both community star counts and whether the account owner starred each owned repository in `src/data/github-repos.json`.

## Featured-project rule

A repository is promoted into `#projects` when all of these conditions are met:

1. It belongs to the account owner and is public.
2. It is not a fork or archived repository.
3. It has project metadata (description, primary language, or topics).
4. It has at least one community star **or** the account owner has starred it.

The profile repository and portfolio repository are excluded. Existing manually curated project cards remain visible and are not duplicated by matching repository names.

## Refresh cadence

- On every push to `master` or `main`.
- On a scheduled GitHub Actions run every six hours.
- Manually through `workflow_dispatch`.

The workflow runs `npm run build`, which invokes `npm run sync:github` before Astro validation and static generation. If the GitHub API sync fails, the build fails rather than silently publishing an old snapshot.

## Local verification

```bash
npm run sync:github
npm run check
npm run build
```
