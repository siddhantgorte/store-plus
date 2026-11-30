import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  signupSchema,
  adminCreateStoreSchema,
  ratingSchema,
  updatePasswordSchema,
} from '../src/validators/schemas.js';

describe('StorePlus Zod Validators', () => {
  it('accepts valid signup payload matching strict rules', () => {
    const parsed = signupSchema.safeParse({
      name: 'Alexander Benjamin Carter',
      email: 'Alex.Carter@Example.com',
      address: '221B Baker Street, London',
      password: 'Password@1',
    });
    assert.equal(parsed.success, true);
    assert.equal(parsed.data.email, 'alex.carter@example.com');
  });

  it('rejects names shorter than 20 or longer than 60 characters', () => {
    const tooShort = signupSchema.safeParse({
      name: 'Short Name',
      email: 'valid@example.com',
      address: '123 Main St',
      password: 'Password@1',
    });
    assert.equal(tooShort.success, false);

    const tooLong = signupSchema.safeParse({
      name: 'A'.repeat(61),
      email: 'valid@example.com',
      address: '123 Main St',
      password: 'Password@1',
    });
    assert.equal(tooLong.success, false);
  });

  it('enforces password 8-16 chars, 1 uppercase, and 1 special character', () => {
    const noUpper = signupSchema.safeParse({
      name: 'Alexander Benjamin Carter',
      email: 'valid@example.com',
      address: '123 Main St',
      password: 'password@1',
    });
    assert.equal(noUpper.success, false);

    const noSpecial = signupSchema.safeParse({
      name: 'Alexander Benjamin Carter',
      email: 'valid@example.com',
      address: '123 Main St',
      password: 'Password12',
    });
    assert.equal(noSpecial.success, false);

    const tooLong = signupSchema.safeParse({
      name: 'Alexander Benjamin Carter',
      email: 'valid@example.com',
      address: '123 Main St',
      password: 'Password@123456789',
    });
    assert.equal(tooLong.success, false);
  });

  it('enforces address max 400 characters and rating 1-5 integer', () => {
    const longAddr = signupSchema.safeParse({
      name: 'Alexander Benjamin Carter',
      email: 'valid@example.com',
      address: 'X'.repeat(401),
      password: 'Password@1',
    });
    assert.equal(longAddr.success, false);

    assert.equal(ratingSchema.safeParse({ rating: 5 }).success, true);
    assert.equal(ratingSchema.safeParse({ rating: 0 }).success, false);
    assert.equal(ratingSchema.safeParse({ rating: 6 }).success, false);
    assert.equal(ratingSchema.safeParse({ rating: 3.5 }).success, false);
  });

  it('validates admin store creation with existing ownerId or inline owner', () => {
    const withExisting = adminCreateStoreSchema.safeParse({
      name: 'Lumina Lifestyle Concept Store',
      email: 'store@lumina.app',
      address: '100 Market Street',
      bannerImage: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a',
      ownerId: 2,
    });
    assert.equal(withExisting.success, true);

    const withBadBanner = adminCreateStoreSchema.safeParse({
      name: 'Lumina Lifestyle Concept Store',
      email: 'store@lumina.app',
      address: '100 Market Street',
      bannerImage: 'javascript:alert(1)',
      ownerId: 2,
    });
    assert.equal(withBadBanner.success, false);

    const withNeither = adminCreateStoreSchema.safeParse({
      name: 'Lumina Lifestyle Concept Store',
      email: 'store@lumina.app',
      address: '100 Market Street',
    });
    assert.equal(withNeither.success, false);

    const samePass = updatePasswordSchema.safeParse({
      currentPassword: 'Password@1',
      newPassword: 'Password@1',
    });
    assert.equal(samePass.success, false);
  });
});
