const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

const comparePassword = (password, hashedPassword) => bcrypt.compare(password, hashedPassword);

module.exports = {
  hashPassword,
  comparePassword,
};
