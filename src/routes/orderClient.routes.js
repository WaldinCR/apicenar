const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/order.validator');
const ctrl = require('../controllers/order.controller');

// Pedidos del CLIENTE (Perla). Luis agrega los de Commerce y Delivery en sus propios archivos,
// montados tambien en /orders: no se pisan porque cada archivo define rutas distintas.
const clientOnly = [verifyToken, authorizeRoles(ROLES.CLIENT)];

/**
 * @openapi
 * /api/orders:
 *   post:
 *     tags: [Orders - Client]
 *     summary: Crea un pedido (nace en estado Pending). Precios e ITBIS se calculan en el servidor con datos de la base de datos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [addressId, items]
 *             properties:
 *               addressId:
 *                 type: string
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *     responses:
 *       201:
 *         description: Pedido creado (subtotal, itbis, itbisAmount y total calculados)
 *       400:
 *         description: Datos inválidos, productos de distintos comercios, o producto/comercio no disponible
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: La dirección no existe o no es del cliente
 *       503:
 *         description: Falta el ITBIS o el módulo de productos (Luis)
 */
router.post('/', ...clientOnly, v.orderCreateRules, validate, ctrl.create);

/**
 * @openapi
 * /api/orders/my-orders:
 *   get:
 *     tags: [Orders - Client]
 *     summary: Mis pedidos (más reciente primero), con filtro por estado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, total]
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200:
 *         description: Listado paginado de pedidos con comercio, líneas, totales, estado y fecha
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 */
router.get('/my-orders', ...clientOnly, v.myOrdersRules, validate, ctrl.myOrders);

/**
 * @openapi
 * /api/orders/my-orders/{id}:
 *   get:
 *     tags: [Orders - Client]
 *     summary: Detalle de un pedido del cliente autenticado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle del pedido (comercio, estado, fecha, productos y total)
 *       400:
 *         description: id inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: Pedido no encontrado
 */
router.get('/my-orders/:id', ...clientOnly, v.orderIdRules, validate, ctrl.myOrderDetail);

module.exports = router;
