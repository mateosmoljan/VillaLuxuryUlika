/** Show the saved footer line. The old built-in copy had a stray dot after the year. */
export function footerCredit(raw: string, year = new Date().getFullYear()): string {
  const text = raw.trim();
  const stray = text.match(/^©\s*\d{4}\s*\.\s*(.*)$/);
  if (!stray) return text;
  const name = stray[1].trim();
  return name ? `© ${year} ${name}` : `© ${year}`;
}
