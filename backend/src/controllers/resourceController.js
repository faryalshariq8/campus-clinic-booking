const mongoose = require('mongoose');
const Resource = require('../models/Resource');

/**
 * GET /api/v1/resources?page=&limit=&q=
 * Public clinic slot catalogue with search and pagination.
 */
async function listResources(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const q = (req.query.q || '').trim();

    const filter = {};
    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [
        { name: regex },
        { doctorName: regex },
        { department: regex },
        { description: regex },
      ];
    }

    const total = await Resource.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const skip = (page - 1) * limit;

    const data = await Resource.find(filter)
      .sort({ date: 1, startTime: 1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/resources/:id
 * Public single clinic slot detail. Returns 404 if not found.
 */
async function getResourceById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    return res.status(200).json({ data: resource });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/resources
 * Staff-only: create a new clinic slot.
 */
async function createResource(req, res, next) {
  try {
    const resource = await Resource.create(req.body);
    const io = req.app.get('io');
    if (io) {
      io.emit('slot:created', resource);
    }
    return res.status(201).json({ data: resource });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/v1/resources/:id
 * Staff-only: update a clinic slot.
 */
async function updateResource(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    const resource = await Resource.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!resource) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('slot:updated', resource);
    }
    return res.status(200).json({ data: resource });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/resources/:id
 * Staff-only: delete a clinic slot.
 */
async function deleteResource(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    const resource = await Resource.findByIdAndDelete(id);
    if (!resource) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('slot:deleted', { id });
    }
    return res.status(200).json({ message: 'Clinic slot deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
};
