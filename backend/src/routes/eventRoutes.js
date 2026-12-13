
const express = require('express');
const router = express.Router();

const {
    createEvent,
    getEvents,
    searchEvents,
    updateEvent,
    deleteEvent,
    addSeats
} = require('../controllers/eventController');

const {
    protect,
    adminOnly
} = require('../middleware/authMiddleware');

const { bookTickets } = require('../controllers/bookingController');

// All event routes require authentication
router.use(protect);

// Admin creates an event
router.post('/', adminOnly, createEvent);

// Logged-in users view upcoming events
router.get('/', getEvents);

// Users can search for events
router.get('/search', searchEvents);

// Admin can update an event
router.put('/:id', adminOnly, updateEvent);

// Admin can delete an event
router.delete('/:id', adminOnly, deleteEvent);

// Users can book tickets for events
router.post('/:id/book', bookTickets);


router.patch('/:id/seats', adminOnly, addSeats);

module.exports = router;
