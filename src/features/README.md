# MINDSPACE — Isolated Feature Modules Architecture

This directory holds feature-specific logic, components, state, and prompts for MINDSPACE.

## Isolation Rules

1. **Self-Contained Modules**: Each feature folder (e.g., `features/internet-detective`) must encapsulate its domain logic, specific UI sub-components, and feature-specific AI prompt definitions.
2. **Design System Reuse**: Features must import shared UI primitives (`Button`, `GlassCard`, `Input`, `Modal`, `Progress`, `ScoreDisplay`, `Badge`) from `@/components/shared`.
3. **Shared Services Abstraction**: Features must invoke platform services (`@/services/ai`, `@/services/auth`, `@/services/scoring`) rather than raw third-party network calls or ad-hoc state managers.
4. **No Cross-Feature Imports**: A feature module MUST NOT directly import private code or state from another feature module. Any shared contracts belong in `@/types` or `@/services`.

## Future Feature Directory Structure

```
src/features/
├── internet-detective/
├── rabbit-hole/
├── human-benchmark/
├── digital-twin/
├── thought-judgment/
├── thought-matching/
├── cyber-escape/
├── website-time-machine/
├── explain-like-five/
├── you-are-here/
├── one-goal/
└── what-if/
```

*Note: Individual experience features will be incrementally built in dedicated future phases.*
