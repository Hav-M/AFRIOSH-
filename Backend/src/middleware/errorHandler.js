// eslint-disable-next-line no-unused-vars -- Express requires the 4-arg signature
const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  if (error.code === 'LIMIT_FILE_SIZE') statusCode = 400;
  if (error.message === 'Not allowed by CORS') statusCode = 403;

  // Always log the real error server-side for debugging.
  if (statusCode >= 500) {
    console.error('[error]', req.method, req.originalUrl, '\n', error);
  }

  // Don't leak internal error details (SQL, stack, paths) to clients on 5xx.
  const message = statusCode >= 500 ? 'Internal server error' : error.message || 'Request failed';

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = {
  errorHandler,
};
