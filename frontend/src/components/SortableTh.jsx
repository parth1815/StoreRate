export default function SortableTh({ field, label, sortBy, order, onSort }) {
  const active = sortBy === field;
  const arrow = active ? (order === 'DESC' ? ' ▼' : ' ▲') : '';
  return (
    <th onClick={() => onSort(field)}>
      {label}
      {arrow}
    </th>
  );
}
