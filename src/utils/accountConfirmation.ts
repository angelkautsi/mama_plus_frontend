export interface AccountReviewDetail {
  label: string;
  value: string | number | null | undefined;
}

export function confirmAccountCreation(
  accountType: string,
  details: AccountReviewDetail[],
): boolean {
  const summary = details
    .map(({ label, value }) => {
      const displayValue = String(value ?? '').trim() || 'Not provided';
      return `${label}: ${displayValue}`;
    })
    .join('\n');

  return window.confirm(
    `Please review the details below before creating this ${accountType} account:\n\n` +
      `${summary}\n\n` +
      'For your security, the password is not shown here.\n\n' +
      'Create this account?',
  );
}
