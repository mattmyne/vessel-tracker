// Functions that turn raw telemetry values into text for display.

/**
 * Formats an angle as degrees and decimal minutes, the convention used on
 * charts and marine GPS, for example "50° 42.600′ N".
 */
function formatDegreesMinutes(
  value: number,
  degreeDigits: number,
  positive: string,
  negative: string,
): string {
  const hemisphere = value < 0 ? negative : positive

  // Work in whole thousandths of a minute so that rounding can never
  // produce "60.000′" (it carries into the degrees instead).
  const thousandthsPerDegree = 60 * 1000
  const totalThousandths = Math.round(Math.abs(value) * thousandthsPerDegree)
  const degrees = Math.floor(totalThousandths / thousandthsPerDegree)
  const minutes = (totalThousandths % thousandthsPerDegree) / 1000

  const degreesText = String(degrees).padStart(degreeDigits, '0')
  const minutesText = minutes.toFixed(3).padStart(6, '0')
  return `${degreesText}° ${minutesText}′ ${hemisphere}`
}

/** For example 50.71 → "50° 42.600′ N". */
export function formatLatitude(latitude: number): string {
  return formatDegreesMinutes(latitude, 2, 'N', 'S')
}

/** For example -1.983 → "001° 58.980′ W". */
export function formatLongitude(longitude: number): string {
  return formatDegreesMinutes(longitude, 3, 'E', 'W')
}

/** For example 8 → "8.0 kn". */
export function formatSpeed(speedKnots: number): string {
  return `${speedKnots.toFixed(1)} kn`
}

/** Three-digit heading, as used at sea. For example 90 → "090°", 359.6 → "000°". */
export function formatHeading(headingDegrees: number): string {
  const whole = ((Math.round(headingDegrees) % 360) + 360) % 360
  return `${String(whole).padStart(3, '0')}°`
}

/** For example 4000 → "4 s ago", 125000 → "2 min 5 s ago", 3780000 → "1 h 3 min ago". */
export function formatTimeSince(elapsedMs: number): string {
  // A slightly negative value can come from clock differences; treat it as zero.
  const totalSeconds = Math.floor(Math.max(0, elapsedMs) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours} h ${minutes} min ago`
  }
  if (minutes > 0) {
    return `${minutes} min ${seconds} s ago`
  }
  return `${seconds} s ago`
}
