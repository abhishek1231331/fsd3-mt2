const mongoose = require('mongoose');
const Item = require('../models/Item');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatValidationErrors = (error) => {
  const errors = {};
  if (error && error.errors) {
    Object.keys(error.errors).forEach((field) => {
      errors[field] = error.errors[field].message;
    });
  }
  return errors;
};

const handleControllerError = (res, error, fallbackMessage) => {
  if (error.name === 'ValidationError') {
    const errors = formatValidationErrors(error);
    const firstMessage = Object.values(errors)[0] || 'Validation failed';
    return res.status(400).json({
      message: firstMessage,
      errors,
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid ${error.path || 'value'}: ${error.value}`,
    });
  }

  console.error(fallbackMessage, error);
  return res.status(500).json({
    message: fallbackMessage,
  });
};

// POST /api/items
const createItem = async (req, res) => {
  try {
    const {
      itemName,
      description,
      reportType,
      category,
      location,
      reportDate,
      studentName,
      rollNumber,
      contactEmail,
    } = req.body || {};

    // New reports are always created with status "Open"
    const item = await Item.create({
      itemName,
      description,
      reportType,
      category,
      location,
      reportDate,
      studentName,
      rollNumber,
      contactEmail,
      status: 'Open',
    });

    return res.status(201).json(item);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to create item report');
  }
};

// GET /api/items
const getItems = async (req, res) => {
  try {
    const { search, reportType, category } = req.query;
    const filter = {};

    if (search && search.trim()) {
      filter.itemName = {
        $regex: escapeRegex(search.trim()),
        $options: 'i',
      };
    }

    if (reportType && reportType.trim() && reportType !== 'All') {
      filter.reportType = reportType.trim();
    }

    if (category && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to fetch item reports');
  }
};

// GET /api/items/:id
const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid item ID format' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item report not found' });
    }

    return res.status(200).json(item);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to fetch item report');
  }
};

// PUT /api/items/:id
const updateItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid item ID format' });
    }

    const allowedFields = [
      'itemName',
      'description',
      'reportType',
      'category',
      'location',
      'reportDate',
      'studentName',
      'rollNumber',
      'contactEmail',
      'status',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update',
      });
    }

    const updatedItem = await Item.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedItem) {
      return res.status(404).json({ message: 'Item report not found' });
    }

    return res.status(200).json(updatedItem);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to update item report');
  }
};

// DELETE /api/items/:id
const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid item ID format' });
    }

    const deletedItem = await Item.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Item report not found' });
    }

    return res.status(200).json({
      message: 'Item report deleted successfully',
      deletedItem,
    });
  } catch (error) {
    return handleControllerError(res, error, 'Failed to delete item report');
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
};
