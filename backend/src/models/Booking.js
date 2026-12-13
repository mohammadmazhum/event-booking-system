
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: true
        },

        tickets: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: 'Ticket count must be a whole number'
            }
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0
        },

        bookingDate: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ['confirmed', 'cancelled'],
            default: 'confirmed'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Booking', bookingSchema);
