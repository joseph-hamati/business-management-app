const request = require('supertest');
const { app } = require('../server');

describe('Auth API', () => {
  it('should not login with wrong credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@company.com', password: 'badpass' });
    expect(res.statusCode).toBe(401);
  });
});
