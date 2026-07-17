type Props = {
  message?: string
}

export function LoadingView({ message = 'Loading…' }: Props) {
  return (
    <div className="state-view">
      <div className="spinner" aria-hidden />
      <p>{message}</p>
    </div>
  )
}
