export function hasUniversityPhoto(url: string | null | undefined): boolean {
  const path = url?.trim().split(/[?#]/, 1)[0];
  return Boolean(path && !path.endsWith("/") && !/(?:^|\/)svgs\/placeholders\//i.test(path));
}
