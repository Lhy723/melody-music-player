export const formatDuration = (durationSec: number): string => {
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    return '0:00';
  }

  const minutes = Math.floor(durationSec / 60);
  const seconds = Math.floor(durationSec % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};
