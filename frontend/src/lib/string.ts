export function truncateMiddle(s: string | null | undefined, max = 36) {
    if (!s) return s;
    if (s.length <= max) return s;
    const keep = max - 4; // space for '...'
    const head = Math.floor(keep / 2);
    const tail = keep - head;
    return `${s.slice(0, head)}[..]${s.slice(-tail)}`;
}
