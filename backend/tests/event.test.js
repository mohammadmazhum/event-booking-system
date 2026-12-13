require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const os = require('os');

const app = require('../src/app');
const User = require('../src/models/User');
const Event = require('../src/models/Event');

let mongoServer;
let adminToken;
let userToken;

const eventData = {
    eventCode: 'EVT001',
    name: 'Tech Conference 2027',
    venue: 'Bengaluru',
    category: 'conference',
    date: '2027-08-15T10:00:00.000Z',
    ticketPrice: 500,
    seatsAvailable: 100
};

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: { os: os }
    });
}, 120000);

beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});

    const admin = await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
    });

    const user = await User.create({
        name: 'Test User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
    });

    const jwt = require('jsonwebtoken');

    adminToken = jwt.sign(
        { userId: admin._id, role: admin.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    userToken = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe('Event API', () => {
    test('admin can create an event', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(201);
        expect(response.body.event.name).toBe(eventData.name);
    });

    test('normal user cannot create an event', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${userToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(403);
    });

    test('reject duplicate event codes', async () => {
        await Event.create(eventData);

        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(409);
    });

    test('logged-in user can view upcoming events', async () => {
        await Event.create(eventData);

        const response = await request(app)
            .get('/api/events')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.events.length).toBe(1);
    });

    test('unauthenticated user cannot view events', async () => {
        const response = await request(app)
            .get('/api/events');

        expect(response.statusCode).toBe(401);
    });
});


test('search events by name', async () => {
    await Event.create(eventData);

    const response = await request(app)
        .get('/api/events/search?name=Tech')
        .set('Authorization', `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events.length).toBe(1);
    expect(response.body.events[0].name).toContain('Tech');
});

test('admin can update an event', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 700 });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.ticketPrice).toBe(700);
});

test('normal user cannot update an event', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ticketPrice: 700 });

    expect(response.statusCode).toBe(403);
});

test('admin can delete an event', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);

    const deletedEvent = await Event.findById(event._id);
    expect(deletedEvent).toBeNull();
});

test('normal user cannot delete an event', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`);

    expect(response.statusCode).toBe(403);
});


test('admin can add seats to an event', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .patch(`/api/events/${event._id}/seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(150);
});

test('normal user cannot add seats', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .patch(`/api/events/${event._id}/seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });

    expect(response.statusCode).toBe(403);
});

test('reject zero or negative seats', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .patch(`/api/events/${event._id}/seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });

    expect(response.statusCode).toBe(400);
});

test('reject decimal seat quantities', async () => {
    const event = await Event.create(eventData);

    const response = await request(app)
        .patch(`/api/events/${event._id}/seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 2.5 });

    expect(response.statusCode).toBe(400);
});
