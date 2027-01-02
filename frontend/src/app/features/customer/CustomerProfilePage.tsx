import { useCallback, useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { ApiError } from "../../api/client"
import { Button } from "../../components/buttons/Button"
import { ErrorState } from "../../components/data/ErrorState"
import { Modal } from "../../components/overlay/Modal"
import { navigate } from "../../navigation"
import { CustomerForm } from "./components/CustomerForm"
import { CustomerMetricCards } from "./components/CustomerMetricCards"
import { CustomerProfileHeader } from "./components/CustomerProfileHeader"
import { CustomerTabs, type CustomerProfileTab } from "./components/CustomerTabs"
import { customerCopy } from "./copy"
import { getCustomer, updateCustomer } from "./customerApi"
import type { Customer, CustomerFormValues } from "./types"
import "./customers.css"
import "./profile.css"

function parseProfileRoute(path: string) {
  const edit = path.match(/^\/customers\/(\d+)\/edit$/)
  if (edit) {
    return { id: Number(edit[1]), editing: true }
  }
  const view = path.match(/^\/customers\/(\d+)$/)
  if (view) {
    return { id: Number(view[1]), editing: false }
  }
  return null
}

function toForm(customer: Customer): CustomerFormValues {
  return {
    name: customer.name,
    phone_number: customer.phone_number,
    street_address: customer.street_address,
    ward_name: customer.ward_name,
    house_number: customer.house_number ?? "",
    status: customer.status,
  }
}

export function CustomerProfilePage({ path }: { path: string }) {
  const route = parseProfileRoute(path)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const [activeTab, setActiveTab] = useState<CustomerProfileTab>("overview")

  const customerId = route?.id

  const load = useCallback(async () => {
    if (!customerId) {
      setError(customerCopy.notFound)
      setLoading(false)
      return
    }
    setLoading(true)
    setError("")
    try {
      setCustomer(await getCustomer(customerId))
    } catch (caught) {
      setCustomer(null)
      setError(caught instanceof ApiError && caught.status === 404 ? customerCopy.notFound : customerCopy.profileLoadError)
    } finally {
      setLoading(false)
    }
  }, [customerId])

  useEffect(() => {
    setActiveTab("overview")
    setSuccess("")
    void load()
  }, [load])

  async function handleSave(values: CustomerFormValues) {
    if (!customer) {
      return
    }
    setSaving(true)
    setFormError("")
    try {
      const updated = await updateCustomer(customer.id, values)
      setCustomer(updated)
      setSuccess(customerCopy.updateSuccess)
      navigate(`/customers/${customer.id}`)
    } catch {
      setFormError(customerCopy.saveError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dm-customer-profile">
      <div className="dm-profile-toolbar">
        <Button variant="outline" icon={<ArrowRight size={16} />} onClick={() => navigate("/customers")}>
          {customerCopy.backToList}
        </Button>
      </div>
      {success ? <p className="dm-customer-success">{success}</p> : null}
      {loading ? <p className="dm-profile-loading">{customerCopy.profileLoading}</p> : null}
      {!loading && error ? (
        <ErrorState message={error} retryLabel={customerCopy.retry} onRetry={() => void load()} />
      ) : null}
      {!loading && !error && customer ? (
        <>
          <CustomerProfileHeader customer={customer} onEdit={() => navigate(`/customers/${customer.id}/edit`)} />
          <CustomerMetricCards customer={customer} />
          <CustomerTabs customer={customer} activeKey={activeTab} onChange={setActiveTab} />
        </>
      ) : null}

      <Modal
        title={customerCopy.editCustomer}
        open={Boolean(route?.editing && customer)}
        closeLabel={customerCopy.close}
        onClose={() => customer && navigate(`/customers/${customer.id}`)}
      >
        {customer ? (
          <CustomerForm
            key={customer.id}
            initialValues={toForm(customer)}
            submitting={saving}
            error={formError}
            onSubmit={(values) => void handleSave(values)}
            onCancel={() => navigate(`/customers/${customer.id}`)}
          />
        ) : null}
      </Modal>
    </div>
  )
}
