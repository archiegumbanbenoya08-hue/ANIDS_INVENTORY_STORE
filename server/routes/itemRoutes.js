const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { protect, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

const itemValidation = [
  body('item_name').notEmpty().withMessage('Item name is required').trim().escape(),
  body('min_stock_level').isInt({ min: 0 }).withMessage('Min stock level must be a positive integer')
];

router.get('/', protect, itemController.getItems);
router.get('/:id', protect, itemController.getItem);
router.post('/', protect, authorize('Admin', 'Manager'), itemValidation, itemController.createItem);
router.put('/:id', protect, authorize('Admin', 'Manager'), itemValidation, itemController.updateItem);
router.delete('/:id', protect, authorize('Admin'), itemController.deleteItem);

module.exports = router;
