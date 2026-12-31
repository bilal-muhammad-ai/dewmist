import "./data.css"

export function EmptyState({ message }: { message: string }) {
  return <div className="dm-empty">{message}</div>
}
