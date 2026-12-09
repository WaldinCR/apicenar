const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/constants');
const ctrl = require('../controllers/dashboard.controller');

/**
 * @openapi
 * /api/admin/dashboard:
 *   get:
 *     tags: [Admin Dashboard]
 *     summary: Indicadores del home del administrador
 *     description: Total de pedidos y pedidos del día (hora de República Dominicana), comercios, clientes y deliveries activos e inactivos, y total de productos.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Métricas del sistema
 *         content:
 *           application/json:
 *             example:
 *               orders: { total: 2500, today: 18 }
 *               commerces: { active: 120, inactive: 8 }
 *               clients: { active: 980, inactive: 35 }
 *               deliveries: { active: 76, inactive: 6 }
 *               products: { total: 4120 }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Admin }
 */
router.get('/', verifyToken, authorizeRoles(ROLES.ADMIN), ctrl.metrics);

module.exports = router;
