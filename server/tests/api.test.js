process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');

let mongod;
let adminToken;
let studentToken;
let otherToken;
let complaintId;

const validComplaint = {
  title: 'Wi-Fi not working in Block B',
  description: 'There has been no internet in Block B since morning.',
  category: 'Wi-Fi',
  priority: 'High',
};

const registerStudent = (name, email) =>
  request(app).post('/api/auth/register').send({ name, email, password: 'secret123' });

beforeAll(async () => {
  if (process.env.TEST_MONGO_URI) {
    // Optional fallback: a SEPARATE test database (e.g. .../campusfix_test). It is wiped before and after.
    await mongoose.connect(process.env.TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();
  } else {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  }
  await User.create({ name: 'Admin', email: 'admin@test.com', password: 'admin123', role: 'admin' });
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' });
  adminToken = res.body.token;
});

afterAll(async () => {
  if (mongod) {
    await mongoose.disconnect();
    await mongod.stop();
  } else {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

describe('Auth', () => {
  test('registers a student and returns a token', async () => {
    const res = await registerStudent('Student One', 'student1@test.com');
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.password).toBeUndefined();
    studentToken = res.body.token;
  });

  test('rejects a duplicate email', async () => {
    const res = await registerStudent('Student One', 'student1@test.com');
    expect(res.status).toBe(400);
  });

  test('rejects invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('cannot register as admin by sending role', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Sneaky', email: 'sneaky@test.com', password: 'secret123', role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('student');
  });

  test('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'student1@test.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'student1@test.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });
});

describe('Complaints', () => {
  test('requires authentication', async () => {
    const res = await request(app).get('/api/complaints');
    expect(res.status).toBe(401);
  });

  test('validates input when creating', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'abc', description: 'short', category: 'Nope' });
    expect(res.status).toBe(400);
  });

  test('student creates a complaint', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${studentToken}`)
      .send(validComplaint);
    expect(res.status).toBe(201);
    expect(res.body.complaint.status).toBe('Pending');
    complaintId = res.body.complaint._id;
  });

  test('student sees only their own complaints', async () => {
    const other = await registerStudent('Student Two', 'student2@test.com');
    otherToken = other.body.token;

    const mine = await request(app).get('/api/complaints').set('Authorization', `Bearer ${studentToken}`);
    const theirs = await request(app).get('/api/complaints').set('Authorization', `Bearer ${otherToken}`);
    expect(mine.body.complaints).toHaveLength(1);
    expect(theirs.body.complaints).toHaveLength(0);
  });

  test("another student cannot open someone else's complaint", async () => {
    const res = await request(app).get(`/api/complaints/${complaintId}`).set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(403);
  });

  test('returns 400 for an invalid id', async () => {
    const res = await request(app).get('/api/complaints/not-an-id').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(400);
  });

  test('student can edit a pending complaint', async () => {
    const res = await request(app)
      .put(`/api/complaints/${complaintId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ ...validComplaint, title: 'Wi-Fi down in Block B hostel' });
    expect(res.status).toBe(200);
    expect(res.body.complaint.title).toBe('Wi-Fi down in Block B hostel');
  });

  test('student cannot change status', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${complaintId}/status`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'Resolved' });
    expect(res.status).toBe(403);
  });

  test('admin updates status with a remark', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${complaintId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'In Progress', adminRemark: 'Technician assigned' });
    expect(res.status).toBe(200);
    expect(res.body.complaint.status).toBe('In Progress');
    expect(res.body.complaint.adminRemark).toBe('Technician assigned');
  });

  test('admin rejects an invalid status', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${complaintId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Done' });
    expect(res.status).toBe(400);
  });

  test('student cannot edit or delete once it is no longer pending', async () => {
    const edit = await request(app)
      .put(`/api/complaints/${complaintId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send(validComplaint);
    const del = await request(app).delete(`/api/complaints/${complaintId}`).set('Authorization', `Bearer ${studentToken}`);
    expect(edit.status).toBe(400);
    expect(del.status).toBe(400);
  });

  test('admin can view stats, students cannot', async () => {
    const admin = await request(app).get('/api/complaints/stats').set('Authorization', `Bearer ${adminToken}`);
    const student = await request(app).get('/api/complaints/stats').set('Authorization', `Bearer ${studentToken}`);
    expect(admin.status).toBe(200);
    expect(admin.body.total).toBe(1);
    expect(student.status).toBe(403);
  });

  test('admin can delete a complaint', async () => {
    const res = await request(app).delete(`/api/complaints/${complaintId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});

describe('General', () => {
  test('health check works', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.status).toBe('ok');
  });

  test('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
