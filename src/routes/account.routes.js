const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const upload = require('../middlewares/upload');
const validate = require('../middlewares/validate');
const { rulesByRole } = require('../validators/account.validator');
const { ROLES } = require('../utils/constants');
const ctrl = require('../controllers/account.controller');

const uploadProfile = upload('profiles').single('profileImage');
const uploadLogo = upload('logos').single('logo');
// Commerce sube "logo"; Client y Delivery suben "profileImage"
const uploadByRole = (req, res, next) =>
  (req.user.role === ROLES.COMMERCE ? uploadLogo : uploadProfile)(req, res, next);

/**
 * @openapi
 * /api/account/me:
 *   get:
 *     tags: [Account]
 *     summary: Perfil del usuario autenticado (Commerce incluye su comercio; Delivery incluye isAvailable)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *       401:
 *         description: Sin token o token inválido
 */
router.get('/me', verifyToken, ctrl.getMe);

/**
 * @openapi
 * /api/account/me:
 *   patch:
 *     tags: [Account]
 *     summary: Actualiza el perfil. Client y Delivery envían firstName, lastName, phone y profileImage. Commerce envía email, phone, openingTime, closingTime y logo
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               profileImage:
 *                 type: string
 *                 format: binary
 *               email:
 *                 type: string
 *               openingTime:
 *                 type: string
 *                 example: "08:00"
 *               closingTime:
 *                 type: string
 *                 example: "22:00"
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Perfil actualizado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Los administradores no usan este endpoint
 *       409:
 *         description: El email ya existe
 */
router.patch(
  '/me',
  verifyToken,
  authorizeRoles(ROLES.CLIENT, ROLES.DELIVERY, ROLES.COMMERCE),
  uploadByRole,
  rulesByRole,
  validate,
  ctrl.updateMe
);

module.exports = router;