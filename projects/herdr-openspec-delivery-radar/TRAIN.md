# herdr-openspec-delivery-radar release train

[Project](PROJECT.md)

Act as Supervisor for projects/herdr-openspec-delivery-radar per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

For a bounded train, explicitly request `/release-train-supervisor wave-train herdr-openspec-delivery-radar` or `$release-train-supervisor wave-train herdr-openspec-delivery-radar`. Plain Supervisor resume stays manual. This guidance grants no authority.

```dataview
LIST FROM "projects/herdr-openspec-delivery-radar/briefs/now"
```

```dataview
LIST FROM "projects/herdr-openspec-delivery-radar/briefs/contributed"
```

```dataview
LIST FROM "projects/herdr-openspec-delivery-radar/briefs/shipped"
```
