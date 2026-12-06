const router = require('express').Router();

router.use('/health', require('./health.routes'));

// Cada quien agrega aquí su línea:
router.use('/auth', require('./auth.routes'));           // Yailyn
router.use('/account', require('./account.routes'));      // Yailyn
router.use('/admin/users', require('./adminUsers.routes')); // Yailyn


// router.use('/addresses', require('./address.routes'));   // Perla
// router.use('/categories', require('./category.routes')); // Luis

module.exports = router;