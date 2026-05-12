const Transaction = require('../models/transactionModel');
const Item = require('../models/itemModel');
const { validationResult } = require('express-validator');

exports.stockIn = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { item_id, quantity } = req.body;
  const processed_by = req.user.id;

  try {
    await Transaction.create({ item_id, transaction_type: 'IN', quantity, processed_by });
    res.json({ message: 'Stock added successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.stockOut = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { item_id, quantity } = req.body;
  const processed_by = req.user.id;

  try {
    const item = await Item.findById(item_id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    
    if (item.quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    await Transaction.create({ item_id, transaction_type: 'OUT', quantity, processed_by });
    res.json({ message: 'Stock removed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.findAll();
    res.json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDashboardSummary = async (req, res) => {
  try {
    const summary = await Transaction.getSummary();
    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
