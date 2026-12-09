const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/orderConfig.validator');
const ctrl = require('../controllers/orderOps.controller');

const commerceOnly = [verifyToken, authorizeRoles(ROLES.COMMERCE)];
const deliveryOnly = [verifyToken, authorizeRoles(ROLES.DELIVERY)];

/**
 * @openapi
 * /api/orders/commerce:
 *   get:
 *     tags: [Orders - Commerce]
 *     summary: Pedidos del comercio autenticado (mas reciente primero)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [Pending, InProgress, Completed] }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [createdAt, total] }
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200: { description: Listado paginado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.get('/commerce', ...commerceOnly, v.orderListRules, validate, ctrl.commerceOrders);

/**
 * @openapi
 * /api/orders/commerce/{id}:
 *   get:
 *     tags: [Orders - Commerce]
 *     summary: Detalle de un pedido del comercio (incluye canAssignDelivery)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Detalle }
 *       404: { description: Pedido no encontrado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.get('/commerce/:id', ...commerceOnly, v.orderIdRules, validate, ctrl.commerceOrderDetail);

/**
 * @openapi
 * /api/orders/{id}/assign-delivery:
 *   patch:
 *     tags: [Orders - Commerce]
 *     summary: Asigna el primer delivery activo y disponible (Pending a InProgress)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Pedido asignado }
 *       400: { description: El pedido no esta Pending }
 *       404: { description: Pedido no encontrado o de otro comercio }
 *       409: { description: No hay delivery disponible }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.patch('/:id/assign-delivery', ...commerceOnly, v.orderIdRules, validate, ctrl.assign);

/**
 * @openapi
 * /api/orders/delivery:
 *   get:
 *     tags: [Orders - Delivery]
 *     summary: Pedidos asignados al delivery autenticado
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [Pending, InProgress, Completed] }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [createdAt, total] }
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200: { description: Listado paginado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Delivery }
 */
router.get('/delivery', ...deliveryOnly, v.orderListRules, validate, ctrl.deliveryOrders);

/**
 * @openapi
 * /api/orders/delivery/{id}:
 *   get:
 *     tags: [Orders - Delivery]
 *     summary: Detalle del pedido. La direccion solo aparece en InProgress
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Detalle }
 *       404: { description: Pedido no encontrado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Delivery }
 */
router.get('/delivery/:id', ...deliveryOnly, v.orderIdRules, validate, ctrl.deliveryOrderDetail);

/**
 * @openapi
 * /api/orders/{id}/complete:
 *   patch:
 *     tags: [Orders - Delivery]
 *     summary: Completa el pedido (InProgress a Completed) y libera al delivery
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Pedido completado }
 *       400: { description: El pedido no esta InProgress }
 *       404: { description: Pedido no encontrado o no asignado a este delivery }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Delivery }
 */
router.patch('/:id/complete', ...deliveryOnly, v.orderIdRules, validate, ctrl.complete);

module.exports = router;
