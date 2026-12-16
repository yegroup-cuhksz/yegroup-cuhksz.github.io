export function shenzhenDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
}

// ISO dates sort by day. A free-text time may be absent, so keep today in the schedule.
export function groupActivities<T>(
  items: T[],
  dateOf: (item: T) => string | undefined,
  today = shenzhenDate(),
) {
  const upcoming: T[] = [];
  const past: T[] = [];
  const undated: T[] = [];
  for (const item of items) {
    const date = dateOf(item);
    if (!date) undated.push(item);
    else if (date >= today) upcoming.push(item);
    else past.push(item);
  }
  upcoming.sort((a, b) => dateOf(a)!.localeCompare(dateOf(b)!));
  past.sort((a, b) => dateOf(b)!.localeCompare(dateOf(a)!));
  return { upcoming, past, undated };
}
