const router = require('express').Router();

router.use('/health', require('./health.routes'));

// Cada quien agrega aquí su línea:
router.use('/auth', require('./auth.routes'));           // Yailyn
router.use('/account', require('./account.routes'));      // Yailyn
router.use('/admin/users', require('./adminUsers.routes')); // Yailyn


router.use('/commerce-types', require('./commerceType.routes')); // Perla
router.use('/admin/commerce-types', require('./adminCommerceType.routes')); // Admin Commerce Types
router.use('/addresses', require('./address.routes'));           // Perla
router.use('/favorites', require('./favorite.routes'));          // Perla
router.use('/commerce', require('./commerce.routes'));           // Perla
router.use('/orders', require('./orderClient.routes'));          // Perla
router.use('/orders', require('./orderOps.routes'));             // Luis (pedidos Commerce y Delivery)

router.use('/categories', require('./category.routes'));      // Luis
router.use('/products', require('./product.routes'));         // Luis
router.use('/configurations', require('./configuration.routes')); // Luis
router.use('/admin/dashboard', require('./dashboard.routes')); // Luis

module.exports = router;