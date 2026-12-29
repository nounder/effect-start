/**
 * Internal design sketch, not a feature or an API proposal for this milestone.
 *
 * Use deleting an issue as a design exercise: keep a normal form POST working without client
 * scripting, and let the server validate the issue ID, authorize the deletion, and redirect back to
 * the list. An enhanced interaction could use the same endpoint, disable the button while the
 * request is in flight, and replace the issue row with server-rendered HTML on success.
 *
 * Open questions: Should enhanced requests update only the affected row or also shared layout state
 * (such as an issue count)? How should validation and permission errors appear in each flow? How
 * should focus be restored when a row is removed?
 *
 * The current implementation uses normal routes and HTML builders. There are no Command or
 * Subscription APIs in this milestone.
 */
