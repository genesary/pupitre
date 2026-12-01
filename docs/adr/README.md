# Architecture decision records

One file per decision, numbered in order. An ADR is written and accepted **before** the code it
decides: a decision written after the code only justifies it.

| ADR | Decision | Status |
| --- | --- | --- |
| [0001](0001-skinless-token-first-ui-library.md) | A skinless, token-first UI library | Proposed |

## Process

1. Open a pull request with the ADR, status `Proposed`.
2. The maintainers review it; open questions are answered in the ADR itself.
3. Once agreed, the status becomes `Accepted` in the same pull request, which is merged.
4. When an ADR is accepted, the documentation it affects is reviewed: no document may describe an
   architecture the code no longer follows.
5. An accepted ADR is not rewritten. A later decision that changes it is a new ADR, and the old one
   becomes `Superseded by NNNN`.
