const jwt = require('jsonwebtoken');

const { prisma } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');

const signToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const register = async (req, res, next) => {
  try {
    const { firstName, middleName, lastName, email, password } = req.body;

    if (!firstName || !middleName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'firstName, middleName, lastName, email, and password are required',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered',
      });
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.user.create({
      data: {
        firstName: firstName.trim(),
        middleName: middleName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'user',
      },
    });

    const user = {
      id: created.id,
      firstName: created.firstName,
      middleName: created.middleName ?? null,
      lastName: created.lastName,
      email: created.email,
      phone: created.phone ?? null,
      role: created.role,
    };

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token: signToken(user),
      user,
    });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token is required',
      });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        firstName: true,
        middleName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    const payload = {
      id: user.id,
      firstName: user.firstName,
      middleName: user.middleName ?? null,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone ?? null,
      role: user.role,
    };

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: signToken(payload),
      user: payload,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  me,
  login,
};
