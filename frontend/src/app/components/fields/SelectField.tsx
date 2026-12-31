import { useId, type SelectHTMLAttributes } from "react"
import "./field.css"
import "./select-file.css"

export type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  error?: string
  options: { value: string; label: string }[]
}

export function SelectField({ label, error, options, id, required, ...props }: SelectFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <div className="dm-field">
      <label className="dm-field__label" htmlFor={fieldId}>
        {label}
        {required ? <span className="dm-field__required">*</span> : null}
      </label>
      <select id={fieldId} className={`dm-select ${error ? "dm-field__input--error" : ""}`} required={required} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="dm-field__error">{error}</p> : null}
    </div>
  )
}
