
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../src/models/User');
const Event = require('../src/models/Event');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Create or promote the admin account
    let admin = await User.findOne({
      email: process.env.ADMIN_EMAIL.toLowerCase(),
    });

    if (!admin) {
      const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD,
        10
      );

      admin = await User.create({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: hashedPassword,
        role: 'admin',
      });

      console.log('Admin account created');
    } else if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
      console.log('Existing account promoted to admin');
    } else {
      console.log('Admin account already exists');
    }

    // Create sample events if they don't already exist
    const sampleEvents = [
      {
        eventCode: 'EVT001',
        name: 'Tech Innovation Conference',
        venue: 'Bangalore International Exhibition Centre',
        category: 'conference',
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        ticketPrice: 500,
        seatsAvailable: 100,
      },
      {
        eventCode: 'EVT002',
        name: 'Live Music Concert',
        venue: 'Mangalore Town Hall',
        category: 'concert',
        date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        ticketPrice: 750,
        seatsAvailable: 150,
      },
      {
        eventCode: 'EVT003',
        name: 'Intercollege Football Tournament',
        venue: 'Srinivas Stadium',
        category: 'sports',
        date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        ticketPrice: 200,
        seatsAvailable: 200,
      },
    ];

    for (const eventData of sampleEvents) {
      const existingEvent = await Event.findOne({
        eventCode: eventData.eventCode,
      });

      if (!existingEvent) {
        await Event.create(eventData);
        console.log(`Created event: ${eventData.name}`);
      } else {
        console.log(`Event already exists: ${eventData.name}`);
      }
    }

    console.log('\nDatabase seeding completed!');
  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
