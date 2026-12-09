# Alfaisal Perfumes — development governance

- Preserve the B2B quotation model, existing branding, and customer data.
- Read relevant code and rules before editing. Keep changes scoped to one documented fix per commit.
- Never commit secrets, credentials, real inquiries, or production exports. Use synthetic fixtures.
- Authentication is not authorization: enforce explicit administrator claims in database and storage rules. Default deny unknown collections.
- Never weaken production security for demo or seed convenience.
- Use Conventional Commits and semantic versioning. Push scoped changes directly to main as authorized by the owner. Do not publish releases or deploy production rules without explicit owner approval.
- Run lint, type checks, build, and relevant unit/emulator/browser tests before pushing whenever available. Report exact results and blockers; never claim unrun tests passed.
- Verify remote main branch and commit diff, avoid force pushes, and document migrations, rollout and rollback risks.
- Never deploy rules, change live claims, or mutate production data without explicit approval.
