export default function StarRating({ value = 0, onChange, readOnly = false, size = 'md' }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <span className="stars">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          disabled={readOnly}
          className={`star-btn ${s <= value ? 'filled' : ''}`}
          style={size === 'lg' ? { fontSize: '1.5rem' } : undefined}
          onClick={() => onChange && onChange(s)}
          aria-label={`Rate ${s} star${s > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
