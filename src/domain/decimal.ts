import DecimalBase from 'decimal.js';

/** One configured Decimal for all money and quantity maths (ADR 003). */
export const Decimal = DecimalBase.clone({ precision: 28, rounding: DecimalBase.ROUND_HALF_UP });
export type Decimal = InstanceType<typeof Decimal>;
export type Numeric = Decimal | string | number;

export const dec = (value: Numeric) => new Decimal(value);
