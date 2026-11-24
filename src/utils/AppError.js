// Uso: throw new AppError(404, 'Order not found');
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = AppError;