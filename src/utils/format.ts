export function formatINR(amount: number, showDecimals = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : Number.isInteger(abs) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return `₹${formatted}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return (
    d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }) +
    ', ' +
    d.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  );
}

export function formatGpayDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
  });
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export function generateUpiRef(): string {
  const prefix = '635';
  const rest = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return `${prefix}${rest}`;
}

export function downloadDemoReceipt(params: {
  referenceId: string;
  recipientName: string;
  recipientUpiId: string;
  amount: number;
  status: string;
  sourceLabel: string;
  timestamp: string;
  note?: string;
}): void {
  const lines = [
    '========================================',
    '           UPI PAYMENT RECEIPT          ',
    '========================================',
    `Status       : ${params.status.toUpperCase()}`,
    `Amount       : ${formatINR(params.amount, true)}`,
    `To / From    : ${params.recipientName}`,
    `UPI ID       : ${params.recipientUpiId}`,
    `Paid via     : ${params.sourceLabel}`,
    `UPI Ref No.  : ${params.referenceId}`,
    `Date & Time  : ${formatDateTime(params.timestamp)}`,
    params.note ? `Note         : ${params.note}` : '',
    '========================================',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `UPI-Receipt-${params.referenceId}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function shareDemoReceipt(params: {
  recipientName: string;
  amount: number;
  referenceId: string;
  status: string;
}): Promise<'shared' | 'copied'> {
  const text = `UPI Receipt: ${params.status.toUpperCase()} payment of ${formatINR(params.amount)} to ${params.recipientName}. UPI Ref: ${params.referenceId}.`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'UPI Payment Receipt',
        text,
      });
      return 'shared';
    } catch {
      // fall through
    }
  }

  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
  }
  return 'copied';
}
