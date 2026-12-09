const { Schema, model } = require('mongoose');

// Igual que el de la web. Aqui "description" es opcional porque el contrato de la API no la pide
// (la web si la exige al crear o editar desde su formulario).
module.exports = model(
  'CommerceType',
  new Schema(
    {
      name: { type: String, required: true, unique: true, trim: true },
      description: { type: String, trim: true, default: '' },
      icon: { type: String },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);
