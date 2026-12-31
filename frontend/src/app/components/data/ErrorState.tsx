import { Button } from "../buttons/Button"
import "./data.css"

export function ErrorState({ message, retryLabel, onRetry }: { message: string; retryLabel: string; onRetry: () => void }) {
  return (
    <div className="dm-error">
      <p>{message}</p>
      <Button variant="outline" size="small" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  )
}
