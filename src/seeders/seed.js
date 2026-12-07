// Se puede correr todas las veces que quieras: no duplica nada.
//   npm run seed      (base apicenar_dev)
//   npm run seed:qa   (base apicenar_qa)
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { admin } = require('../config/env');
const connectDB = require('../config/db');
const { ROLES } = require('../utils/constants');
const Role = require('../models/Role');
const User = require('../models/User');
const Configuration = require('../models/Configuration');

const seed = async () => {
  await connectDB();

  // 1) Los 4 roles por defecto
  const roles = {};
  for (const name of Object.values(ROLES)) {
    roles[name] = await Role.findOneAndUpdate(
      { name },
      { name },
      { upsert: true, returnDocument: 'after' }
    );
  }
  console.log('Roles listos:', Object.keys(roles).join(', '));

  // 2) Admin por defecto (isDefault = true: nadie lo puede editar ni inactivar)
  const existing = await User.findOne({ isDefault: true });
  if (existing) {
    console.log(`El admin por defecto ya existe: ${existing.userName}`);
  } else {
    await User.create({
      firstName: 'Admin',
      lastName: 'Default',
      userName: admin.userName,
      email: admin.email,
      password: await bcrypt.hash(admin.password, 10),
      role: roles[ROLES.ADMIN]._id,
      isActive: true,
      isDefault: true,
    });
    console.log(`Admin por defecto creado: ${admin.userName} / ${admin.password}`);
  }

  // Aquí luego se agrega la configuración ITBIS (modelo de Luis)
    // 3) Configuración ITBIS (no pisa el valor si un admin ya lo cambió)
    await Configuration.findOneAndUpdate(
      { key: 'ITBIS' },
      { $setOnInsert: { key: 'ITBIS', value: '18' } },
      { upsert: true }
    );
    console.log('Configuración ITBIS lista');

  await mongoose.disconnect();
  console.log('Seed completado');
};

seed().catch((err) => {
  console.error('Error en el seed:', err);
  process.exit(1);
});