const DEFAULT_SUPER_ADMIN_EMAILS = ["yapimarketim74@gmail.com"];

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envList = (process.env.SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const allowed = envList.length > 0 ? envList : DEFAULT_SUPER_ADMIN_EMAILS;
  return allowed.includes(normalized);
}
