import { useCallback, useEffect, useMemo, useState } from "react"
import { Button } from "../../components/buttons/Button"
import { BulkActionBar } from "../../components/data/BulkActionBar"
import { ColumnSelector } from "../../components/data/ColumnSelector"
import { DataTable } from "../../components/data/DataTable"
import { EmptyState } from "../../components/data/EmptyState"
import { ErrorState } from "../../components/data/ErrorState"
import { FilterChips, type FilterChip } from "../../components/data/FilterChips"
import { FilterDrawer } from "../../components/data/FilterDrawer"
import { Pagination } from "../../components/data/Pagination"
import { SavedViews } from "../../components/data/SavedViews"
import { SearchField } from "../../components/data/SearchField"
import { SummaryCard } from "../../components/data/SummaryCard"
import { SummaryCardGrid } from "../../components/data/SummaryCardGrid"
import { TableSkeleton } from "../../components/data/TableSkeleton"
import { SelectField } from "../../components/fields/SelectField"
import { TextField } from "../../components/fields/TextField"
import { Icon } from "../../components/icons/Icon"
import { PageHeader } from "../../components/layout/PageHeader"
import { ConfirmDialog } from "../../components/overlay/ConfirmDialog"
import { Modal } from "../../components/overlay/Modal"
import { SidePanel } from "../../components/overlay/SidePanel"
import { navigate } from "../../navigation"
import { CustomerDetail } from "./components/CustomerDetail"
import { CustomerForm } from "./components/CustomerForm"
import { CustomerListItem } from "./components/CustomerListItem"
import { customerColumns } from "./components/customerColumns"
import { customerCopy } from "./copy"
import {
  bulkDeleteCustomers,
  createCustomer,
  deleteCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
} from "./customerApi"
import {
  PAGE_SIZES,
  type Customer,
  type CustomerFormValues,
  type CustomerListQuery,
  type CustomerSummary,
} from "./types"
import "./customers.css"

const emptyQuery: CustomerListQuery = {
  search: "",
  status: "",
  registered_from: "",
  registered_to: "",
  location: "",
  page: 1,
  page_size: 10,
}

const emptyForm: CustomerFormValues = {
  name: "",
  phone_number: "",
  street_address: "",
  ward_name: "",
  house_number: "",
  status: "active",
}

function parseRoute(path: string) {
  if (path === "/customers/new") return { mode: "create" as const }
  const edit = path.match(/^\/customers\/(\d+)\/edit$/)
  if (edit) return { mode: "edit" as const, id: Number(edit[1]) }
  const view = path.match(/^\/customers\/(\d+)$/)
  if (view) return { mode: "view" as const, id: Number(view[1]) }
  return { mode: "list" as const }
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

export function CustomerListPage({ path }: { path: string }) {
  const route = parseRoute(path)
  const [query, setQuery] = useState<CustomerListQuery>(emptyQuery)
  const [draftFilters, setDraftFilters] = useState(emptyQuery)
  const [rows, setRows] = useState<Customer[]>([])
  const [total, setTotal] = useState(0)
  const [summary, setSummary] = useState<CustomerSummary>({ total: 0, active: 0, inactive: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const allColumns = useMemo(
    () =>
      customerColumns({
        onView: (customer) => navigate(`/customers/${customer.id}`),
        onEdit: (customer) => navigate(`/customers/${customer.id}/edit`),
        onDelete: (customer) => setPendingDelete(customer),
      }),
    [],
  )
  const [visibleColumns, setVisibleColumns] = useState(() => allColumns.map((column) => column.key))
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [formCustomer, setFormCustomer] = useState<Customer | null>(null)
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Customer | "bulk" | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const payload = await listCustomers(query)
      setRows(payload.items)
      setTotal(payload.total)
      setSummary(payload.summary)
    } catch {
      setError(customerCopy.loadError)
    } finally {
      setLoading(false)
    }
  }, [query])

  const handleSearch = useCallback((search: string) => {
    setQuery((current) => ({ ...current, search, page: 1 }))
    setSelectedIds([])
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const current = parseRoute(path)
    if (current.mode === "create") {
      setFormCustomer(null)
    }
    if ((current.mode === "view" || current.mode === "edit") && current.id) {
      void getCustomer(current.id)
        .then((customer) => {
          if (current.mode === "view") setViewCustomer(customer)
          if (current.mode === "edit") setFormCustomer(customer)
        })
        .catch(() => setError(customerCopy.loadError))
    }
    if (current.mode === "list") {
      setViewCustomer(null)
    }
  }, [path])

  const columns = useMemo(
    () => allColumns.filter((column) => visibleColumns.includes(column.key)),
    [allColumns, visibleColumns],
  )
  const selectorColumns = allColumns
    .filter((column) => column.key !== "actions")
    .map((column) => ({ key: column.key, label: column.header }))

  const chips: FilterChip[] = [
    query.status ? { key: "status", label: query.status === "active" ? customerCopy.active : customerCopy.inactive } : null,
    query.registered_from ? { key: "registered_from", label: `${customerCopy.registeredFrom}: ${query.registered_from}` } : null,
    query.registered_to ? { key: "registered_to", label: `${customerCopy.registeredTo}: ${query.registered_to}` } : null,
    query.location ? { key: "location", label: `${customerCopy.location}: ${query.location}` } : null,
  ].filter((chip): chip is FilterChip => Boolean(chip))

  function updateQuery(patch: Partial<CustomerListQuery>) {
    setQuery((current) => ({ ...current, ...patch, page: patch.page ?? 1 }))
    setSelectedIds([])
  }

  async function handleSave(values: CustomerFormValues) {
    setSaving(true)
    setFormError("")
    try {
      if (formCustomer) {
        await updateCustomer(formCustomer.id, values)
      } else {
        await createCustomer(values)
      }
      setSuccess(formCustomer ? customerCopy.updateSuccess : customerCopy.createSuccess)
      navigate("/customers")
      await load()
    } catch {
      setFormError(customerCopy.saveError)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setSaving(true)
    try {
      if (pendingDelete === "bulk") {
        await bulkDeleteCustomers(selectedIds)
      } else if (pendingDelete) {
        await deleteCustomer(pendingDelete.id)
      }
      setPendingDelete(null)
      setSelectedIds([])
      setSuccess(customerCopy.deleteSuccess)
      navigate("/customers")
      await load()
    } catch {
      setError(customerCopy.deleteError)
    } finally {
      setSaving(false)
    }
  }

  const formOpen = route.mode === "create" || route.mode === "edit"
  const viewOpen = route.mode === "view"

  return (
    <div className="dm-customer-page">
      <PageHeader
        title={customerCopy.title}
        subtitle={customerCopy.subtitle}
        action={
          <Button icon={<Icon name="plus" size={18} />} onClick={() => navigate("/customers/new")}>
            {customerCopy.addCustomer}
          </Button>
        }
      />
      {success ? <p className="dm-customer-success">{success}</p> : null}
      <SummaryCardGrid>
        <SummaryCard icon={<Icon name="customers" />} label={customerCopy.totalCustomers} value={summary.total} />
        <SummaryCard icon={<Icon name="check" variant="stroke" />} label={customerCopy.activeCustomers} value={summary.active} />
        <SummaryCard icon={<Icon name="person" />} label={customerCopy.inactiveCustomers} value={summary.inactive} />
      </SummaryCardGrid>
      <SavedViews
        views={[
          { key: "all", label: customerCopy.allCustomers },
          { key: "active", label: customerCopy.activeCustomers },
          { key: "inactive", label: customerCopy.inactiveCustomers },
        ]}
        activeKey={query.status || "all"}
        onChange={(key) => updateQuery({ status: key === "all" ? "" : (key as CustomerListQuery["status"]) })}
      />
      <div className="dm-toolbar dm-customer-toolbar">
        <SearchField value={query.search} placeholder={customerCopy.searchPlaceholder} onChange={handleSearch} />
        <Button variant="outline" icon={<Icon name="filter" size={18} />} onClick={() => { setDraftFilters(query); setFiltersOpen(true) }}>
          {customerCopy.filters}
        </Button>
        <ColumnSelector
          label={customerCopy.columns}
          columns={selectorColumns}
          visible={visibleColumns}
          onChange={(next) => setVisibleColumns(next.includes("actions") ? next : [...next, "actions"])}
        />
      </div>
      <FilterChips
        chips={chips}
        countLabel={customerCopy.activeFilters}
        onRemove={(key) => updateQuery({ [key]: "" } as Partial<CustomerListQuery>)}
      />
      {selectedIds.length > 0 ? (
        <BulkActionBar
          label={`${customerCopy.selectedCount}: ${selectedIds.length}`}
          action={
            <Button variant="danger" size="small" onClick={() => setPendingDelete("bulk")}>
              {customerCopy.bulkDelete}
            </Button>
          }
        />
      ) : null}
      {loading ? <TableSkeleton /> : null}
      {!loading && error ? <ErrorState message={error} retryLabel={customerCopy.retry} onRetry={() => void load()} /> : null}
      {!loading && !error && rows.length === 0 ? <EmptyState message={customerCopy.noCustomers} /> : null}
      {!loading && !error && rows.length > 0 ? (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            selectedIds={selectedIds}
            selectAllLabel={customerCopy.selectAll}
            selectRowLabel={(customer) => customer.name}
            onToggle={(id) => setSelectedIds((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]))}
            onToggleAll={() => setSelectedIds(selectedIds.length === rows.length ? [] : rows.map((row) => row.id))}
          />
          <div className="dm-list">
            {rows.map((customer) => (
              <CustomerListItem
                key={customer.id}
                customer={customer}
                selected={selectedIds.includes(customer.id)}
                onToggle={() => setSelectedIds((current) => (current.includes(customer.id) ? current.filter((entry) => entry !== customer.id) : [...current, customer.id]))}
                onView={() => navigate(`/customers/${customer.id}`)}
                onEdit={() => navigate(`/customers/${customer.id}/edit`)}
                onDelete={() => setPendingDelete(customer)}
              />
            ))}
          </div>
          <Pagination
            total={total}
            page={query.page}
            pageSize={query.page_size}
            pageSizes={PAGE_SIZES}
            totalLabel={customerCopy.totalRecords}
            previousLabel={customerCopy.previous}
            nextLabel={customerCopy.next}
            pageLabel={customerCopy.page}
            pageSizeLabel={customerCopy.pageSize}
            onPageChange={(page) => setQuery((current) => ({ ...current, page }))}
            onPageSizeChange={(page_size) => updateQuery({ page_size })}
          />
        </>
      ) : null}

      <FilterDrawer
        open={filtersOpen}
        title={customerCopy.filters}
        applyLabel={customerCopy.applyFilters}
        clearLabel={customerCopy.clearFilters}
        closeLabel={customerCopy.close}
        onClose={() => setFiltersOpen(false)}
        onClear={() => {
          setDraftFilters(emptyQuery)
          setQuery((current) => ({ ...emptyQuery, search: current.search, page_size: current.page_size }))
          setFiltersOpen(false)
        }}
        onApply={() => {
          setQuery((current) => ({
            ...current,
            status: draftFilters.status,
            registered_from: draftFilters.registered_from,
            registered_to: draftFilters.registered_to,
            location: draftFilters.location,
            page: 1,
          }))
          setFiltersOpen(false)
        }}
      >
        <SelectField
          label={customerCopy.status}
          value={draftFilters.status}
          onChange={(event) => setDraftFilters((current) => ({ ...current, status: event.target.value as CustomerListQuery["status"] }))}
          options={[
            { value: "", label: customerCopy.statusAll },
            { value: "active", label: customerCopy.active },
            { value: "inactive", label: customerCopy.inactive },
          ]}
        />
        <TextField label={customerCopy.registeredFrom} type="date" value={draftFilters.registered_from} onChange={(event) => setDraftFilters((current) => ({ ...current, registered_from: event.target.value }))} />
        <TextField label={customerCopy.registeredTo} type="date" value={draftFilters.registered_to} onChange={(event) => setDraftFilters((current) => ({ ...current, registered_to: event.target.value }))} />
        <TextField label={customerCopy.location} placeholder={customerCopy.locationPlaceholder} value={draftFilters.location} onChange={(event) => setDraftFilters((current) => ({ ...current, location: event.target.value }))} />
      </FilterDrawer>

      <Modal
        title={route.mode === "edit" ? customerCopy.editCustomer : customerCopy.addCustomer}
        open={formOpen}
        closeLabel={customerCopy.close}
        onClose={() => navigate("/customers")}
      >
        <CustomerForm
          key={formCustomer?.id ?? "new"}
          initialValues={formCustomer ? toForm(formCustomer) : emptyForm}
          submitting={saving}
          error={formError}
          onSubmit={(values) => void handleSave(values)}
          onCancel={() => navigate("/customers")}
        />
      </Modal>

      <SidePanel title={customerCopy.viewCustomer} open={viewOpen} closeLabel={customerCopy.close} onClose={() => navigate("/customers")}>
        {viewCustomer ? <CustomerDetail customer={viewCustomer} /> : null}
      </SidePanel>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={customerCopy.deleteTitle}
        message={pendingDelete === "bulk" ? customerCopy.bulkDeleteMessage : customerCopy.deleteMessage}
        confirmLabel={customerCopy.deleteConfirm}
        cancelLabel={customerCopy.cancel}
        loading={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
