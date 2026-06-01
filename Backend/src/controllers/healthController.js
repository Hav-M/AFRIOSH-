const healthCheck = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Afriosh backend is running',
  });
};

module.exports = {
  healthCheck,
};
