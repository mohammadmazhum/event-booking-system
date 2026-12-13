const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const os = require('os');

process.env.JWT_SECRET = 'test-secret-for-automated-tests';
const app = require('../src/app');
const User = require('../src/models/User');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: {
            os: os
        }
    });
}, 120000);

afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
        await User.deleteMany({});
    }
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe('POST /api/auth/register', () => {

    test('should register a new user successfully', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'mazhum',
                email: 'test@example.com',
                password: 'password123'
            })

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.user.email).toBe('test@example.com');
        expect(response.body.user.password).toBeUndefined();
    });

    test('should reject registration with missing fields', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                email: 'test@eaxmple.com'
            })

        expect(response.statusCode).toBe(400);
    });

    test('should reject invalid email addresses', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Mohammad',
                email: 'invalid-email',
                password: 'password123'
            });

        expect(response.statusCode).toBe(400);
    });

    test('should reject duplicate email addresses', async () => {
        const user = {
            name: 'Mohammad',
            email: 'test@example.com',
            password: 'password123'
        };

        await request(app)
            .post('/api/auth/register')
            .send(user);

        const response = await request(app)
            .post('/api/auth/register')
            .send(user);

        expect(response.statusCode).toBe(409);
    });

})


describe('POST /api/auth/login', () => {

    beforeEach(async () => {
        const bcrypt = require('bcryptjs');

        await User.create({
            name: 'Mohammad',
            email: 'test@example.com',
            password: await bcrypt.hash('password123', 10)
        });
    });

    test('should login successfully and return JWT', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'password123'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.email).toBe('test@example.com');
    });

    test('should reject incorrect password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'wrongpassword'
            });

        expect(response.statusCode).toBe(401);
    });

    test('should reject an unregistered email', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'unknown@example.com',
                password: 'password123'
            });

        expect(response.statusCode).toBe(401);
    });

});
