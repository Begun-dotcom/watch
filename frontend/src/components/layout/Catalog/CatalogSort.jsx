const OPTIONS = [
    { value: 'new', label: 'Сначала новые' },
    { value: 'price_asc', label: 'Цена: по возрастанию' },
    { value: 'price_desc', label: 'Цена: по убыванию' },
    { value: 'popular', label: 'Популярные' },
];

export default function CatalogSort({ value, onChange }) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary text-sm focus:ring-2 focus:ring-watch-accent outline-none ml-auto"
        >
            {OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
            ))}
        </select>
    );
}