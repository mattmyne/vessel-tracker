import { describe, expect, it } from 'vitest'
import {
  formatHeading,
  formatLatitude,
  formatLongitude,
  formatSpeed,
  formatTimeSince,
} from './format'

describe('formatLatitude', () => {
  it.each([
    [50.71, '50° 42.600′ N'],
    [50.1, '50° 06.000′ N'],
    [-33.5, '33° 30.000′ S'],
    [0, '00° 00.000′ N'],
    [-0.0001, '00° 00.006′ S'],
  ])('formats %d as %s', (latitude, expected) => {
    expect(formatLatitude(latitude)).toBe(expected)
  })

  it('carries into the degrees instead of showing 60 minutes', () => {
    expect(formatLatitude(50.9999999)).toBe('51° 00.000′ N')
  })
})

describe('formatLongitude', () => {
  it.each([
    [-1.983, '001° 58.980′ W'],
    [151.2, '151° 12.000′ E'],
    [-179.5, '179° 30.000′ W'],
  ])('formats %d as %s', (longitude, expected) => {
    expect(formatLongitude(longitude)).toBe(expected)
  })
})

describe('formatSpeed', () => {
  it.each([
    [8, '8.0 kn'],
    [15.26, '15.3 kn'],
    [0, '0.0 kn'],
  ])('formats %d as %s', (speed, expected) => {
    expect(formatSpeed(speed)).toBe(expected)
  })
})

describe('formatHeading', () => {
  it.each([
    [0, '000°'],
    [7.4, '007°'],
    [90, '090°'],
    [270.5, '271°'],
    [359.6, '000°'],
    [-10, '350°'],
  ])('formats %d as %s', (heading, expected) => {
    expect(formatHeading(heading)).toBe(expected)
  })
})

describe('formatTimeSince', () => {
  it.each([
    [0, '0 s ago'],
    [999, '0 s ago'],
    [4000, '4 s ago'],
    [59_999, '59 s ago'],
    [60_000, '1 min 0 s ago'],
    [125_000, '2 min 5 s ago'],
    [3_600_000, '1 h 0 min ago'],
    [3_780_000, '1 h 3 min ago'],
  ])('formats %d ms as %s', (elapsedMs, expected) => {
    expect(formatTimeSince(elapsedMs)).toBe(expected)
  })

  it('treats a negative time as zero', () => {
    expect(formatTimeSince(-500)).toBe('0 s ago')
  })
})
