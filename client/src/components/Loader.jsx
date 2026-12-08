export function Loader({ text = "Завантаження прогнозу погоди..." }) {
  return (
    <div className="loader-box" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true"></div>
      <span>{text}</span>
    </div>
  );
}