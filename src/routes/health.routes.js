const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');

router.get('/', (_req, res) => res.json({ status: 'ok' }));

// Ejemplo de ruta protegida (solo Admin). Sirve para probar 401 y 403
router.get('/admin', verifyToken, authorizeRoles('Admin'), (req, res) =>
  res.json({ status: 'ok', user: req.user })
);

module.exports = router;