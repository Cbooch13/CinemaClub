export function formatScore(n: number) {
  return n.toFixed(2);
}

// Determines the CSS class for a score based on its value
export function scoreClass(n: number) {
  if (n >= 8.5) return 'text-bone';
  if (n >= 6.5) return 'text-bone-dim';
  if (n >= 5) return 'text-score-mid';
  return 'text-accent';
}

// Get date as a string in the format YYYY-MM-DD in EST
export function getDateString(date: Date = new Date()): string {
  // const year = date.getFullYear();
  // const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth() is 0-indexed
  // const day = String(date.getDate()).padStart(2, '0');
  // return `${year}-${month}-${day}`;
  return new Intl.DateTimeFormat('en-US', { 
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' 
    }).format(date);
}

// Describes the heldOn date for a pick, returning a human-readable string
export function describeHeldOn(heldOn: string | null) {
  if (!heldOn) return 'Not yet watched';
  return heldOn > getDateString() ? `Scheduled ${heldOn}` : heldOn;
}