const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const { parseListQuery, paginatedResponse } = require('../utils/paginate');
const { ORDER_STATUSES } = require('../utils/orderStatus');
const { getMyCommerce, assignDelivery, completeOrder } = require('../services/orderOps.service');

const baseView = (o) => ({
  id: o.id,
  status: o.status,
  commerce: o.commerce && o.commerce.name ? { id: o.commerce.id, name: o.commerce.name, logo: o.commerce.logo } : { id: String(o.commerce) },
  items: o.items.map((l) => ({ productId: String(l.product), name: l.name, image: l.image, price: l.price, quantity: l.quantity, lineTotal: l.lineTotal })),
  productsCount: o.items.reduce((n, l) => n + l.quantity, 0),
  subtotal: o.subtotal,
  itbis: o.itbis,
  itbisAmount: o.itbisAmount,
  total: o.total,
  createdAt: o.createdAt,
});

const addressView = (a) => a && { label: a.label, street: a.street, sector: a.sector, city: a.city, reference: a.reference };

const commerceView = (o) => ({
  ...baseView(o),
  address: addressView(o.addressSnapshot),
  deliveryId: o.delivery ? String(o.delivery) : null,
  canAssignDelivery: o.status === ORDER_STATUSES.PENDING,
});

// El delivery solo ve la direccion mientras el pedido esta InProgress
const deliveryView = (o) => {
  const v = baseView(o);
  if (o.status === ORDER_STATUSES.IN_PROGRESS) v.address = addressView(o.addressSnapshot);
  return v;
};

const commerceOrders = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const q = parseListQuery(req.query, { allowedSort: ['createdAt', 'total'] });
  const filter = { commerce: commerce._id };
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort(q.sort).skip(q.skip).limit(q.limit).populate('commerce', 'name logo'),
    Order.countDocuments(filter),
  ]);
  res.json(paginatedResponse(orders.map(commerceView), total, q));
};

const commerceOrderDetail = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const order = await Order.findOne({ _id: req.params.id, commerce: commerce._id }).populate('commerce', 'name logo');
  if (!order) throw new AppError(404, 'Order not found');
  res.json(commerceView(order));
};

const assign = async (req, res) => {
  const order = await assignDelivery({ orderId: req.params.id, userId: req.user.id });
  await order.populate('commerce', 'name logo');
  res.json(commerceView(order));
};

const deliveryOrders = async (req, res) => {
  const q = parseListQuery(req.query, { allowedSort: ['createdAt', 'total'] });
  const filter = { delivery: req.user.id };
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort(q.sort).skip(q.skip).limit(q.limit).populate('commerce', 'name logo'),
    Order.countDocuments(filter),
  ]);
  res.json(paginatedResponse(orders.map(deliveryView), total, q));
};

const deliveryOrderDetail = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, delivery: req.user.id }).populate('commerce', 'name logo');
  if (!order) throw new AppError(404, 'Order not found');
  res.json(deliveryView(order));
};

const complete = async (req, res) => {
  const order = await completeOrder({ orderId: req.params.id, userId: req.user.id });
  await order.populate('commerce', 'name logo');
  res.json(deliveryView(order));
};

module.exports = { commerceOrders, commerceOrderDetail, assign, deliveryOrders, deliveryOrderDetail, complete };
