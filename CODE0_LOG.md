# Code0 Usage Log

## Activity 1: Error handling review
- **Question I asked Code0:** Which error types could still return a 500 in errorHandler?
- **What Code0 said:** Unused imports, and `errors` is undefined for most errors.
- **What I checked myself:** The `zod/v4/core` import was replacing Node's `process`, which is a real bug. The claim about `errors: undefined` is wrong because JSON drops undefined fields.
- **What I changed:** Removed the two bad imports.
- **Result:** The error handler works correctly for 500 errors.

## Activity 2: Authentication review
- **Question I asked Code0:** Review the auth code for security problems. Should the JWT payload contain more than the id?
- **What Code0 said:** Hashing and expiry are fine, the payload should stay `id` only.
- **What I checked myself:** Tested a tampered token and a deleted user in Postman, both returned 401. Two of Code0's claims were wrong.
- **What I changed:** Password max 72 (bcrypt limit), `algorithms: ['HS256']`, a JWT_SECRET startup check.
- **Result:** The auth flow is safer.


## Activity 3: Database models and indexes
- **Question I asked Code0:** Are the indexes right for "tasks of one project, filtered by status, sorted by deadline"? Why do I store `owner` on Task as well as `project`?
- **What Code0 said:** Add a compound index { project, status, deadline } so the sort uses the index. For `owner`, it said the field is for a task assignee who may differ from the project owner.
- **What I checked myself:** The index advice is correct, because equality fields come first and the sort field last. But my old { project, status } index becomes redundant, so I replaced it instead of adding a second one. The `owner` answer is wrong for my app: TaskForge has no assignees, and `owner` is always the same user as the project owner.
- **What I changed:** Replaced the index with { project: 1, status: 1, deadline: 1 }.
- **Result:** I store `owner` on tasks so ownership is checked with one query, { _id, owner }, with no join, and the dashboard can $match on owner directly. The duplication is safe because a project never changes owner.

## Activity 4: Ownership Checks and Safe Delete
- **Question I asked Code0:** Why use { _id, owner } instead of findById? What happens if the server crashes during deletion?
- **What Code0 said:** Checking the owner prevents users from accessing or deleting other users' projects. It suggested MongoDB transactions for safe deletion.
- **What I checked myself:** I tested in Postman and confirmed that User B gets a 404 error when accessing User A's project. I also found bugs in Code0's transaction code. Transactions also require a replica set, which my test database doesn't support.
- **What I decided:** I kept a 3-step delete process: delete tasks first and the project last. If the server crashes, we can retry the deletion.
- **Result:** Project ownership is checked in every query, and the delete process's limitation is documented.

## Activity 5: Dashboard Aggregation
- **Question I asked Code0:** What do $match and $group do in the dashboard? Can we combine both aggregations using $facet?
- **What Code0 said:** It explained filtering tasks, counting them, and pagination using $facet.
- **What I checked myself:** Code0 checked the wrong code. My dashboard filters by owner and groups tasks by status and priority. It does not use pagination. I also found a bug in its $facet example when there are no matching records.
- **What I decided:** I kept two separate aggregations because they are simple and easy to understand. $facet is also an option to combine them.
- **Result:** I understand how dashboard aggregation works and when using $facet makes sense.

## Activity 6: Frontend Auth Flow and Token Storage
- **Question I asked Code0:** How do Axios interceptors and AuthContext handle expired tokens? Is localStorage safe?
- **What Code0 said:** When the API returns 401, AuthContext clears the token. It also suggested httpOnly cookies for better security.
- **What I checked myself:** I changed the token in localStorage and confirmed that the app redirects to /login. I also found some incorrect security explanations.
- **What I decided:** Kept localStorage and documented its security limitations and missing refresh token.
- **Result:** I understand the complete login flow and how ProtectedRoute redirects users when authentication becomes invalid.

## Activity 7: Projects Page Review
- **Question I asked Code0:** Is there any issue with useEffect, loading, or error handling after deleting a project?
- **What Code0 said:** The effect is fine. It suggested adding useCallback and try/catch in save().
- **What I checked myself:** I tested short and duplicate project names. Errors appeared inside the form, and the modal stayed open. Code0's suggestion could hide the error and leave the button stuck on "Saving...".
- **What I changed:** No changes in Projects.jsx. I only improved the duplicate-name error message.
- **Result:** I understand how the form handles errors and how the page handles loading, list, and delete errors.

## Activity 8: Search Race Condition and TaskForm Errors
- **Question I asked Code0:** Can an older search result overwrite a newer one? How can AbortController fix it? What happens when TaskForm save fails?
- **What Code0 said:** It suggested using AbortController to cancel old requests. It also confirmed that TaskForm shows errors and keeps the modal open.
- **What I checked myself:** I found bugs in Code0's code, including incorrect cleanup and error handling. I also tested TaskForm in the browser and confirmed its behaviour.
- **What I changed:** Added AbortController in ProjectDetails to cancel old requests and handle errors correctly.
- **Result:** Tested on Slow 3G and confirmed that the task list always shows results for the latest search.