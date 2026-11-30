import { z } from 'zod';

export const ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

export const nameSchema = z
  .string({ error: 'Name is required' })
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must not exceed 60 characters');

export const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Please provide a valid email address'))
  .refine((val) => val.length <= 255, 'Email must not exceed 255 characters');

export const addressSchema = z
  .string({ error: 'Address is required' })
  .trim()
  .min(1, 'Address is required')
  .max(400, 'Address must not exceed 400 characters');

export const passwordSchema = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must not exceed 16 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const updatePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: 'Current password is required' })
      .min(1, 'Current password is required'),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password',
    path: ['newPassword'],
  });

export const adminCreateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
  role: z.enum(['ADMIN', 'USER', 'STORE_OWNER'], {
    error: 'Role must be ADMIN, USER, or STORE_OWNER',
  }),
});

export const bannerImageSchema = z
  .string()
  .trim()
  .max(2_000_000, 'Banner image size is too large')
  .refine(
    (val) =>
      val === '' ||
      /^https?:\/\/.+/i.test(val) ||
      val.startsWith('/images/') ||
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(val),
    'Banner image must be an http(s) URL or uploaded PNG/JPEG/WebP image'
  )
  .optional()
  .transform((val) => (val ? val : undefined));

export const adminCreateStoreSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    address: addressSchema,
    bannerImage: bannerImageSchema,
    ownerId: z.coerce.number().int().positive().optional(),
    owner: z
      .object({
        name: nameSchema,
        email: emailSchema,
        address: addressSchema,
        password: passwordSchema,
      })
      .optional(),
  })
  .refine((data) => Boolean(data.ownerId) !== Boolean(data.owner), {
    message: 'Provide either an existing ownerId or new owner details',
    path: ['ownerId'],
  });

export const ratingSchema = z.object({
  rating: z.coerce
    .number({ error: 'Rating must be a number between 1 and 5' })
    .int('Rating must be a whole number')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
});
