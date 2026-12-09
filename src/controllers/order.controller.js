const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const { parseListQuery, paginatedResponse } = require('../utils/paginate');
const { createOrder } = require('../services/order.service');

const view = (o) => ({
  id: o.id,
  status: o.status,
  commerce: o.commerce && o.commerce.name ? { id: o.commerce.id, name: o.commerce.name, logo: o.commerce.logo } : { id: String(o.commerce) },
  address: o.addressSnapshot && {
    label: o.addressSnapshot.label,
    street: o.addressSnapshot.street,
    sector: o.addressSnapshot.sector,
    city: o.addressSnapshot.city,
    reference: o.addressSnapshot.reference,
  },
  items: o.items.map((l) => ({ productId: String(l.product), name: l.name, image: l.image, price: l.price, quantity: l.quantity, lineTotal: l.lineTotal })),
  productsCount: o.items.reduce((n, l) => n + l.quantity, 0),
  subtotal: o.subtotal,
  itbis: o.itbis,
  itbisPercentage: o.itbis,
  itbisAmount: o.itbisAmount,
  total: o.total,
  createdAt: o.createdAt,
});

// POST /api/orders
const create = async (req, res) => {
  const order = await createOrder({
    clientId: req.user.id,
    addressId: req.body.addressId,
    items: req.body.items,
  });
  res.status(201).json(view(order));
};

// GET /api/orders/my-orders
const myOrders = async (req, res) => {
  const q = parseListQuery(req.query, { allowedSort: ['createdAt', 'total'] }); // por defecto, el mas reciente primero
  const filter = { client: req.user.id };
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort(q.sort).skip(q.skip).limit(q.limit).populate('commerce', 'name logo'),
    Order.countDocuments(filter),
  ]);
  res.json(paginatedResponse(orders.map(view), total, q));
};

// GET /api/orders/my-orders/:id
const myOrderDetail = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, client: req.user.id }).populate('commerce', 'name logo');
  if (!order) throw new AppError(404, 'Order not found');
  res.json(view(order));
};

module.exports = { create, myOrders, myOrderDetail };
