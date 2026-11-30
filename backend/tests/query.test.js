import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeRatingStats, parsePositiveInt, sortRecords } from '../src/utils/query.js';

describe('Query & Rating Helpers', () => {
  it('computes average rating rounded to 2 decimal places', () => {
    assert.deepEqual(computeRatingStats([]), { averageRating: 0, totalRatings: 0 });
    assert.deepEqual(
      computeRatingStats([{ rating: 5 }, { rating: 4 }, { rating: 4 }]),
      { averageRating: 4.33, totalRatings: 3 }
    );
  });

  it('sorts records ascending and descending across string and numeric fields', () => {
    const items = [
      { name: 'Velvet Bean Co', rating: 4.2 },
      { name: 'Alpha Concept Store', rating: 4.9 },
      { name: 'Kinetix Sneakers', rating: 3.5 },
    ];

    const byNameAsc = sortRecords(items, 'name', 'asc', ['name', 'rating']);
    assert.deepEqual(
      byNameAsc.map((i) => i.name),
      ['Alpha Concept Store', 'Kinetix Sneakers', 'Velvet Bean Co']
    );

    const byRatingDesc = sortRecords(items, 'rating', 'desc', ['name', 'rating']);
    assert.deepEqual(
      byRatingDesc.map((i) => i.rating),
      [4.9, 4.2, 3.5]
    );
  });

  it('validates positive integer IDs', () => {
    assert.deepEqual(parsePositiveInt('42', 'user ID'), { valid: true, value: 42 });
    assert.equal(parsePositiveInt('abc', 'user ID').valid, false);
    assert.equal(parsePositiveInt('-1', 'user ID').valid, false);
  });
});
