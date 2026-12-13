
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const os = require('os');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Booking = require('../src/models/Booking');

let mongoServer;
let userToken;
let anotherUserToken;
let userId;
let eventId;

const eventData = {
    eventCode: 'BOOK001',
    name: 'Technology Summit',
    venue: 'Bengaluru',
    category: 'conference',
    date: '2027-08-15T10:00:00.000Z',
    ticketPrice: 500,
    seatsAvailable: 10
};

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: { os }
    });
}, 120000);

beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    const user = await User.create({
        name: 'Test User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
    });

    const anotherUser = await User.create({
        name: 'Another User',
        email: 'another@example.com',
        password: 'password123',
        role: 'user'
    });

    userId = user._id;

    userToken = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    anotherUserToken = jwt.sign(
        { userId: anotherUser._id, role: anotherUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    const event = await Event.create(eventData);
    eventId = event._id;
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe('Booking API', () => {
    test('user can book tickets successfully', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(201);
        expect(response.body.booking.tickets).toBe(2);
        expect(response.body.booking.totalPrice).toBe(1000);

        const event = await Event.findById(eventId);
        expect(event.seatsAvailable).toBe(8);
    });

    test('reject booking when ticket count is zero', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 0 });

        expect(response.statusCode).toBe(400);
    });

    test('reject booking when insufficient seats are available', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 11 });

        expect(response.statusCode).toBe(400);
    });

    test('user can view their bookings', async () => {
        await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 2 });

        const response = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.bookings.length).toBe(1);
    });

    test('user can cancel their booking and restore seats', async () => {
        const bookingResponse = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 2 });

        const bookingId = bookingResponse.body.booking._id;

        const response = await request(app)
            .delete(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.booking.status).toBe('cancelled');

        const event = await Event.findById(eventId);
        expect(event.seatsAvailable).toBe(10);
    });

    test('user cannot cancel another users booking', async () => {
        const bookingResponse = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 2 });

        const bookingId = bookingResponse.body.booking._id;

        const response = await request(app)
            .delete(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${anotherUserToken}`);

        expect(response.statusCode).toBe(403);
    });

    test('user cannot cancel an already cancelled booking', async () => {
        const bookingResponse = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 2 });

        const bookingId = bookingResponse.body.booking._id;

        await request(app)
            .delete(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${userToken}`);

        const response = await request(app)
            .delete(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(response.statusCode).toBe(400);
    });
});
