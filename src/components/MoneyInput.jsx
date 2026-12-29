import { formatMoneyInput, sanitizeMoney } from '../utils/format'

export default function MoneyInput({ value, onChange, label }) {
  return (
    <span className="money-input">
      <span className="money-symbol" aria-hidden="true">$</span>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder="0.00"
        aria-label={label}
        onChange={(e) => onChange(sanitizeMoney(e.target.value))}
        onBlur={() => onChange(formatMoneyInput(value))}
      />
    </span>
  )
}
