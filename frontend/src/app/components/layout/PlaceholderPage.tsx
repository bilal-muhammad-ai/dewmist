import { PageHeader } from "./PageHeader"
import "./placeholder-page.css"

export type PlaceholderPageProps = {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="dm-placeholder">
      <PageHeader title={title} subtitle="یہ صفحہ جلد دستیاب ہوگا۔" />
    </section>
  )
}
