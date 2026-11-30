import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { computeRatingStats, parsePositiveInt, sortRecords } from '../utils/query.js';

export async function getOwnerDashboard(req, res, next) {
  try {
    const { storeId, sortBy = 'updatedAt', sortOrder = 'desc' } = req.query;

    let selectedStoreId = null;
    if (storeId !== undefined && storeId !== '') {
      const parsed = parsePositiveInt(storeId, 'store ID');
      if (!parsed.valid) {
        return next(new AppError(parsed.error, 400));
      }
      selectedStoreId = parsed.value;
    }

    const ownedStores = await prisma.store.findMany({
      where: { ownerId: req.user.id },
      orderBy: { createdAt: 'asc' },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                address: true,
              },
            },
          },
        },
      },
    });

    const storeSummaries = ownedStores.map((store) => {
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

    const activeStores = selectedStoreId
      ? ownedStores.filter((store) => store.id === selectedStoreId)
      : ownedStores;

    if (selectedStoreId && activeStores.length === 0) {
      return next(new AppError('Store not found for this owner', 404));
    }

    const activeRatings = activeStores.flatMap((store) =>
      store.ratings.map((entry) => ({
        id: entry.id,
        storeId: store.id,
        storeName: store.name,
        userId: entry.user.id,
        name: entry.user.name,
        email: entry.user.email,
        address: entry.user.address,
        rating: entry.rating,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      }))
    );

    const overallStats = computeRatingStats(activeRatings);
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const item of activeRatings) {
      distribution[item.rating] = (distribution[item.rating] || 0) + 1;
    }

    const sortedRaters = sortRecords(activeRatings, sortBy, sortOrder, [
      'name',
      'email',
      'address',
      'storeName',
      'rating',
      'createdAt',
      'updatedAt',
    ]);

    return res.json({
      success: true,
      summary: {
        averageRating: overallStats.averageRating,
        totalRatings: overallStats.totalRatings,
        storeCount: ownedStores.length,
        distribution,
      },
      stores: storeSummaries,
      raters: sortedRaters,
    });
  } catch (err) {
    return next(err);
  }
}
