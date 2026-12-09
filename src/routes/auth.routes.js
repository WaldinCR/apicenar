const router = require('express').Router();
const upload = require('../middlewares/upload');
const validate = require('../middlewares/validate');
const { loginRules, registerRules, confirmEmailRules, forgotPasswordRules, resetPasswordRules } = require('../validators/auth.validator');
const ctrl = require('../controllers/auth.controller');
const { registerCommerceRules } = require('../validators/commerceAuth.validator');
const commerceAuth = require('../controllers/commerceAuth.controller');
const createRateLimit = require('../middlewares/rateLimit');

// Límite de intentos por IP: 10 logins FALLIDOS cada 15 minutos y 30 registros/recuperaciones por hora
const tooManyAttempts = (_req, res) => res.status(429).json({ message: 'Too many attempts. Try again later' });
const loginLimit = createRateLimit({ windowMs: 15 * 60 * 1000, max: 10, onLimit: tooManyAttempts, isSuccess: (_req, res) => res.statusCode < 400 });
const accountLimit = createRateLimit({ windowMs: 60 * 60 * 1000, max: 30, onLimit: tooManyAttempts });

/**
 * @openapi
 * components:
 *   schemas:
 *     RegisterForm:
 *       type: object
 *       required: [firstName, lastName, userName, email, password, confirmPassword, phone, profileImage]
 *       properties:
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         userName:
 *           type: string
 *         email:
 *           type: string
 *         password:
 *           type: string
 *         confirmPassword:
 *           type: string
 *         phone:
 *           type: string
 *         profileImage:
 *           type: string
 *           format: binary
 */

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login con userName o email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail, password]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *                 example: admin
 *               password:
 *                 type: string
 *                 example: Admin123*
 *     responses:
 *       200:
 *         description: Autenticación exitosa (token, expiresAt y user)
 *       400:
 *         description: Faltan campos requeridos
 *       401:
 *         description: Credenciales inválidas o cuenta inactiva
 */
router.post('/login', loginLimit, loginRules, validate, ctrl.login);

/**
 * @openapi
 * /api/auth/register-client:
 *   post:
 *     tags: [Auth]
 *     summary: Registra un usuario con rol Client (queda inactivo y recibe un correo de activación)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/RegisterForm'
 *     responses:
 *       201:
 *         description: Usuario creado
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: userName o email ya existen
 */
router.post('/register-client', accountLimit, upload('profiles').single('profileImage'), registerRules, validate, ctrl.registerClient);

/**
 * @openapi
 * /api/auth/register-delivery:
 *   post:
 *     tags: [Auth]
 *     summary: Registra un usuario con rol Delivery (queda inactivo y disponible)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/RegisterForm'
 *     responses:
 *       201:
 *         description: Usuario creado
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: userName o email ya existen
 */
router.post('/register-delivery', accountLimit, upload('profiles').single('profileImage'), registerRules, validate, ctrl.registerDelivery);

/**
 * @openapi
 * /api/auth/confirm-email:
 *   post:
 *     tags: [Auth]
 *     summary: Confirma la cuenta con el token recibido por correo (un solo uso)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cuenta activada
 *       400:
 *         description: Token inválido, expirado o ya usado
 *       404:
 *         description: Token no encontrado
 */
router.post('/confirm-email', accountLimit, confirmEmailRules, validate, ctrl.confirmEmail);

/**
 * @openapi
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Solicita la recuperación de contraseña con userName o email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *     responses:
 *       200:
 *         description: Si el usuario existe, se envía un correo con el token
 *       400:
 *         description: Falta userNameOrEmail
 */
router.post('/forgot-password', accountLimit, forgotPasswordRules, validate, ctrl.forgotPassword);

/**
 * @openapi
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Establece una nueva contraseña con el token enviado por correo (un solo uso)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password, confirmPassword]
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contraseña actualizada
 *       400:
 *         description: Datos inválidos, contraseñas distintas, o token inválido, expirado o ya usado
 */
router.post('/reset-password', accountLimit, resetPasswordRules, validate, ctrl.resetPassword);
/**
 * @openapi
 * /api/auth/register-commerce:
 *   post:
 *     tags: [Auth]
 *     summary: Registra un usuario con rol Commerce y su perfil de comercio (queda inactivo y recibe un correo de activación)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [userName, email, password, confirmPassword, name, phone, openingTime, closingTime, commerceTypeId, logo]
 *             properties:
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               phone:
 *                 type: string
 *               openingTime:
 *                 type: string
 *                 example: "08:00"
 *               closingTime:
 *                 type: string
 *                 example: "22:00"
 *               commerceTypeId:
 *                 type: string
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Comercio creado
 *       400:
 *         description: Datos inválidos o commerceTypeId inexistente
 *       409:
 *         description: userName o email ya existen
 */
router.post('/register-commerce', accountLimit, upload('logos').single('logo'), registerCommerceRules, validate, commerceAuth.registerCommerce);


module.exports = router;