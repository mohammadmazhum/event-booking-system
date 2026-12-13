
const Event = require('../models/Event');

// Create a new event (Admin only)
const createEvent = async (req, res) => {
    try {
        const {
            eventCode,
            name,
            venue,
            category,
            date,
            ticketPrice,
            seatsAvailable
        } = req.body;

        if (
            !eventCode ||
            !name ||
            !venue ||
            !category ||
            !date ||
            ticketPrice === undefined ||
            seatsAvailable === undefined
        ) {
            return res.status(400).json({
                message: 'All event fields are required'
            });
        }

        if (
            !Number.isInteger(Number(seatsAvailable)) ||
            Number(seatsAvailable) < 0 ||
            !Number.isFinite(Number(ticketPrice)) ||
            Number(ticketPrice) < 0 ||
            !Number.isFinite(Date.parse(date))
        ) {
            return res.status(400).json({
                message: 'Invalid event details'
            });
        }

        const event = await Event.create({
            eventCode,
            name,
            venue,
            category,
            date,
            ticketPrice,
            seatsAvailable
        });

        return res.status(201).json({
            message: 'Event created successfully',
            event
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Event code already exists'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// Get all upcoming events
const getEvents = async (req, res) => {
    try {
        const events = await Event.find({
            date: { $gt: new Date() }
        }).sort({ date: 1 });

        return res.status(200).json({
            count: events.length,
            events
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Server error'
        });
    }
};


const searchEvents = async (req, res) => {
    try {
        const {
            name,
            venue,
            category,
            minPrice,
            maxPrice,
            date
        } = req.query;

        const filter = {
            date: { $gt: new Date() }
        };

        if (name) {
            filter.name = { $regex: name, $options: 'i' };
        }

        if (venue) {
            filter.venue = { $regex: venue, $options: 'i' };
        }

        if (category) {
            filter.category = category.toLowerCase();
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.ticketPrice = {};

            if (minPrice !== undefined) {
                filter.ticketPrice.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.ticketPrice.$lte = Number(maxPrice);
            }
        }

        if (date) {
            const start = new Date(date);
            const end = new Date(date);
            end.setDate(end.getDate() + 1);

            filter.date = {
                $gte: start,
                $lt: end
            };
        }

        const events = await Event.find(filter).sort({ date: 1 });

        return res.status(200).json({
            count: events.length,
            events
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Server error'
        });
    }
};


const updateEvent = async (req, res) => {
    try {
        const allowedFields = [
            'name',
            'venue',
            'category',
            'date',
            'ticketPrice',
            'seatsAvailable'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No valid fields provided'
            });
        }

        if (
            updates.seatsAvailable !== undefined &&
            (!Number.isInteger(Number(updates.seatsAvailable)) ||
                Number(updates.seatsAvailable) < 0)
        ) {
            return res.status(400).json({
                message: 'Seats must be a non-negative integer'
            });
        }

        if (
            updates.ticketPrice !== undefined &&
            (!Number.isFinite(Number(updates.ticketPrice)) ||
                Number(updates.ticketPrice) < 0)
        ) {
            return res.status(400).json({
                message: 'Invalid ticket price'
            });
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        return res.status(200).json({
            message: 'Event updated successfully',
            event
        });

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid event details'
            });
        }

        return res.status(500).json({
            message: 'Server error'
        });
    }
};


const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        return res.status(200).json({
            message: 'Event deleted successfully'
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid event ID'
            });
        }

        return res.status(500).json({
            message: 'Server error'
        });
    }
};


const addSeats = async (req, res) => {
    try {
        const { seats } = req.body;

        if (!Number.isInteger(seats) || seats <= 0) {
            return res.status(400).json({
                message: 'Seats must be a positive integer'
            });
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            {
                $inc: { seatsAvailable: seats }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        return res.status(200).json({
            message: 'Seats added successfully',
            event
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid event ID'
            });
        }

        return res.status(500).json({
            message: 'Server error'
        });
    }
};


module.exports = {
    createEvent,
    getEvents,
    searchEvents,
    updateEvent,
    deleteEvent,
    addSeats
};
