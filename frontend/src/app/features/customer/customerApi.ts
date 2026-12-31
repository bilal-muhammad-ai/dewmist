import { apiRequest } from "../../api/client"
import { getStoredToken } from "../../auth/session"
import type { Customer, CustomerFormValues, CustomerListQuery, CustomerListResponse } from "./types"

function token() {
  return getStoredToken()
}

function toQuery(query: CustomerListQuery) {
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.status) params.set("status", query.status)
  if (query.registered_from) params.set("registered_from", query.registered_from)
  if (query.registered_to) params.set("registered_to", query.registered_to)
  if (query.location) params.set("location", query.location)
  params.set("page", String(query.page))
  params.set("page_size", String(query.page_size))
  return params.toString()
}

function toPayload(values: CustomerFormValues) {
  return {
    name: values.name,
    phone_number: values.phone_number,
    street_address: values.street_address,
    ward_name: values.ward_name,
    house_number: values.house_number || null,
    status: values.status,
  }
}

export function listCustomers(query: CustomerListQuery) {
  return apiRequest<CustomerListResponse>(`/api/customers?${toQuery(query)}`, { token: token() })
}

export function getCustomer(id: number) {
  return apiRequest<Customer>(`/api/customers/${id}`, { token: token() })
}

export function createCustomer(values: CustomerFormValues) {
  return apiRequest<Customer>("/api/customers", { method: "POST", body: toPayload(values), token: token() })
}

export function updateCustomer(id: number, values: CustomerFormValues) {
  return apiRequest<Customer>(`/api/customers/${id}`, { method: "PUT", body: toPayload(values), token: token() })
}

export function deleteCustomer(id: number) {
  return apiRequest<void>(`/api/customers/${id}`, { method: "DELETE", token: token() })
}

export function bulkDeleteCustomers(ids: number[]) {
  return apiRequest<void>("/api/customers/bulk-delete", { method: "POST", body: { ids }, token: token() })
}
