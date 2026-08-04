# ADR 0002: Standardize Case Study Structure

## Status
Accepted

## Context
Without a shared structure, case studies drift toward either pure prose
(hard to skim, easy to hand-wave past the hard parts) or pure diagrams
(no explanation of *why* a decision was made). Interview prep and real
design docs both benefit from a consistent, scannable shape.

## Decision
Every case study under `docs/case-studies/` follows eight sections: Problem
Statement, Requirements (functional/non-functional), Capacity Estimate,
High-Level Architecture (Mermaid), Deep Dive, Trade-offs & Alternatives,
Failure Modes & Mitigations, and Interview Follow-Up Questions. See
`CONTRIBUTING.md` for the full template contract.

## Consequences
- Readers can jump to the section they need (a candidate reviewing before an
  interview cares most about Deep Dive + Follow-Up Questions; a staff
  engineer writing a real design doc cares most about Capacity Estimate +
  Trade-offs).
- The structure forces explicit capacity math and explicit trade-off
  articulation even when a contributor's first instinct is to skip
  straight to "here's the architecture."
- New case studies have a clear bar for "done" — all eight sections present
  and non-trivial — reducing subjective back-and-forth in review.
