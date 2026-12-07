const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/upload');
const { ROLES } = require('../utils/constants');
const v = require('../validators/catalog.validator');
const ctrl = require('../controllers/product.controller');

const commerceOnly = [verifyToken, authorizeRoles(ROLES.COMMERCE)];
const image = upload('products').single('image');

/**
 * @openapi
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: Productos del comercio autenticado
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - in: query
 *         name: categoryId
 *         schema: { type: string }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [name, price, createdAt] }
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200: { description: Listado paginado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 *   post:
 *     tags: [Products]
 *     summary: Crea un producto (imagen obligatoria)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, description, price, categoryId, image]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               categoryId: { type: string }
 *               image: { type: string, format: binary }
 *     responses:
 *       201: { description: Creado }
 *       400: { description: Datos invalidos o categoryId de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.get('/', ...commerceOnly, v.productListRules, validate, ctrl.list);
router.post('/', ...commerceOnly, image, v.productCreateRules, validate, ctrl.create);

/**
 * @openapi
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Producto por id (solo del comercio autenticado)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Producto }
 *       404: { description: No existe o es de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 *   put:
 *     tags: [Products]
 *     summary: "Actualiza un producto (imagen opcional: si no se envia se conserva)"
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, description, price, categoryId]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               categoryId: { type: string }
 *               image: { type: string, format: binary }
 *     responses:
 *       200: { description: Actualizado }
 *       400: { description: Datos invalidos o categoryId de otro comercio }
 *       404: { description: No existe o es de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 *   delete:
 *     tags: [Products]
 *     summary: Elimina un producto
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       204: { description: Eliminado }
 *       404: { description: No existe o es de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.get('/:id', ...commerceOnly, v.productIdRules, validate, ctrl.getById);
router.put('/:id', ...commerceOnly, image, v.productUpdateRules, validate, ctrl.update);
router.delete('/:id', ...commerceOnly, v.productIdRules, validate, ctrl.remove);

module.exports = router;
