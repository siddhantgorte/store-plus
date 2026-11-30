export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'P1001' || err?.code === 'P1002') {
    return res.status(503).json({
      success: false,
      message: 'Database is temporarily unreachable. Please try again in a moment.',
    });
  }

  if (err?.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `A record with this ${target} already exists`,
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Requested record was not found',
    });
  }

  const statusCode = err.statusCode || 500;
  const payload = {
    success: false,
    message: err.message || 'Internal server error',
  };

  if (err.details) {
    payload.errors = err.details;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
}
