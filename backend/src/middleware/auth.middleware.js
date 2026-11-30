import { prisma } from '../config/prisma.js';
import { verifyToken } from '../utils/jwt.js';
import { AppError } from './error.middleware.js';

/**
 * Verifies Bearer JWT token and attaches the current user to req.user.
 * Structured as a standalone middleware so external providers (e.g. Clerk) can be plugged in later.
 */
export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Authentication token is missing.', 401));
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      return next(new AppError('Invalid or expired session. Please log in again.', 401));
    }

    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId)) {
      return next(new AppError('Invalid authentication payload.', 401));
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}
