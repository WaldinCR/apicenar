const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/adminUsers.validator');
const ctrl = require('../controllers/adminUsers.controller');

// Todos los endpoints de este módulo son solo para Admin
router.use(verifyToken, authorizeRoles(ROLES.ADMIN));

/**
 * @openapi
 * /api/admin/users/clients:
 *   get:
 *     tags: [Admin Users]
 *     summary: Lista paginada de clientes (nombre, apellido, cantidad de pedidos, teléfono, correo y estado)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - $ref: '#/components/parameters/SortBy'
 *       - $ref: '#/components/parameters/SortDirection'
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: ['true', 'false']
 *         description: Filtra por estado
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 */
router.get('/clients', v.listRules, validate, ctrl.getClients);

/**
 * @openapi
 * /api/admin/users/deliveries:
 *   get:
 *     tags: [Admin Users]
 *     summary: Lista paginada de deliveries (con cantidad de pedidos entregados)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - $ref: '#/components/parameters/SortBy'
 *       - $ref: '#/components/parameters/SortDirection'
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: ['true', 'false']
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 */
router.get('/deliveries', v.listRules, validate, ctrl.getDeliveries);

/**
 * @openapi
 * /api/admin/users/commerces:
 *   get:
 *     tags: [Admin Users]
 *     summary: Lista paginada de comercios (nombre, logo, pedidos, teléfono, horario, correo y estado). Para activar o inactivar usa el userId en PATCH /api/admin/users/{id}/status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Busca por nombre, teléfono o correo
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, phone, openingTime, closingTime, createdAt]
 *       - $ref: '#/components/parameters/SortDirection'
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: ['true', 'false']
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 */
router.get('/commerces', v.commerceListRules, validate, ctrl.getCommerces);

/**
 * @openapi
 * /api/admin/users/admins:
 *   get:
 *     tags: [Admin Users]
 *     summary: Lista paginada de administradores (el admin por defecto aparece con isDefault true)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - $ref: '#/components/parameters/SortBy'
 *       - $ref: '#/components/parameters/SortDirection'
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: ['true', 'false']
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 */
router.get('/admins', v.listRules, validate, ctrl.getAdmins);

/**
 * @openapi
 * /api/admin/users/admins:
 *   post:
 *     tags: [Admin Users]
 *     summary: Crea un administrador (queda inactivo y recibe un correo de activación)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, password, confirmPassword, phone]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               phone:
 *                 type: string
 *               cedula:
 *                 type: string
 *     responses:
 *       201:
 *         description: Administrador creado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 *       409:
 *         description: userName o email ya existen
 */
router.post('/admins', v.createAdminRules, validate, ctrl.createAdmin);

/**
 * @openapi
 * /api/admin/users/admins/{id}:
 *   put:
 *     tags: [Admin Users]
 *     summary: Edita un administrador (no el admin por defecto ni a sí mismo). La contraseña es opcional
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, phone]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               cedula:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Administrador actualizado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin, o intento de editar al admin por defecto o a sí mismo
 *       404:
 *         description: Administrador no encontrado
 *       409:
 *         description: userName o email ya existen
 */
router.put('/admins/:id', v.updateAdminRules, validate, ctrl.updateAdmin);

/**
 * @openapi
 * /api/admin/users/{id}/status:
 *   patch:
 *     tags: [Admin Users]
 *     summary: Activa o inactiva un usuario (client, delivery, commerce o admin editable)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isActive]
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Estado actualizado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin, o intento de cambiar el estado del admin por defecto o el propio
 *       404:
 *         description: Usuario no encontrado
 */
router.patch('/:id/status', v.statusRules, validate, ctrl.updateStatus);

module.exports = router;