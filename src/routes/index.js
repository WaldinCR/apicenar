const router = require('express').Router();

router.use('/health', require('./health.routes'));

// Cada quien agrega aquí su línea:
router.use('/auth', require('./auth.routes'));           // Yailyn
router.use('/account', require('./account.routes'));      // Yailyn
router.use('/admin/users', require('./adminUsers.routes')); // Yailyn


router.use('/commerce-types', require('./commerceType.routes')); // Perla
router.use('/addresses', require('./address.routes'));           // Perla
router.use('/favorites', require('./favorite.routes'));          // Perla
router.use('/commerce', require('./commerce.routes'));           // Perla
router.use('/orders', require('./orderClient.routes'));          // Perla (Luis agrega aqui sus rutas de /orders con otro archivo)

router.use('/orders', require('./orderOps.routes'));              // Luis
router.use('/configurations', require('./configuration.routes')); // Luis
// router.use('/categories', require('./category.routes')); // Luis

module.exports = router;