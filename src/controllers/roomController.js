const { Room } = require('../models');
const { asyncHandler } = require('../middleware/validation');
const { Op } = require('sequelize');

/**
 * Get all rooms with filtering and pagination
 * GET /api/rooms
 */
const getRooms = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    type,
    minPrice,
    maxPrice,
    isAvailable,
    capacity,
    sortBy = 'createdAt',
    sortOrder = 'ASC'
  } = req.query;

  // Build where clause for filtering
  const whereClause = {};

  if (type) {
    whereClause.type = type;
  }

  if (minPrice || maxPrice) {
    whereClause.price = {};
    if (minPrice) whereClause.price[Op.gte] = parseFloat(minPrice);
    if (maxPrice) whereClause.price[Op.lte] = parseFloat(maxPrice);
  }

  if (isAvailable !== undefined) {
    whereClause.isAvailable = isAvailable === 'true';
  }

  if (capacity) {
    whereClause.capacity = {
      [Op.gte]: parseInt(capacity)
    };
  }

  // Calculate pagination
  const offset = (parseInt(page) - 1) * parseInt(limit);

  // Fetch rooms with pagination
  const { count, rows: rooms } = await Room.findAndCountAll({
    where: whereClause,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    attributes: { exclude: [] }
  });

  const totalPages = Math.ceil(count / parseInt(limit));

  res.status(200).json({
    status: 'success',
    data: {
      rooms,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount: count,
        limit: parseInt(limit),
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }
  });
});

/**
 * Get single room by ID
 * GET /api/rooms/:id
 */
const getRoomById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const room = await Room.findByPk(id);
  if (!room) {
    return res.status(404).json({
      status: 'error',
      message: 'Room not found'
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      room
    }
  });
});

/**
 * Create a new room (Admin only)
 * POST /api/rooms
 */
const createRoom = asyncHandler(async (req, res) => {
  const {
    number,
    type,
    price,
    capacity,
    amenities,
    description,
    images,
    floor,
    size
  } = req.body;

  // Check if room number already exists
  const existingRoom = await Room.findOne({ where: { number } });
  if (existingRoom) {
    return res.status(400).json({
      status: 'error',
      message: 'Room number already exists'
    });
  }

  const room = await Room.create({
    number,
    type,
    price,
    capacity,
    amenities: amenities || [],
    description,
    images: images || [],
    floor,
    size,
    isAvailable: true
  });

  res.status(201).json({
    status: 'success',
    message: 'Room created successfully',
    data: {
      room
    }
  });
});

/**
 * Update room (Admin only)
 * PUT /api/rooms/:id
 */
const updateRoom = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const room = await Room.findByPk(id);
  if (!room) {
    return res.status(404).json({
      status: 'error',
      message: 'Room not found'
    });
  }

  // Check if room number is being changed and already exists
  if (updateData.number && updateData.number !== room.number) {
    const existingRoom = await Room.findOne({ 
      where: { 
        number: updateData.number,
        id: { [Op.ne]: id }
      } 
    });
    if (existingRoom) {
      return res.status(400).json({
        status: 'error',
        message: 'Room number already exists'
      });
    }
  }

  // Update room
  await room.update(updateData);

  res.status(200).json({
    status: 'success',
    message: 'Room updated successfully',
    data: {
      room
    }
  });
});

/**
 * Delete room (Admin only)
 * DELETE /api/rooms/:id
 */
const deleteRoom = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const room = await Room.findByPk(id);
  if (!room) {
    return res.status(404).json({
      status: 'error',
      message: 'Room not found'
    });
  }

  // Check if room has active bookings
  const { Booking } = require('../models');
  const activeBookings = await Booking.findOne({
    where: {
      roomId: id,
      status: {
        [Op.in]: ['confirmed', 'checked-in']
      }
    }
  });

  if (activeBookings) {
    return res.status(400).json({
      status: 'error',
      message: 'Cannot delete room with active bookings'
    });
  }

  await room.destroy();

  res.status(200).json({
    status: 'success',
    message: 'Room deleted successfully'
  });
});

/**
 * Get room types and their counts
 * GET /api/rooms/types
 */
const getRoomTypes = asyncHandler(async (req, res) => {
  const roomTypes = await Room.findAll({
    attributes: [
      'type',
      [Room.sequelize.fn('COUNT', Room.sequelize.col('type')), 'count'],
      [Room.sequelize.fn('MIN', Room.sequelize.col('price')), 'minPrice'],
      [Room.sequelize.fn('MAX', Room.sequelize.col('price')), 'maxPrice']
    ],
    group: ['type'],
    order: [['type', 'ASC']]
  });

  res.status(200).json({
    status: 'success',
    data: {
      roomTypes
    }
  });
});

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomTypes
};
