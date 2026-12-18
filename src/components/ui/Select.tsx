"use client";

interface SelectOption<T extends string | number> {
  value: T;
  label: string;
}

interface SelectProps<T extends string | number> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  className?: string;
  ariaLabel?: string;
}

export default function Select<T extends string | number>({
  value,
  onChange,
  options,
  className = "",
  ariaLabel,
}: SelectProps<T>) {
  const isNumberValue = typeof value === "number";

  return (
    <div className={`relative inline-block ${className}`}>
      <select
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => {
          const nextValue = isNumberValue
            ? (Number(e.target.value) as T)
            : (e.target.value as T);
          onChange(nextValue);
        }}
        className="w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-9 text-sm text-gray-900 shadow-sm outline-none focus:border-gray-400"
      >
        {options.map((option) => (
          <option key={String(option.value)} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
