
const express = require('express');
const router = express.Router();

const {
    getMyBookings,
    cancelBooking
} = require('../controllers/bookingController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/me', getMyBookings);

router.delete('/:id/cancel', cancelBooking);

module.exports = router;
