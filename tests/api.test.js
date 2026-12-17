require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const pool = require('../src/config/database');

const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const student = { full_name: 'Test Student', email: `student${suffix}@example.com`, password: 'TestPassword123', role: 'student' };
let studentToken;
let reportId;

test.after(async () => {
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`student${suffix}@example.com`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`admin${suffix}@example.com`]);
  await pool.end();
});

test('health endpoint confirms database connectivity', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.database, 'connected');
});

test('student can register, duplicate registration is rejected', async () => {
  const first = await request(app).post('/api/auth/register').send(student);
  assert.equal(first.status, 201);
  const duplicate = await request(app).post('/api/auth/register').send(student);
  assert.equal(duplicate.status, 409);
});

test('student login works and incorrect password fails', async () => {
  const valid = await request(app).post('/api/auth/login').send({ email: student.email, password: student.password });
  assert.equal(valid.status, 200);
  assert.ok(valid.body.data.token);
  studentToken = valid.body.data.token;
  const invalid = await request(app).post('/api/auth/login').send({ email: student.email, password: 'wrong-password' });
  assert.equal(invalid.status, 401);
});

test('profile requires authentication', async () => {
  const missing = await request(app).get('/api/auth/profile');
  assert.equal(missing.status, 401);
  const valid = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${studentToken}`);
  assert.equal(valid.status, 200);
});

test('invalid role cannot be registered publicly', async () => {
  const res = await request(app).post('/api/auth/register').send({
    full_name: 'Fake Admin', email: `fake${suffix}@example.com`, password: 'TestPassword123', role: 'admin'
  });
  assert.equal(res.status, 403);
});

test('student can create and retrieve own report', async () => {
  const [categories] = await pool.query('SELECT id FROM categories LIMIT 1');
  assert.ok(categories[0]);
  const created = await request(app).post('/api/reports')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      category_id: categories[0].id,
      title: 'Broken test projector',
      description: 'The projector does not display any image during testing.',
      location: 'Test Laboratory',
      priority: 'high'
    });
  assert.equal(created.status, 201);
  reportId = created.body.data.report.id;
  const own = await request(app).get(`/api/reports/${reportId}`)
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(own.status, 200);
});

test('student cannot access admin-only users endpoint', async () => {
  const res = await request(app).get('/api/users')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(res.status, 403);
});

test('invalid report id is rejected', async () => {
  const res = await request(app).get('/api/reports/not-a-number')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(res.status, 400);
});

test('student can update and delete pending report', async () => {
  const updated = await request(app).put(`/api/reports/${reportId}`)
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ title: 'Updated test projector issue', location: 'Testing Room 2' });
  assert.equal(updated.status, 200);
  const removed = await request(app).delete(`/api/reports/${reportId}`)
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(removed.status, 200);
});
