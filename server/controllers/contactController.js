const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Contact = require('../models/Contact');

// Helper to remove an uploaded file if it exists locally
const removeLocalFile = (fileRelativePath) => {
  if (!fileRelativePath || !fileRelativePath.startsWith('/uploads/')) return;
  const fullPath = path.join(__dirname, '..', fileRelativePath);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.error('Error deleting local file:', err);
    }
  }
};

/**
 * @desc    Create a new contact associated with logged-in user
 * @route   POST /api/contacts
 * @access  Private
 */
const createContact = async (req, res) => {
  try {
    const { name, phone, email, address, notes, category } = req.body;

    // Validate required fields
    if (!name || !name.trim()) {
      if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Contact name is required',
      });
    }

    if (!phone || !phone.trim()) {
      if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Contact phone number is required',
      });
    }

    // Avatar path if uploaded
    let avatarPath = '';
    if (req.file) {
      avatarPath = `/uploads/${req.file.filename}`;
    } else if (req.body.avatar && typeof req.body.avatar === 'string') {
      avatarPath = req.body.avatar.trim();
    }

    const newContact = await Contact.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim().toLowerCase() : '',
      address: address ? address.trim() : '',
      notes: notes ? notes.trim() : '',
      category: category ? category.trim() : 'Other',
      avatar: avatarPath,
      user: req.session.userId,
    });

    return res.status(201).json({
      success: true,
      message: 'Contact created successfully',
      contact: newContact,
    });
  } catch (error) {
    if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
    console.error('Create Contact Error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((e) => e.message).join(', '),
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error while creating contact',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all contacts for the logged-in user only
 * @route   GET /api/contacts
 * @access  Private
 */
const getContacts = async (req, res) => {
  try {
    const { category, search, sort } = req.query;

    const query = { user: req.session.userId };

    // Optional category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Optional search across name, phone, email, notes
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { notes: searchRegex },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'name-asc') {
      sortOption = { name: 1 };
    } else if (sort === 'name-desc') {
      sortOption = { name: -1 };
    } else if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    }

    const contacts = await Contact.find(query).sort(sortOption);

    return res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    console.error('Get Contacts Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching contacts',
      error: error.message,
    });
  }
};

/**
 * @desc    Get a single contact by ID (only if owned by logged-in user)
 * @route   GET /api/contacts/:id
 * @access  Private
 */
const getContactById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid contact ID format',
      });
    }

    const contact = await Contact.findOne({
      _id: id,
      user: req.session.userId,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found or you do not have permission to view it',
      });
    }

    return res.status(200).json({
      success: true,
      contact,
    });
  } catch (error) {
    console.error('Get Contact By ID Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching contact',
      error: error.message,
    });
  }
};

/**
 * @desc    Update a contact (only if owned by logged-in user)
 * @route   PUT /api/contacts/:id
 * @access  Private
 */
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid contact ID format',
      });
    }

    const contact = await Contact.findOne({
      _id: id,
      user: req.session.userId,
    });

    if (!contact) {
      if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({
        success: false,
        message: 'Contact not found or you do not have permission to update it',
      });
    }

    const { name, phone, email, address, notes, category } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
        return res.status(400).json({
          success: false,
          message: 'Contact name cannot be empty',
        });
      }
      contact.name = name.trim();
    }

    if (phone !== undefined) {
      if (!phone.trim()) {
        if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
        return res.status(400).json({
          success: false,
          message: 'Contact phone cannot be empty',
        });
      }
      contact.phone = phone.trim();
    }

    if (email !== undefined) contact.email = email.trim().toLowerCase();
    if (address !== undefined) contact.address = address.trim();
    if (notes !== undefined) contact.notes = notes.trim();
    if (category !== undefined) contact.category = category.trim();

    // If new avatar uploaded
    if (req.file) {
      const oldAvatar = contact.avatar;
      contact.avatar = `/uploads/${req.file.filename}`;
      removeLocalFile(oldAvatar);
    } else if (req.body.avatar !== undefined) {
      contact.avatar = req.body.avatar.trim();
    }

    const updatedContact = await contact.save();

    return res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      contact: updatedContact,
    });
  } catch (error) {
    if (req.file) removeLocalFile(`/uploads/${req.file.filename}`);
    console.error('Update Contact Error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((e) => e.message).join(', '),
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error while updating contact',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete a contact (only if owned by logged-in user)
 * @route   DELETE /api/contacts/:id
 * @access  Private
 */
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid contact ID format',
      });
    }

    const contact = await Contact.findOneAndDelete({
      _id: id,
      user: req.session.userId,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found or you do not have permission to delete it',
      });
    }

    // Clean up local avatar file if exists
    if (contact.avatar) {
      removeLocalFile(contact.avatar);
    }

    return res.status(200).json({
      success: true,
      message: 'Contact deleted successfully',
      contactId: id,
    });
  } catch (error) {
    console.error('Delete Contact Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting contact',
      error: error.message,
    });
  }
};

module.exports = {
  createContact,
  getContacts,
  getContactById,
  updateContact,
  deleteContact,
};
