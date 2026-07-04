const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrder
} = require('../controllers/orderController');

router.route('/')
  .post(createOrder)
  .get(getUserOrders);

router.route('/:id')
  .get(getOrder);

module.exports = router;