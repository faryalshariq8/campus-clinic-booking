const express = require('express');
const {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
} = require('../controllers/resourceController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', listResources);
router.get('/:id', getResourceById);
router.post('/', authenticate, authorize('staff'), createResource);
router.put('/:id', authenticate, authorize('staff'), updateResource);
router.delete('/:id', authenticate, authorize('staff'), deleteResource);

module.exports = router;
