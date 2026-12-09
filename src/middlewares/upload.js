const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

const ROOT = path.join(__dirname, '..', '..', 'uploads');
// La extensión se decide por el tipo de imagen, nunca por el nombre que manda el usuario
// (así nadie puede subir un .html disfrazado de imagen).
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

// Uso en una ruta:   upload('products').single('image')
// Guarda el archivo en uploads/<carpeta>/ y lo deja en req.file.
// Para guardar en la base de datos usa:  filePath(req.file, 'products')  ->  "/uploads/products/xxx.png"
const upload = (folder) => {
  const dest = path.join(ROOT, folder);
  fs.mkdirSync(dest, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: dest,
      filename: (_req, file, cb) =>
        cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXTENSIONS[file.mimetype] || '.img'}`),
    }),
    limits: { fileSize: MAX_SIZE },
    fileFilter: (_req, file, cb) =>
      ALLOWED.includes(file.mimetype)
        ? cb(null, true)
        : cb(new AppError(400, 'Only image files are allowed (jpg, png, webp, gif)')),
  });
};

const filePath = (file, folder) => (file ? `/uploads/${folder}/${file.filename}` : undefined);

module.exports = upload;
module.exports.filePath = filePath;