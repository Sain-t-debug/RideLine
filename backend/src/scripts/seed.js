/**
 * Database Seeder Script
 * Creates default admin, drivers, test customer, vehicles, journeys, and initial tracking points.
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Journey = require('../models/Journey');
const Booking = require('../models/Booking');
const Location = require('../models/Location');
const AuditLog = require('../models/AuditLog');
const { generateBookingReference } = require('../utils/referenceGenerator');

const seedData = async () => {
  try {
    await connectDB();
    console.log('[Seeder] Connected to database. Purging existing records...');

    await Promise.all([
      User.deleteMany({}),
      Vehicle.deleteMany({}),
      Journey.deleteMany({}),
      Booking.deleteMany({}),
      Location.deleteMany({}),
      AuditLog.deleteMany({})
    ]);

    console.log('[Seeder] Creating admin, driver, and customer accounts...');

    // Password requirements: >= 8 chars, uppercase, lowercase, number, symbol
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@rideline.com',
      phone: '+2348011112222',
      password: 'Admin123!Secure',
      role: 'admin'
    });

    const driver1 = await User.create({
      name: 'Babatunde Driver',
      email: 'driver.john@rideline.com',
      phone: '+2348022223333',
      password: 'Driver123!Secure',
      role: 'driver'
    });

    const driver2 = await User.create({
      name: 'Folake Driver',
      email: 'driver.sarah@rideline.com',
      phone: '+2348033334444',
      password: 'Driver123!Secure',
      role: 'driver'
    });

    const customerUser = await User.create({
      name: 'Adewale Customer',
      email: 'customer@rideline.com',
      phone: '+2348044445555',
      password: 'Customer123!Secure',
      role: 'customer'
    });

    console.log('[Seeder] Creating fleet vehicles...');

    const bus1 = await Vehicle.create({
      type: 'bus',
      plateNumber: 'LAG-BUS-01',
      capacity: 45
    });

    const bus2 = await Vehicle.create({
      type: 'bus',
      plateNumber: 'OYO-BUS-02',
      capacity: 30
    });

    const truck1 = await Vehicle.create({
      type: 'truck',
      plateNumber: 'OGN-TRK-01',
      capacity: 15000
    });

    console.log('[Seeder] Creating journeys in Nigeria South West states...');

    // Journey 1: Scheduled Bus (Lagos Berger to Ibadan Iwo Road)
    const departure1 = new Date();
    departure1.setDate(departure1.getDate() + 1);
    departure1.setHours(8, 0, 0, 0);

    const journey1 = await Journey.create({
      origin: 'Lagos Berger Terminal',
      destination: 'Ibadan Iwo Road',
      stops: ['Sagamu Interchange', 'Ogere'],
      originCoords: { lat: 6.6342, lng: 3.3752 },
      destinationCoords: { lat: 7.4019, lng: 3.9470 },
      departureTime: departure1,
      price: 4500,
      vehicle: bus1._id,
      driver: driver1._id,
      status: 'scheduled'
    });

    // Journey 2: In-Transit Bus (Lagos Ikeja to Akure Central)
    const departure2 = new Date();
    departure2.setHours(departure2.getHours() - 1);

    const journey2 = await Journey.create({
      origin: 'Lagos Ikeja Hub',
      destination: 'Akure Central Terminal',
      stops: ['Sagamu', 'Ibadan Challenge', 'Ile-Ife', 'Ilesa'],
      originCoords: { lat: 6.5965, lng: 3.3421 },
      destinationCoords: { lat: 7.2571, lng: 5.2058 },
      departureTime: departure2,
      price: 9000,
      vehicle: bus2._id,
      driver: driver2._id,
      status: 'in_transit'
    });

    // Record an active location along the Lagos-Akure corridor (near Ife / Osun)
    await Location.create({
      journey: journey2._id,
      lat: 7.1524,
      lng: 4.4518,
      createdAt: new Date()
    });

    // Journey 3: Commercial Heavy Cargo Truck (Ibadan to Abeokuta)
    const departure3 = new Date();
    departure3.setDate(departure3.getDate() + 2);
    departure3.setHours(10, 0, 0, 0);

    const journey3 = await Journey.create({
      origin: 'Ibadan Challenge Terminal',
      destination: 'Abeokuta Kuto Park',
      stops: ['Omi Adio', 'Bakolari'],
      originCoords: { lat: 7.3512, lng: 3.8643 },
      destinationCoords: { lat: 7.1452, lng: 3.3498 },
      departureTime: departure3,
      price: 85000,
      vehicle: truck1._id,
      driver: null,
      status: 'scheduled'
    });

    console.log('[Seeder] Creating sample customer bookings...');

    // Booking 1: Confirmed booking on Journey 2 (allowing live tracking)
    await Booking.create({
      customer: customerUser._id,
      journey: journey2._id,
      seats: 2,
      paymentMethod: 'pay_on_boarding',
      paymentStatus: 'paid',
      status: 'confirmed',
      reference: generateBookingReference()
    });

    // Booking 2: Requested booking on Journey 1
    await Booking.create({
      customer: customerUser._id,
      journey: journey1._id,
      seats: 1,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      status: 'requested',
      reference: generateBookingReference()
    });

    console.log('--------------------------------------------------');
    console.log('✅ SEEDING COMPLETE');
    console.log('Accounts created:');
    console.log('  Admin:    admin@rideline.com        | Admin123!Secure');
    console.log('  Driver:   driver.john@rideline.com  | Driver123!Secure');
    console.log('  Driver:   driver.sarah@rideline.com | Driver123!Secure');
    console.log('  Customer: customer@rideline.com     | Customer123!Secure');
    console.log('--------------------------------------------------');

    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seeder] Error during seed:', err.message);
    process.exit(1);
  }
};

seedData();
