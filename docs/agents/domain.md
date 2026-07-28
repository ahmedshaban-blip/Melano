# Domain documentation

## Layout

Melano uses a single-context documentation layout:

- `CONTEXT.md` at the repository root is the shared domain context.
- `docs/adr/` contains architecture decision records.

## Consumer rules

- Read `CONTEXT.md` before work that depends on domain terminology, product behavior, or established constraints.
- Read relevant ADRs before proposing or changing architectural boundaries.
- Update `CONTEXT.md` when the project's stable domain language changes.
- Add an ADR for durable, consequential architectural decisions; do not use ADRs for temporary implementation details.
