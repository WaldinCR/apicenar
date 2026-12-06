const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');

/**
 * @openapi
 * /api/health:
 *   get:
 *     tags: [Health]
 *     summary: Estado de la API (público)
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', (_req, res) => res.json({ status: 'ok' }));

/**
 * @openapi
 * /api/health/admin:
 *   get:
 *     tags: [Health]
 *     summary: Ejemplo de endpoint protegido (solo Admin). Sirve para probar 401 y 403
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Rol sin permiso
 */
router.get('/admin', verifyToken, authorizeRoles('Admin'), (req, res) =>
  res.json({ status: 'ok', user: req.user })
);

module.exports = router;