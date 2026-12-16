import { describe, expect, it } from 'vitest'
import { RefDecimal } from '../src/domain/decimal'
import {
  formatDecimal,
  formatDecimalTex,
  formatFraction,
  fractionTex,
  matrixTex,
  subscript,
} from '../src/presentation/format'

const d = (value: string) => new RefDecimal(value)

describe('formato decimal', () => {
  it('usa notación fija con los decimales pedidos', () => {
    expect(formatDecimal(d('0.5'), 4)).toBe('0.5000')
    expect(formatDecimal(d('-2700.0000000001'), 2)).toBe('-2700.00')
    expect(formatDecimal(d('1').dividedBy(3), 6)).toBe('0.333333')
  })

  it('no muestra como cero un valor muy pequeño (det(H₁₀) ≈ 2.16e-53)', () => {
    expect(formatDecimal(d('2.1641792264314918690605949e-53'), 2)).toBe('2.16e-53')
  })

  it('pasa a notación científica si los decimales no alcanzan', () => {
    expect(formatDecimal(d('0.004'), 2)).toBe('4.0e-3')
    expect(formatDecimal(d('0.004'), 6)).toBe('0.004000')
  })

  it('usa notación científica para valores muy grandes', () => {
    expect(formatDecimal(d('1e20'), 2)).toBe('1.0e+20')
  })

  it('no rellena la mantisa con ceros en notación científica', () => {
    expect(formatDecimal(d('1.05e-55'), 6)).toBe('1.05e-55')
    expect(formatDecimal(d('-1.53e-55'), 6)).toBe('-1.53e-55')
    expect(formatDecimal(d('2.645503e-6'), 6)).toBe('2.645503e-6')
  })

  it('el cero se muestra como 0', () => {
    expect(formatDecimal(d('0'), 6)).toBe('0')
    expect(formatDecimal(d('-0'), 6)).toBe('0')
  })

  it('versión TeX con potencia de 10', () => {
    expect(formatDecimalTex(d('1.6534391534e-7'), 3)).toBe('1.653 \\times 10^{-7}')
    expect(formatDecimalTex(d('0.25'), 2)).toBe('0.25')
  })
})

describe('fracciones y TeX', () => {
  it('fracciones en texto', () => {
    expect(formatFraction({ numerator: 1n, denominator: 5n })).toBe('1/5')
    expect(formatFraction({ numerator: 1n, denominator: 1n })).toBe('1')
  })

  it('fracciones en TeX', () => {
    expect(fractionTex({ numerator: 1n, denominator: 6048000n })).toBe('\\frac{1}{6048000}')
    expect(fractionTex({ numerator: -3n, denominator: 4n })).toBe('-\\frac{3}{4}')
  })

  it('matriz en TeX', () => {
    expect(matrixTex([['a', 'b'], ['c', 'd']])).toBe('\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}')
  })

  it('subíndices', () => {
    expect(subscript(4)).toBe('₄')
    expect(subscript(10)).toBe('₁₀')
  })
})
