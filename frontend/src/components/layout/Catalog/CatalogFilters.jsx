
export default function CatalogFilters({ filters, onChange, onReset, brands = [], countries = [], mechanisms = [], genders = [], styles = []}) {
    return (
        <div className="bg-watch-surface border border-watch-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-lg font-bold text-watch-primary">Фильтры</h2>
                <button
                    onClick={onReset}
                    className="text-xs text-watch-danger hover:underline"
                >
                    Сбросить
                </button>
            </div>

            <FilterGroup title="Цена, ₽">
                <div className="flex gap-2">
                    <input
                        type="number"
                        placeholder="от"
                        value={filters.price_min}
                        onChange={(e) => onChange('price_min', e.target.value)}
                        className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary text-sm focus:ring-2 focus:ring-watch-accent outline-none"
                    />
                    <input
                        type="number"
                        placeholder="до"
                        value={filters.price_max}
                        onChange={(e) => onChange('price_max', e.target.value)}
                        className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary text-sm focus:ring-2 focus:ring-watch-accent outline-none"
                    />
                </div>
            </FilterGroup>

            <FilterGroup title="Бренд">
                {brands.map((b) => (
                    <Checkbox
                        key={b.id}
                        label={b.name}
                        checked={filters.brand === b.name}
                        onChange={(checked) => onChange('brand', checked ? b.name : '')}
                    />
                ))}
            </FilterGroup>

            <FilterGroup title="Пол">
                {genders.map((g) => (
                    <Checkbox
                        key={g.id}
                        label={g.name}
                        checked={filters.gender === g.name}
                        onChange={(checked) => onChange('gender', checked ? g.name : '')}
                    />
                ))}
            </FilterGroup>

            <FilterGroup title="Стиль">
                {styles.map((s) => (
                    <Checkbox
                        key={s.id}
                        label={s.name}
                        checked={filters.style === s.name}
                        onChange={(checked) => onChange('style', checked ? s.name : '')}
                    />
                ))}
            </FilterGroup>

            <FilterGroup title="Механизм">
                {mechanisms.map((m) => (
                    <Checkbox
                        key={m.id}
                        label={m.name}
                        checked={filters.mechanism === m.name}
                        onChange={(checked) => onChange('mechanism', checked ? m.name : '')}
                    />
                ))}
            </FilterGroup>

            <FilterGroup title="Страна">
                {countries.map((c) => (
                    <Checkbox
                        key={c.id}
                        label={c.name}
                        checked={filters.country === c.name}
                        onChange={(checked) => onChange('country', checked ? c.name : '')}
                    />
                ))}
            </FilterGroup>
        </div>
    );
}

function FilterGroup({ title, children }) {
    return (
        <div className="py-4 border-t border-watch-border first:border-t-0 first:pt-0">
            <h3 className="font-serif text-sm font-semibold text-watch-primary mb-3">{title}</h3>
            <div className="space-y-2">{children}</div>
        </div>
    );
}

function Checkbox({ label, checked, onChange }) {
    return (
        <label className="flex items-center gap-2 cursor-pointer text-sm text-watch-primary hover:text-watch-accent-dark transition">
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="w-4 h-4 accent-watch-accent rounded border-watch-border"
            />
            {label}
        </label>
    );
}