const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { protect, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

const stockValidation = [
  body('item_id').isInt().withMessage('Valid Item ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

router.post('/in', protect, stockValidation, stockController.stockIn);
router.post('/out', protect, stockValidation, stockController.stockOut);
router.get('/history', protect, stockController.getTransactionHistory);
router.get('/summary', protect, stockController.getDashboardSummary);

module.exports = router;
