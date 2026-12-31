import { useState, type FormEvent } from "react"
import { Button } from "../../../components/buttons/Button"
import { SelectField } from "../../../components/fields/SelectField"
import { TextField } from "../../../components/fields/TextField"
import { customerCopy } from "../copy"
import { CUSTOMER_WARDS, type CustomerFormValues } from "../types"

export type CustomerFormProps = {
  initialValues: CustomerFormValues
  submitting: boolean
  error?: string
  onSubmit: (values: CustomerFormValues) => void
  onCancel: () => void
}

export function CustomerForm({ initialValues, submitting, error, onSubmit, onCancel }: CustomerFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerFormValues, string>>>({})

  function update<K extends keyof CustomerFormValues>(key: K, value: CustomerFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: Partial<Record<keyof CustomerFormValues, string>> = {}
    if (!values.name.trim()) nextErrors.name = customerCopy.nameRequired
    if (!values.phone_number.trim()) nextErrors.phone_number = customerCopy.phoneRequired
    if (!values.street_address.trim()) nextErrors.street_address = customerCopy.addressRequired
    if (!values.ward_name.trim()) nextErrors.ward_name = customerCopy.wardRequired
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    onSubmit(values)
  }

  return (
    <form className="dm-customer-form" onSubmit={handleSubmit}>
      <TextField label={customerCopy.fullName} value={values.name} onChange={(event) => update("name", event.target.value)} error={errors.name} required />
      <TextField label={customerCopy.phone} value={values.phone_number} onChange={(event) => update("phone_number", event.target.value)} error={errors.phone_number} required />
      <TextField label={customerCopy.address} value={values.street_address} onChange={(event) => update("street_address", event.target.value)} error={errors.street_address} required />
      <SelectField
        label={customerCopy.ward}
        value={values.ward_name}
        onChange={(event) => update("ward_name", event.target.value)}
        error={errors.ward_name}
        required
        options={[{ value: "", label: customerCopy.ward }, ...CUSTOMER_WARDS.map((ward) => ({ value: ward, label: ward }))]}
      />
      <TextField label={customerCopy.houseNumber} value={values.house_number} onChange={(event) => update("house_number", event.target.value)} />
      <SelectField
        label={customerCopy.status}
        value={values.status}
        onChange={(event) => update("status", event.target.value as CustomerFormValues["status"])}
        options={[
          { value: "active", label: customerCopy.active },
          { value: "inactive", label: customerCopy.inactive },
        ]}
      />
      {error ? <p className="dm-field__error">{error}</p> : null}
      <div className="dm-overlay__actions">
        <Button variant="outline" onClick={onCancel} disabled={submitting}>
          {customerCopy.cancel}
        </Button>
        <Button type="submit" loading={submitting}>
          {submitting ? customerCopy.saving : customerCopy.save}
        </Button>
      </div>
    </form>
  )
}
