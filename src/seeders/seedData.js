const { User, Room, Booking, Payment } = require('../models');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Create admin user
    const adminExists = await User.findOne({ where: { email: process.env.ADMIN_EMAIL || 'admin@hotel.com' } });
    if (!adminExists) {
      const admin = await User.create({
        name: 'Hotel Administrator',
        email: process.env.ADMIN_EMAIL || 'admin@hotel.com',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        phone: '+1234567890',
        isAdmin: true
      });
      console.log('✅ Admin user created:', admin.email);
    }

    // Create sample rooms
    const sampleRooms = [
      {
        number: '101',
        type: 'single',
        price: 1500.00,
        capacity: 1,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar'],
        description: 'Comfortable single room perfect for solo travelers',
        floor: 1,
        size: 200,
        images: ['room101_1.jpg', 'room101_2.jpg']
      },
      {
        number: '102',
        type: 'single',
        price: 1500.00,
        capacity: 1,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar'],
        description: 'Cozy single room with city view',
        floor: 1,
        size: 200,
        images: ['room102_1.jpg', 'room102_2.jpg']
      },
      {
        number: '201',
        type: 'double',
        price: 2500.00,
        capacity: 2,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony'],
        description: 'Spacious double room with modern amenities',
        floor: 2,
        size: 300,
        images: ['room201_1.jpg', 'room201_2.jpg']
      },
      {
        number: '202',
        type: 'double',
        price: 2500.00,
        capacity: 2,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony'],
        description: 'Double room with garden view',
        floor: 2,
        size: 300,
        images: ['room202_1.jpg', 'room202_2.jpg']
      },
      {
        number: '301',
        type: 'suite',
        price: 4500.00,
        capacity: 4,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Sitting Area', 'Room Service'],
        description: 'Luxury suite with separate living area',
        floor: 3,
        size: 500,
        images: ['room301_1.jpg', 'room301_2.jpg', 'room301_3.jpg']
      },
      {
        number: '302',
        type: 'deluxe',
        price: 3500.00,
        capacity: 3,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Bathtub'],
        description: 'Deluxe room with premium amenities',
        floor: 3,
        size: 400,
        images: ['room302_1.jpg', 'room302_2.jpg']
      },
      {
        number: '401',
        type: 'presidential',
        price: 8500.00,
        capacity: 6,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Jacuzzi', 'Butler Service', 'Kitchen'],
        description: 'Presidential suite with all luxury amenities',
        floor: 4,
        size: 800,
        images: ['room401_1.jpg', 'room401_2.jpg', 'room401_3.jpg', 'room401_4.jpg']
      },
      {
        number: '501',
        type: 'suite',
        price: 4500.00,
        capacity: 4,
        amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Sea View', 'Room Service'],
        description: 'Top floor suite with panoramic sea view',
        floor: 5,
        size: 500,
        images: ['room501_1.jpg', 'room501_2.jpg']
      }
    ];

    for (const roomData of sampleRooms) {
      const existingRoom = await Room.findOne({ where: { number: roomData.number } });
      if (!existingRoom) {
        await Room.create(roomData);
        console.log(`✅ Room ${roomData.number} created`);
      }
    }

    // Create sample users
    const sampleUsers = [
      {
        name: 'John Smith',
        email: 'john.smith@example.com',
        password: 'password123',
        phone: '+1234567001',
        isAdmin: false
      },
      {
        name: 'Emma Johnson',
        email: 'emma.johnson@example.com',
        password: 'password123',
        phone: '+1234567002',
        isAdmin: false
      },
      {
        name: 'Michael Brown',
        email: 'michael.brown@example.com',
        password: 'password123',
        phone: '+1234567003',
        isAdmin: false
      },
      {
        name: 'Sarah Davis',
        email: 'sarah.davis@example.com',
        password: 'password123',
        phone: '+1234567004',
        isAdmin: false
      },
      {
        name: 'David Wilson',
        email: 'david.wilson@example.com',
        password: 'password123',
        phone: '+1234567005',
        isAdmin: false
      }
    ];

    const createdUsers = [];
    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ where: { email: userData.email } });
      if (!existingUser) {
        const user = await User.create(userData);
        createdUsers.push(user);
        console.log(`✅ User ${userData.name} created`);
      } else {
        createdUsers.push(existingUser);
      }
    }

    // Get all rooms for booking creation
    const allRooms = await Room.findAll();

    // Create sample bookings
    const sampleBookings = [
      {
        userEmail: 'john.smith@example.com',
        roomNumber: '101',
        checkIn: '2025-08-15',
        checkOut: '2025-08-18',
        guests: 1,
        status: 'confirmed',
        paymentStatus: 'paid',
        specialRequests: 'Late check-in please'
      },
      {
        userEmail: 'emma.johnson@example.com',
        roomNumber: '201',
        checkIn: '2025-08-20',
        checkOut: '2025-08-25',
        guests: 2,
        status: 'confirmed',
        paymentStatus: 'paid',
        specialRequests: 'Room with sea view if possible'
      },
      {
        userEmail: 'michael.brown@example.com',
        roomNumber: '301',
        checkIn: '2025-08-10',
        checkOut: '2025-08-12',
        guests: 3,
        status: 'checked-out',
        paymentStatus: 'paid',
        specialRequests: 'Extra towels and pillows'
      },
      {
        userEmail: 'sarah.davis@example.com',
        roomNumber: '401',
        checkIn: '2025-08-25',
        checkOut: '2025-08-30',
        guests: 4,
        status: 'pending',
        paymentStatus: 'pending',
        specialRequests: 'Anniversary celebration setup'
      },
      {
        userEmail: 'david.wilson@example.com',
        roomNumber: '202',
        checkIn: '2025-08-12',
        checkOut: '2025-08-14',
        guests: 2,
        status: 'checked-in',
        paymentStatus: 'paid',
        specialRequests: 'Early check-in requested'
      }
    ];

    const createdBookings = [];
    for (const bookingData of sampleBookings) {
      const user = await User.findOne({ where: { email: bookingData.userEmail } });
      const room = await Room.findOne({ where: { number: bookingData.roomNumber } });
      
      if (user && room) {
        const checkInDate = new Date(bookingData.checkIn);
        const checkOutDate = new Date(bookingData.checkOut);
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        const totalAmount = room.price * nights;
        
        const bookingReference = `HTL${Date.now().toString().slice(-6)}${Math.random().toString(36).substring(2, 4).toUpperCase()}`;
        
        const existingBooking = await Booking.findOne({ 
          where: { 
            userId: user.id, 
            roomId: room.id,
            checkIn: bookingData.checkIn 
          } 
        });
        
        if (!existingBooking) {
          const booking = await Booking.create({
            userId: user.id,
            roomId: room.id,
            checkIn: bookingData.checkIn,
            checkOut: bookingData.checkOut,
            guests: bookingData.guests,
            totalAmount: totalAmount,
            status: bookingData.status,
            paymentStatus: bookingData.paymentStatus,
            specialRequests: bookingData.specialRequests,
            bookingReference: bookingReference
          });
          createdBookings.push(booking);
          console.log(`✅ Booking ${bookingReference} created for ${user.name}`);
        }
      }
    }

    // Create sample payments for paid bookings
    const paidBookings = createdBookings.filter(booking => booking.paymentStatus === 'paid');
    
    for (const booking of paidBookings) {
      const existingPayment = await Payment.findOne({ where: { bookingId: booking.id } });
      
      if (!existingPayment) {
        const transactionId = `TXN${Date.now().toString().slice(-8)}`;
        const razorpayOrderId = `order_${Math.random().toString(36).substring(2, 15)}`;
        const razorpayPaymentId = `pay_${Math.random().toString(36).substring(2, 15)}`;
        
        await Payment.create({
          userId: booking.userId,
          bookingId: booking.id,
          amount: booking.totalAmount,
          currency: 'INR',
          paymentMethod: 'razorpay',
          status: 'completed',
          transactionId: transactionId,
          razorpayOrderId: razorpayOrderId,
          razorpayPaymentId: razorpayPaymentId,
          razorpaySignature: `signature_${Math.random().toString(36).substring(2, 20)}`,
          paymentGatewayResponse: {
            payment_id: razorpayPaymentId,
            order_id: razorpayOrderId,
            signature: `signature_${Math.random().toString(36).substring(2, 20)}`,
            status: 'captured'
          }
        });
        console.log(`✅ Payment ${transactionId} created for booking ${booking.bookingReference}`);
      }
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`- Admin user: ${process.env.ADMIN_EMAIL || 'admin@hotel.com'}`);
    console.log(`- Sample rooms: ${sampleRooms.length} rooms created`);
    console.log(`- Sample users: ${sampleUsers.length} users created`);
    console.log(`- Sample bookings: ${sampleBookings.length} bookings created`);
    console.log(`- Sample payments: ${paidBookings.length} payments created`);
    console.log('🏨 Hotel Management System is ready to use with sample data!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

module.exports = seedDatabase;
