# Issues

Local issue tracker. One Markdown file per spec or ticket, named `NNN-<type>-<slug>.md`.

Each file starts with frontmatter:

```yaml
id: 001
type: spec | ticket
title: ...
labels: [ready-for-agent]   # triage labels
status: open | in-progress | done
parent: 001                 # tickets: the spec they implement
```
