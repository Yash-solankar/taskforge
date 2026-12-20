process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';
process.env.CLIENT_URL = 'http://localhost:5173';
require('dotenv').config({ quiet: true });

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const ActivityLog = require('../src/models/activityLog.model');

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST;
  // Safety: the cleanup below deletes every collection, so never run it on the real database
  if (!uri || uri === process.env.MONGO_URI) {
    throw new Error('Set MONGO_URI_TEST to a SEPARATE database (for example taskforge_test)');
  }
  await mongoose.connect(uri);
});
afterAll(async () => {
  await mongoose.disconnect();
});
afterEach(async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({});
});

const register = async (email = 'a@test.com') => {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Test User', email, password: 'password123' });
  return res.body.data.token;
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });
const makeProject = (t, name = 'Alpha Project') =>
  request(app).post('/api/v1/projects').set(auth(t)).send({ name });
const makeTask = (t, pid, body = {}) =>
  request(app)
    .post(`/api/v1/projects/${pid}/tasks`)
    .set(auth(t))
    .send({ title: 'Fix login bug', ...body });

describe('Auth', () => {
  it('registers a user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Yash', email: 'y@test.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
  });
  it('rejects duplicate email with 409', async () => {
    await register();
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Other', email: 'a@test.com', password: 'password123' });
    expect(res.status).toBe(409);
  });
  it('rejects invalid email with 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Yash', email: 'nope', password: 'password123' });
    expect(res.status).toBe(400);
  });
  it('rejects wrong password with 401', async () => {
    await register();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'a@test.com', password: 'wrongpass1' });
    expect(res.status).toBe(401);
  });
  it('blocks /me without token', async () => {
    expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
  });
});

describe('Projects', () => {
  it('lists only own projects', async () => {
    const t1 = await register('a@test.com');
    const t2 = await register('b@test.com');
    await makeProject(t1);
    const res = await request(app).get('/api/v1/projects').set(auth(t2));
    expect(res.body.data).toHaveLength(0);
  });
  it("returns 404 for another user's project", async () => {
    const t1 = await register('a@test.com');
    const t2 = await register('b@test.com');
    const p = await makeProject(t1);
    const res = await request(app).get(`/api/v1/projects/${p.body.data._id}`).set(auth(t2));
    expect(res.status).toBe(404);
  });
  it('returns 400 for a malformed id', async () => {
    const t = await register();
    const res = await request(app).get('/api/v1/projects/not-an-id').set(auth(t));
    expect(res.status).toBe(400);
  });
  it('deletes tasks when project is deleted', async () => {
    const t = await register();
    const p = await makeProject(t);
    await makeTask(t, p.body.data._id);
    await request(app).delete(`/api/v1/projects/${p.body.data._id}`).set(auth(t));
    expect(await mongoose.model('Task').countDocuments()).toBe(0);
  });
});

describe('Tasks', () => {
  it('rejects invalid priority with 400', async () => {
    const t = await register();
    const p = await makeProject(t);
    const res = await makeTask(t, p.body.data._id, { priority: 'urgent' });
    expect(res.status).toBe(400);
  });
    it('filters by status and searches by title', async () => {
    const t = await register();
    const pid = (await makeProject(t)).body.data._id;
    await makeTask(t, pid, { title: 'Write docs', status: 'completed' });
    await makeTask(t, pid, { title: 'Fix login bug' });

    const byStatus = await request(app)
      .get(`/api/v1/projects/${pid}/tasks?status=completed`)
      .set(auth(t));
    expect(byStatus.status).toBe(200);
    expect(byStatus.body.data).toHaveLength(1);

    const bySearch = await request(app)
      .get(`/api/v1/projects/${pid}/tasks?search=login`)
      .set(auth(t));
    expect(bySearch.status).toBe(200);
    expect(bySearch.body.data[0].title).toBe('Fix login bug');
  });
  it('sets completedAt and writes an activity log on status change', async () => {
    const t = await register();
    const pid = (await makeProject(t)).body.data._id;
    const task = (await makeTask(t, pid)).body.data;
    const res = await request(app)
      .patch(`/api/v1/tasks/${task._id}/status`)
      .set(auth(t))
      .send({ status: 'completed' });
    expect(res.body.data.completedAt).toBeTruthy();
    expect(await ActivityLog.countDocuments({ action: 'status_changed' })).toBe(1);
  });
});

describe('Dashboard', () => {
  it('returns counts matching the data', async () => {
    const t = await register();
    const pid = (await makeProject(t)).body.data._id;
    await makeTask(t, pid, { status: 'completed', priority: 'high' });
    await makeTask(t, pid, { status: 'todo' });
    const res = await request(app).get('/api/v1/dashboard/stats').set(auth(t));
    expect(res.body.data.totalTasks).toBe(2);
    expect(res.body.data.completed).toBe(1);
    expect(res.body.data.pending).toBe(1);
    expect(res.body.data.byPriority.high).toBe(1);
  });
});