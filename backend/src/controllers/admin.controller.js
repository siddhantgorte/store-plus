import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { sanitizeUser } from '../utils/jwt.js';
import { computeRatingStats, parsePositiveInt, sortRecords } from '../utils/query.js';
import { ROLES } from '../validators/schemas.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalStores,
        totalRatings,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const where = {};
    if (name?.trim()) {
      where.name = { contains: name.trim(), mode: 'insensitive' };
    }
    if (email?.trim()) {
      where.email = { contains: email.trim(), mode: 'insensitive' };
    }
    if (address?.trim()) {
      where.address = { contains: address.trim(), mode: 'insensitive' };
    }
    if (role && ROLES.includes(String(role).toUpperCase())) {
      where.role = String(role).toUpperCase();
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        stores: {
          select: {
            id: true,
            ratings: { select: { rating: true } },
          },
        },
      },
    });

    const formatted = users.map(({ stores, ...user }) => {
      if (user.role !== Role.STORE_OWNER) {
        return { ...user, rating: null };
      }
      const allRatings = stores.flatMap((store) => store.ratings);
      const { averageRating } = computeRatingStats(allRatings);
      return { ...user, rating: averageRating };
    });

    const sorted = sortRecords(formatted, sortBy, sortOrder, [
      'name',
      'email',
      'address',
      'role',
      'rating',
      'createdAt',
    ]);

    return res.json({
      success: true,
      users: sorted,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getUserDetails(req, res, next) {
  try {
    const parsedId = parsePositiveInt(req.params.id, 'user ID');
    if (!parsedId.valid) {
      return next(new AppError(parsedId.error, 400));
    }

    const user = await prisma.user.findUnique({
      where: { id: parsedId.value },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        stores: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
            ratings: { select: { rating: true } },
          },
        },
      },
    });

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const { stores, ...profile } = user;
    let storeSummary = null;

    if (user.role === Role.STORE_OWNER) {
      const storeBreakdowns = stores.map((store) => {
        const stats = computeRatingStats(store.ratings);
        return {
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address,
          averageRating: stats.averageRating,
          totalRatings: stats.totalRatings,
        };
      });

      const allRatings = stores.flatMap((store) => store.ratings);
      const overallStats = computeRatingStats(allRatings);

      storeSummary = {
        averageRating: overallStats.averageRating,
        totalRatings: overallStats.totalRatings,
        stores: storeBreakdowns,
      };
    }

    return res.json({
      success: true,
      user: {
        ...profile,
        rating: storeSummary ? storeSummary.averageRating : null,
        storeSummary,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, address, password, role } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return next(new AppError('A user with this email already exists', 409));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        address,
        password: hashedPassword,
        role,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function listStores(req, res, next) {
  try {
    const { name, email, address, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const where = {};
    if (name?.trim()) {
      where.name = { contains: name.trim(), mode: 'insensitive' };
    }
    if (email?.trim()) {
      where.email = { contains: email.trim(), mode: 'insensitive' };
    }
    if (address?.trim()) {
      where.address = { contains: address.trim(), mode: 'insensitive' };
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        ratings: {
          select: { rating: true },
        },
      },
    });

    const formatted = stores.map(({ ratings, ...store }) => {
      const { averageRating, totalRatings } = computeRatingStats(ratings);
      return {
        ...store,
        rating: averageRating,
        totalRatings,
      };
    });

    const sorted = sortRecords(formatted, sortBy, sortOrder, [
      'name',
      'email',
      'address',
      'rating',
      'totalRatings',
      'createdAt',
    ]);

    return res.json({
      success: true,
      stores: sorted,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createStore(req, res, next) {
  try {
    const { name, email, address, bannerImage, ownerId, owner } = req.body;

    const existingStore = await prisma.store.findUnique({ where: { email } });
    if (existingStore) {
      return next(new AppError('A store with this email already exists', 409));
    }

    const createdStore = await prisma.$transaction(async (tx) => {
      let resolvedOwnerId = ownerId;

      if (owner) {
        const existingOwnerUser = await tx.user.findUnique({
          where: { email: owner.email },
        });
        if (existingOwnerUser) {
          throw new AppError('A user with this owner email already exists', 409);
        }

        const hashedPassword = await bcrypt.hash(owner.password, 10);
        const createdOwner = await tx.user.create({
          data: {
            name: owner.name,
            email: owner.email,
            address: owner.address,
            password: hashedPassword,
            role: Role.STORE_OWNER,
          },
        });
        resolvedOwnerId = createdOwner.id;
      } else {
        const existingOwner = await tx.user.findUnique({
          where: { id: ownerId },
          select: { id: true, role: true },
        });
        if (!existingOwner) {
          throw new AppError('Selected store owner was not found', 404);
        }
        if (existingOwner.role !== Role.STORE_OWNER) {
          throw new AppError('Selected user must have the STORE_OWNER role', 400);
        }
      }

      return tx.store.create({
        data: {
          name,
          email,
          address,
          bannerImage: bannerImage || null,
          ownerId: resolvedOwnerId,
        },
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });

    return res.status(201).json({
      success: true,
      message: 'Store created successfully',
      store: {
        ...createdStore,
        rating: 0,
        totalRatings: 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}
