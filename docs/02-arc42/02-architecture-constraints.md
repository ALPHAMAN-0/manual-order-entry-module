# 2. Architecture Constraints

What the design had to accept from the start.

## Technical

| Constraint | Background / evidence |
|------------|-----------------------|
| Next.js, React and TypeScript for the frontend | Set by the brief. Next.js 16, React 19, TypeScript 5 in `package.json` |
| Node.js for the backend | Set by the brief. Node.js 22 or newer in `package.json` |
| PostgreSQL as the database | Set by the brief. Version 17 in `docker-compose.yml` |
| REST endpoints and status codes | Five endpoints and the codes 200, 201, 400, 404, 409 and 500 are set by the brief |

## Organisational

| Constraint | Background / evidence |
|------------|-----------------------|
| Technical assessment with a short time limit | Scope stays close to the brief |
| Public Git repository with meaningful commits | Set by the brief |

## Conventions

| Constraint | Background / evidence |
|------------|-----------------------|
| ESLint with the Next.js and TypeScript rules | `eslint.config.mjs` |
| Strict TypeScript | `tsconfig.json` |
| Commit messages start with a type such as `feat:`, `test:` or `chore:` | Git history |
| Tests are written before the code they check | [TDD evidence](../tdd-evidence.md) |

**Evidence:** `package.json`, `tsconfig.json`, `eslint.config.mjs`, `docker-compose.yml`
