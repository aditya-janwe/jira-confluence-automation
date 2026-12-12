# Project Tasks

## Phase 1: Setup
– [x] Create project repository
– [x] Configure .gitignore
– [x] Set up development environment

## Phase 2: Implementation
- [x] Create data fetching module
- [x] Build report template
- [x] Add formatting logic

## Progress Notes
_AI updates this section as work progresses_
- Created and verified the project `.venv` with Python 3.15.3 and pip; ignored `.venv/` in Git. No dependency manifest was present, so no additional packages were installed.
- Added a read-only Jira Cloud issue fetcher with environment-based configuration and pagination, plus a Markdown draft renderer and CLI under `weekly_report/`.
- The draft deliberately leaves completion, work-in-progress classification, risks, scope changes, and sprint metrics uncalculated until their Jira rules are confirmed. Daily scheduling/history and stakeholder publishing are not implemented.