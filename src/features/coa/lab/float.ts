// Binary64 decimal parsing is correctly rounded by the runtime. Binary32 needs
// its own rounding step: a detour through binary64 can create a false midpoint.
export function singleWord(decimal: string): string {
  const sign = decimal.startsWith('-') ? '1' : '0'
  const magnitude = decimal.toLowerCase().replace(/^[+-]/, '')
  const [coefficient, exponent = '0'] = magnitude.split('e')
  const [integer, fraction = ''] = coefficient.split('.')
  const digits = (integer + fraction).replace(/^0+/, '')
  const zero = sign + '0'.repeat(31)
  const infinity = sign + '1'.repeat(8) + '0'.repeat(23)
  if (!digits) return zero
  const scale = Number(exponent) - fraction.length
  const order = digits.length - 1 + scale
  if (order > 38) return infinity
  if (order < -46) return zero
  const numerator = BigInt(digits) * 10n ** BigInt(Math.max(scale, 0))
  const denominator = 10n ** BigInt(Math.max(-scale, 0))
  let power = numerator.toString(2).length - denominator.toString(2).length
  if ((numerator << BigInt(Math.max(0, -power))) < (denominator << BigInt(Math.max(0, power)))) power--
  const unitPower = Math.max(power, -126) - 23
  const top = numerator << BigInt(Math.max(0, -unitPower))
  const bottom = denominator << BigInt(Math.max(0, unitPower))
  let significand = top / bottom
  const twiceRemainder = 2n * (top % bottom)
  if (twiceRemainder > bottom || (twiceRemainder === bottom && significand % 2n)) significand++
  if (significand === 1n << 24n) {
    significand >>= 1n
    power++
  }
  if (power > 127) return infinity
  const biased = significand < 1n << 23n ? 0 : Math.max(power, -126) + 127
  return sign + biased.toString(2).padStart(8, '0') + BigInt.asUintN(23, significand).toString(2).padStart(23, '0')
}
