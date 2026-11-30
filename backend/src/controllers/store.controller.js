import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { computeRatingStats, parsePositiveInt, sortRecords } from '../utils/query.js';

export async function listStoresForUser(req, res, next) {
  try {
    const {
      search,
      name,
      address,
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    const andConditions = [];
    if (search?.trim()) {
      const term = search.trim();
      andConditions.push({
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { address: { contains: term, mode: 'insensitive' } },
        ],
      });
    }
    if (name?.trim()) {
      andConditions.push({ name: { contains: name.trim(), mode: 'insensitive' } });
    }
    if (address?.trim()) {
      andConditions.push({ address: { contains: address.trim(), mode: 'insensitive' } });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const stores = await prisma.store.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        bannerImage: true,
        createdAt: true,
        ratings: {
          select: {
            rating: true,
            userId: true,
          },
        },
      },
    });

    const currentUserId = req.user.id;
    const formatted = stores.map(({ ratings, ...store }) => {
      const { averageRating, totalRatings } = computeRatingStats(ratings);
      const myRatingObj = ratings.find((entry) => entry.userId === currentUserId);
      return {
        ...store,
        overallRating: averageRating,
        totalRatings,
        userRating: myRatingObj ? myRatingObj.rating : null,
      };
    });

    const sorted = sortRecords(formatted, sortBy, sortOrder, [
      'name',
      'address',
      'overallRating',
      'userRating',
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

export async function submitOrUpdateRating(req, res, next) {
  try {
    const parsedStoreId = parsePositiveInt(req.params.storeId, 'store ID');
    if (!parsedStoreId.valid) {
      return next(new AppError(parsedStoreId.error, 400));
    }

    const storeId = parsedStoreId.value;
    const { rating } = req.body;

    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { id: true, name: true },
    });
    if (!store) {
      return next(new AppError('Store not found', 404));
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId: req.user.id,
          storeId,
        },
      },
    });

    const savedRating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: req.user.id,
          storeId,
        },
      },
      update: { rating },
      create: {
        userId: req.user.id,
        storeId,
        rating,
      },
    });

    const storeRatings = await prisma.rating.findMany({
      where: { storeId },
      select: { rating: true },
    });
    const { averageRating, totalRatings } = computeRatingStats(storeRatings);

    return res.status(existingRating ? 200 : 201).json({
      success: true,
      message: existingRating ? 'Rating updated successfully' : 'Rating submitted successfully',
      rating: savedRating,
      overallRating: averageRating,
      totalRatings,
    });
  } catch (err) {
    return next(err);
  }
}
