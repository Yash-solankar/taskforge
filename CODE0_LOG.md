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