import { describe, it, expect, beforeAll, afterAll } from 'vitest';
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'test_secret_for_bymap_only';
process.env.JWT_EXPIRES_IN = '1d';

const app = require('../app');

const User = require('../models/User');
const City = require('../models/City');
const Post = require('../models/Post');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');

let adminToken;
let moderatorToken;

describe('ByMap Moderation API', () => {
    beforeAll(async () => {
        await mongoose.connect('mongodb://127.0.0.1:27017/bymap_prd01_test');

        await Promise.all([
            User.deleteMany({}),
            City.deleteMany({}),
            Post.deleteMany({}),
            Report.deleteMany({}),
            AuditLog.deleteMany({})
        ]);

        const password = await bcrypt.hash('Test1234!', 10);

        const admin = await User.create({
            name: 'Test Admin',
            email: 'admin@test.com',
            password,
            role: 'admin'
        });

        const moderator = await User.create({
            name: 'Test Moderator',
            email: 'moderator@test.com',
            password,
            role: 'moderator'
        });

        const city = await City.create({
            name: 'Test City',
            code: 'TEST'
        });

        const post = await Post.create({
            author: admin._id,
            city: city._id,
            zone: 'Test Zone',
            content: 'Test post for API tests'
        });

        await Report.create({
            post: post._id,
            reporter: moderator._id,
            reason: 'spam',
            description: 'Test report'
        });

        const adminLogin = await request(app)
            .post('/api/auth/login')
            .send({ email: 'admin@test.com', password: 'Test1234!' });

        const moderatorLogin = await request(app)
            .post('/api/auth/login')
            .send({ email: 'moderator@test.com', password: 'Test1234!' });

        adminToken = adminLogin.body.token;
        moderatorToken = moderatorLogin.body.token;
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    it('1. GET /api/health returns 200', async () => {
        const response = await request(app).get('/api/health');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });

    it('2. Admin can log in and receive a token', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: 'admin@test.com', password: 'Test1234!' });

        expect(response.status).toBe(200);
        expect(response.body.token).toBeDefined();
    });

    it('3. Reports endpoint rejects requests without a token', async () => {
        const response = await request(app).get('/api/reports');

        expect(response.status).toBe(401);
    });

    it('4. Admin can retrieve the reports list', async () => {
        const response = await request(app)
            .get('/api/reports')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.reports.length).toBeGreaterThan(0);
    });

    it('5. Moderator cannot access audit logs', async () => {
        const response = await request(app)
            .get('/api/audit-logs')
            .set('Authorization', `Bearer ${moderatorToken}`);

        expect(response.status).toBe(403);
    });

    it('6. Admin can access audit logs', async () => {
        const response = await request(app)
            .get('/api/audit-logs')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });
});

