# ADF in TripPocket

ADF stands for Augmented Delivery Framework: a way of working in which AI agents help from idea to tested code, and the developer decides at every step. TripPocket uses a small version of ADF Core 1.3 with three agents.

| Agent | What it does | Writes | Based on the ADF Core agents |
| --- | --- | --- | --- |
| `features` | Describes a feature as stories with acceptance criteria | `feature.md` | context, analysis, architecture, story-writer |
| `develop` | Builds the approved stories, with tests | Code and `development-summary.md` | development, documenter |
| `test` | Checks every acceptance criterion | Tests and `test-results.md` | code-reviewer, testing |

The agents are in `.github/agents`. Everything they write about a feature is in one folder:

```text
.adf/
├── project-context.md          What every agent must know about TripPocket
└── work-items/
    └── {work-item-id}/
        ├── feature.md
        ├── development-summary.md
        └── test-results.md
```

## How to use it

1. Open the project in VS Code with GitHub Copilot and open the chat.
2. Choose an agent in the list of agents, and name the feature:
   1. `features`: "Describe the feature hotels. The design shows a list and a form."
   2. Read `feature.md`, answer the open questions and approve the stories.
   3. `develop`: "Build hotels Story_001."
   4. `test`: "Test hotels."
3. Check the result yourself, then commit the code together with the files in `.adf`.

The status of a story goes from `ToDo` to `Doing`, `ReadyForTest` and `Done`.

## Differences from ADF Core

- Three agents instead of eight, because one developer builds this app.
- No Jira or Confluence. The input comes from `docs/idea.md`, the design and the developer.
- The agents never commit and never run SQL on the database.
