type Props = {
  message: string
  onRetry?: () => void
}

export function ErrorView({ message, onRetry }: Props) {
  return (
    <div className="state-view state-view--error">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
