import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { storage } from '../services/storageService.js';
import { LoginSchema, SetupSchema } from '../models/schemas.js';

function getCookieOptions() {
  const isProd = config.nodeEnv === 'production' || process.env.VERCEL === '1';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

export class AuthController {
  // Check if admin is configured
  async getSetupStatus(req, res, next) {
    try {
      const authData = await storage.readAuth();
      const hasEnvAdmin = Boolean(config.initialAdmin.email && config.initialAdmin.password);
      return res.json({
        success: true,
        hasAdmin: Boolean((authData && authData.email && authData.passwordHash) || hasEnvAdmin),
      });
    } catch (err) {
      next(err);
    }
  }

  // Setup initial master admin account
  async setup(req, res, next) {
    try {
      const existingAuth = await storage.readAuth();
      if (existingAuth && existingAuth.email && existingAuth.passwordHash) {
        return res.status(400).json({
          success: false,
          error: 'Admin account has already been initialized. Please log in.',
        });
      }

      const validated = SetupSchema.parse(req.body);
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(validated.password, salt);

      const authData = {
        email: validated.email.toLowerCase().trim(),
        passwordHash,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await storage.writeAuth(authData);

      // Sign JWT token
      const token = jwt.sign(
        { email: authData.email, role: 'admin' },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      res.cookie('admin_token', token, getCookieOptions());

      return res.status(201).json({
        success: true,
        message: 'Admin account created successfully.',
        user: { email: authData.email },
        token,
      });
    } catch (err) {
      next(err);
    }
  }

  // Login
  async login(req, res, next) {
    try {
      const validated = LoginSchema.parse(req.body);
      let authData = await storage.readAuth();

      // If no admin record exists yet, initialize from configured env defaults
      if (!authData || !authData.email) {
        if (
          validated.email.toLowerCase().trim() === config.initialAdmin.email.toLowerCase().trim() &&
          validated.password === config.initialAdmin.password
        ) {
          const salt = await bcrypt.genSalt(12);
          const passwordHash = await bcrypt.hash(config.initialAdmin.password, salt);
          authData = {
            email: config.initialAdmin.email.toLowerCase().trim(),
            passwordHash,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await storage.writeAuth(authData);
        } else {
          return res.status(401).json({
            success: false,
            error: 'Invalid credentials. Please verify your email and password.',
          });
        }
      }

      if (authData.email.toLowerCase().trim() !== validated.email.toLowerCase().trim()) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials. Please verify your email and password.',
        });
      }

      const passwordValid = await bcrypt.compare(validated.password, authData.passwordHash);
      if (!passwordValid) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials. Please verify your email and password.',
        });
      }

      const token = jwt.sign(
        { email: authData.email, role: 'admin' },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      res.cookie('admin_token', token, getCookieOptions());

      return res.json({
        success: true,
        message: 'Authentication successful.',
        user: { email: authData.email },
        token,
      });
    } catch (err) {
      next(err);
    }
  }

  // Logout
  logout(req, res) {
    const opts = getCookieOptions();
    res.clearCookie('admin_token', {
      httpOnly: opts.httpOnly,
      secure: opts.secure,
      sameSite: opts.sameSite,
    });
    return res.json({
      success: true,
      message: 'Successfully logged out.',
    });
  }

  // Session verification
  me(req, res) {
    return res.json({
      success: true,
      authenticated: true,
      user: { email: req.user.email },
    });
  }

  // Change password
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword || newPassword.length < 8) {
        return res.status(400).json({
          success: false,
          error: 'New password must be at least 8 characters long.',
        });
      }

      const authData = await storage.readAuth();
      if (!authData) {
        return res.status(404).json({
          success: false,
          error: 'Admin record not found.',
        });
      }

      const match = await bcrypt.compare(currentPassword, authData.passwordHash);
      if (!match) {
        return res.status(401).json({
          success: false,
          error: 'Current password incorrect.',
        });
      }

      const salt = await bcrypt.genSalt(12);
      authData.passwordHash = await bcrypt.hash(newPassword, salt);
      authData.updatedAt = new Date().toISOString();
      await storage.writeAuth(authData);

      return res.json({
        success: true,
        message: 'Password updated successfully.',
      });
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
