export type CustomerStatus = "active" | "inactive"

export type Customer = {
  id: number
  name: string
  phone_number: string
  street_address: string
  ward_name: string
  house_number: string | null
  status: CustomerStatus
  created_at: string
  updated_at: string
}

export type CustomerSummary = {
  total: number
  active: number
  inactive: number
}

export type CustomerListResponse = {
  items: Customer[]
  total: number
  page: number
  page_size: number
  summary: CustomerSummary
}

export type CustomerListQuery = {
  search: string
  status: "" | CustomerStatus
  registered_from: string
  registered_to: string
  location: string
  page: number
  page_size: number
}

export type CustomerFormValues = {
  name: string
  phone_number: string
  street_address: string
  ward_name: string
  house_number: string
  status: CustomerStatus
}

export const CUSTOMER_WARDS = Array.from({ length: 10 }, (_, index) => `Ward ${index + 1}`)
export const PAGE_SIZES = [10, 25, 50, 100] as const
