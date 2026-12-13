
const Booking = require('../models/Booking');
const Event = require('../models/Event');

// Book tickets
const bookTickets = async (req, res) => {
    try {
        const { tickets } = req.body;

        if (!Number.isInteger(tickets) || tickets < 1) {
            return res.status(400).json({
                message: 'Ticket count must be an integer greater than zero'
            });
        }

        // Check whether event exists
        const existingEvent = await Event.findById(req.params.id);

        if (!existingEvent) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        if (existingEvent.date <= new Date()) {
            return res.status(400).json({
                message: 'Cannot book tickets for past events'
            });
        }

        // Atomically decrease seats only if enough seats are available
        const event = await Event.findOneAndUpdate(
            {
                _id: req.params.id,
                date: { $gt: new Date() },
                seatsAvailable: { $gte: tickets }
            },
            {
                $inc: { seatsAvailable: -tickets }
            },
            {
                returnDocument: 'after'
            }
        );

        if (!event) {
            return res.status(400).json({
                message: 'Insufficient seats available or event has started'
            });
        }

        try {
            const booking = await Booking.create({
                user: req.user._id,
                event: event._id,
                tickets,
                totalPrice: tickets * event.ticketPrice
            });

            return res.status(201).json({
                message: 'Tickets booked successfully',
                booking
            });
        } catch (error) {
            // Restore seats if booking creation fails
            await Event.updateOne(
                { _id: event._id },
                { $inc: { seatsAvailable: tickets } }
            );

            throw error;
        }

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Unable to complete booking'
        });
    }
};

// Get logged-in user's bookings
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            user: req.user._id
        })
            .populate('event')
            .sort({ bookingDate: -1 });

        return res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Unable to fetch bookings'
        });
    }
};

// Cancel a booking
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('event');

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        if (booking.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: 'You cannot cancel another users booking'
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                message: 'Booking is already cancelled'
            });
        }

        if (!booking.event || booking.event.date <= new Date()) {
            return res.status(400).json({
                message: 'Cannot cancel after the event has started'
            });
        }

        // Atomic status update prevents duplicate cancellations
        const cancelledBooking = await Booking.findOneAndUpdate(
            {
                _id: booking._id,
                user: req.user._id,
                status: 'confirmed'
            },
            {
                $set: { status: 'cancelled' }
            },
            {
                returnDocument: 'after'
            }
        );

        if (!cancelledBooking) {
            return res.status(400).json({
                message: 'Booking is already cancelled'
            });
        }

        // Restore seats
        await Event.updateOne(
            { _id: booking.event._id },
            { $inc: { seatsAvailable: booking.tickets } }
        );

        return res.status(200).json({
            message: 'Booking cancelled successfully',
            booking: cancelledBooking
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Unable to cancel booking'
        });
    }
};

module.exports = {
    bookTickets,
    getMyBookings,
    cancelBooking
};
