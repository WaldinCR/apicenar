module.exports = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  let errors;

  if (err.code === 11000) {
    // userName o email repetido (índice unique de Mongo)
    status = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(', ')}`;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    // id con formato inválido
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.name === 'MulterError') {
    // archivo demasiado grande, campo inesperado, etc.
    status = 400;
  }

  if (status >= 500) {
    console.error(err);
    message = 'Internal server error'; // no se muestran detalles internos al cliente
  }

  res.status(status).json({ message, ...(errors && { errors }) });
};