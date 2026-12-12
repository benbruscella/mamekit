---
name: dont-spray-issues
description: "Never open several GitHub issues at once; one issue for a batch of findings, or ask first"
metadata:
  node_type: memory
  type: feedback
  originSessionId: b0622f31-9371-45fb-995e-5b2086e2e928
  modified: 2026-12-11T23:46:57.947Z
---

On 2026-12-12 Claude opened six issues (#344–#349) in one go for small tool bugs and findings, after the user said "open the issues". The user reacted: "wtf opening multiple issues btw".

**Why:** a burst of small issues clutters the tracker. Several were one-line tool fixes that belonged in the current work, not in their own issues.

**How to apply:** fix small tool gaps in the PR that finds them. Put the remaining findings in one issue with a section each, or in the open issue they belong to. Before opening more than one issue, ask. This refines [[outstanding-issue]] ("a new finding gets its own issue") and goes with [[confirm-scope-on-open-questions]].
