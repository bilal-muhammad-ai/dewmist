import { useId, type InputHTMLAttributes } from "react"
import { Icon } from "../icons/Icon"
import "./field.css"

export type CheckboxFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string
}

export function CheckboxField({
  label,
  id,
  className = "",
  disabled,
  checked,
  defaultChecked,
  ...props
}: CheckboxFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <label className={`dm-checkbox ${disabled ? "dm-checkbox--disabled" : ""} ${className}`.trim()} htmlFor={fieldId}>
      <input
        id={fieldId}
        type="checkbox"
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        {...props}
      />
      <span className="dm-checkbox__box" aria-hidden="true">
        <Icon name="check" size={14} />
      </span>
      <span>{label}</span>
    </label>
  )
}
