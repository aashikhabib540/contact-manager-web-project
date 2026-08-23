const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { handleUpload } = require('../middleware/uploadMiddleware');
const {
  createContact,
  getContacts,
  getContactById,
  updateContact,
  deleteContact,
} = require('../controllers/contactController');

// All contact routes require active session authentication
router.use(requireAuth);

router
  .route('/')
  .get(getContacts)
  .post(handleUpload('avatar'), createContact);

router
  .route('/:id')
  .get(getContactById)
  .put(handleUpload('avatar'), updateContact)
  .delete(deleteContact);

module.exports = router;
