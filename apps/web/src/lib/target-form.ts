import {
  TARGET_DESCRIPTION_MAX_LENGTH,
  TARGET_TITLE_MAX_LENGTH,
} from '@security-check/shared';

export function validateTargetEdit(name: string, notes: string): string | null {
  const trimmedName = name.trim();
  const trimmedNotes = notes.trim();

  if (!trimmedName) {
    return 'Nazwa nie może być pusta';
  }

  if (trimmedName.length > TARGET_TITLE_MAX_LENGTH) {
    return `Nazwa może mieć maksymalnie ${TARGET_TITLE_MAX_LENGTH} znaków`;
  }

  if (trimmedNotes.length > TARGET_DESCRIPTION_MAX_LENGTH) {
    return `Notatka może mieć maksymalnie ${TARGET_DESCRIPTION_MAX_LENGTH} znaków`;
  }

  return null;
}
