import {
  TARGET_DESCRIPTION_MAX_LENGTH,
  TARGET_TITLE_MAX_LENGTH,
} from '@security-check/shared';
import { z } from 'zod';

export const createTargetSchema = z.object({
  baseUrl: z.string().trim().min(1, 'Adres jest wymagany'),
});

export const updateTargetSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Nazwa nie może być pusta')
      .max(
        TARGET_TITLE_MAX_LENGTH,
        `Nazwa może mieć maksymalnie ${TARGET_TITLE_MAX_LENGTH} znaków`,
      )
      .optional(),
    baseUrl: z.string().trim().min(1, 'Adres nie może być pusty').optional(),
    notes: z
      .string()
      .trim()
      .max(
        TARGET_DESCRIPTION_MAX_LENGTH,
        `Notatka może mieć maksymalnie ${TARGET_DESCRIPTION_MAX_LENGTH} znaków`,
      )
      .nullable()
      .optional(),
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.baseUrl !== undefined ||
      value.notes !== undefined,
    { message: 'Podaj przynajmniej jedno pole do zmiany' },
  );
