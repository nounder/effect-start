import { h } from "effect-start"

// Baseline for the DeleteIssue route-function design sketch: validate the issue ID on
// the server, authorize the deletion and redirect to the list even without scripting.
export function IssueRow(issue: { id: number; title: string }) {
  return h.li
    .id(`issue-${issue.id}`)
    .children(
      h.h2(issue.title),
      h.form
        .attrs({ method: "post", action: `/issues/${issue.id}/delete` })
        .children(h.button.attrs({ type: "submit" }).children("Delete")),
    )
}

/*
 * Questions for a future enhancement (not current APIs):
 * - Could Route.fn("DeleteIssue", ...) generate a client call from the normal POST route
 *   with a typed result { issueId: number }? Does the path already supply the payload?
 * - How should a button bind the call: an explicit data-cell click handler, or a chain
 *   such as route.DeleteIssue.pipe(Cell.throttle(500)) with an inferred event?
 * - Should a Cell.local note be flat, scoped to the form, or marked by an underscore?
 *   Could the same mapping supply its server text and replace just that text on the client?
 * - On success, expose DeleteIssue.ok/data to the view or let a Cell.then handler set
 *   a localized message? How do we remove the row, update the count and restore focus?
 */
