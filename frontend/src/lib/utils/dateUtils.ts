export const getStartAndEndDateForPeriod = (
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom',
  customStart?: string,
  customEnd?: string,
): { start: Date; end: Date; label: string } => {
  const now = new Date();

  if (period === 'custom' && customStart && customEnd) {
    return {
      start: new Date(customStart),
      end: new Date(new Date(customEnd).setHours(23, 59, 59, 999)),
      label: `${customStart} to ${customEnd}`,
    };
  }

  if (period === 'daily') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { start, end, label: `Today (${start.toLocaleDateString()})` };
  }

  if (period === 'weekly') {
    const curr = new Date(now);
    const first = curr.getDate() - curr.getDay();
    const start = new Date(curr.setDate(first));
    start.setHours(0, 0, 0, 0);
    const end = new Date(curr.setDate(first + 6));
    end.setHours(23, 59, 59, 999);
    return { start, end, label: `This Week (${start.toLocaleDateString()} - ${end.toLocaleDateString()})` };
  }

  if (period === 'yearly') {
    const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    return { start, end, label: `Year ${now.getFullYear()}` };
  }

  // Monthly default
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return { start, end, label: `${monthNames[now.getMonth()]} ${now.getFullYear()}` };
};
