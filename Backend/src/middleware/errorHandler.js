const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || (error.code === 'LIMIT_FILE_SIZE' ? 400 : 500);

  return res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
  });
};

module.exports = {
  errorHandler,
};
