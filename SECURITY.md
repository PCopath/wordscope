# Security Policy

## Reporting a vulnerability

Please do not open a public issue for a suspected vulnerability or exposed credential. Report it privately through the repository owner's GitHub profile and include:

- the affected route or component;
- a concise reproduction;
- the potential impact; and
- any suggested mitigation.

Do not access, modify, or retain data that does not belong to you while testing.

## Supported version

Security fixes are applied to the latest version on `main`.

## Credential policy

- Secrets belong in deployment environment variables, never in Git.
- Values prefixed with `NEXT_PUBLIC_` are delivered to browsers and must not contain private credentials.
- The Supabase anonymous key is intentionally public, but it is safe only when Row Level Security and Storage policies correctly isolate user data.
- A secret found in Git history must be revoked first, then removed from every reachable ref before the repository is republished.
