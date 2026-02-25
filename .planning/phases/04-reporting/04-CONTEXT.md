# Phase 4: Output & Reporting - Context

**Gathered:** 2026-02-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Enable PDF export with screenshots and analysis history management. Sharing via Figma comments and webhooks deferred to later phases.

</domain>

<decisions>
## Implementation Decisions

### PDF Export
- **Format:** PDF only (JSON/Markdown deferred)
- **Content:** Findings with scores, locations, recommendations
- **Screenshots:** Per-finding screenshots placed near relevant finding
- **Styling:** Minimal — clean, fast to generate

### History Management
- **Entries:** Full metadata + thumbnails + tags/notes + re-run capability
- **Storage limit:** 20 entries max
- **Storage location:** Figma clientStorage
- **Filtering:** Filter by date and score range
- **Features:** Search by frame name, delete entries

### Claude's Discretion
- Exact PDF layout and typography
- Screenshot compression strategy
- History list UI implementation details

</decisions>

<specifics>
## Specific Ideas

- PDF should be quick to generate (minimal styling)
- Screenshots placed near relevant finding for context
- History should feel like a browseable list with thumbnails

</specifics>

<deferred>
## Deferred Ideas

- Markdown/JSON export — later phase
- Figma comments integration — later phase
- Webhooks — later phase
- Shareable links — later phase

</deferred>

---

*Phase: 04-reporting*
*Context gathered: 2026-02-25*
