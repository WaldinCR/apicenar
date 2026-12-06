const { Schema, model } = require('mongoose');
const { ORDER_STATUSES } = require('../utils/orderStatus');

// CONTRATO DEL PEDIDO (Perla crea; Luis asigna y completa; Yailyn cuenta pedidos en los listados)
//   client   -> _id del User cliente
//   delivery -> _id del User delivery (null hasta que Luis asigne)
//   commerce -> _id del documento Commerce (NO el del User)
//   status   -> Pending | InProgress | Completed
// Debe ser IDENTICO al de la web. Cada linea guarda el precio del momento de la compra.
const lineSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    client: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    commerce: { type: Schema.Types.ObjectId, ref: 'Commerce', required: true, index: true },
    delivery: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    address: { type: Schema.Types.ObjectId, ref: 'Address' },
    addressSnapshot: {
      label: String,
      street: String,
      sector: String,
      city: String,
      reference: String,
    },
    items: { type: [lineSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    itbis: { type: Number, required: true, min: 0 }, // porcentaje aplicado (18 = 18%)
    itbisAmount: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: Object.values(ORDER_STATUSES), default: ORDER_STATUSES.PENDING, index: true },
  },
  { timestamps: true }
);

module.exports = model('Order', orderSchema);
