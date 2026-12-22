const { prisma } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');

const { signToken } = require('../utils/authToken');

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
      token: signToken(user, created.passwordHash),
      user,
    });
  } catch (error) {
    return next(error);
  }
};

// Trainer registration: same details as a learner, but the account is a
// trainer waiting for an admin's approval. Until then it can sign in and see
// its status, but the server refuses every trainer action (requireTrainer).
const registerTrainer = async (req, res, next) => {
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

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Enter a valid email address' });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered',
      });
    }

    const created = await prisma.user.create({
      data: {
        firstName: String(firstName).trim(),
        middleName: String(middleName).trim(),
        lastName: String(lastName).trim(),
        email: normalizedEmail,
        passwordHash: await hashPassword(password),
        role: 'trainer',
        trainerStatus: 'pending',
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
      trainerStatus: created.trainerStatus,
    };

    return res.status(201).json({
      success: true,
      message: 'Trainer account created. An admin will review it.',
      token: signToken(user, created.passwordHash),
      user,
    });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res, next) => {
  try {
    // requireAuth has already checked the login (active account, current password).
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: {
        id: true,
        firstName: true,
        middleName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        trainerStatus: true,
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
    return next(error);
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
      trainerStatus: user.trainerStatus ?? null,
    };

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: signToken(payload, user.passwordHash),
      user: payload,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  registerTrainer,
  me,
  login,
};
