/**
 * Two people with the same name cannot be told apart in the row with names, so
 * the second one needs a last name.
 */
export function getTakenNameError(name: string, otherNames: string[]): string | undefined {
  const value = name.trim().toLowerCase();
  if (value === '') return undefined;
  return otherNames.some((other) => other.trim().toLowerCase() === value)
    ? `${name.trim()} is already here. Add a last name.`
    : undefined;
}
