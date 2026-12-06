// Estados del pedido. Perla crea 'Pending'; Luis hace Pending -> InProgress -> Completed.
const ORDER_STATUSES = Object.freeze({
  PENDING: 'Pending',
  IN_PROGRESS: 'InProgress',
  COMPLETED: 'Completed',
});

module.exports = { ORDER_STATUSES };
