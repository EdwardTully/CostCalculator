import { unitGroups } from '../utils/units'

export default function UnitSelect({ value, onChange, includePack = false, family, label }) {
  const groups = unitGroups({ includePack }).filter((g) => !family || g.family === family)
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      {groups.map((group) => (
        <optgroup key={group.family} label={group.label}>
          {group.units.map((unit) => (
            <option key={unit.key} value={unit.key}>
              {unit.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
