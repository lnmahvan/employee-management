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
  selectedPrefix?: string;
}

export default function Select<T extends string | number>({
  value,
  onChange,
  options,
  className = "",
  ariaLabel,
  selectedPrefix,
}: SelectProps<T>) {
  const isNumberValue = typeof value === "number";
  const hasSelectedValue =
    value !== "" && value !== null && value !== undefined;
  const selectedOption = options.find((option) => option.value === value);
  const overlayText =
    selectedPrefix && hasSelectedValue && selectedOption
      ? `${selectedPrefix}${selectedOption.label}`
      : null;

  return (
    <div className={`relative inline-grid ${className}`}>
      {/* Thẻ đo độ rộng thật của chữ hiển thị */}
      {overlayText && (
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 whitespace-nowrap py-2 pl-3 pr-9 text-sm"
        >
          {overlayText}
        </span>
      )}{" "}
      <select
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => {
          const nextValue = isNumberValue
            ? (Number(e.target.value) as T)
            : (e.target.value as T);
          onChange(nextValue);
        }}
        style={
          overlayText
            ? { color: "transparent", WebkitTextFillColor: "transparent" }
            : undefined
        }
        className="col-start-1 row-start-1 w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-9 text-sm shadow-sm outline-none focus:border-gray-400"
      >
        {options.map((option) => (
          <option
            key={String(option.value)}
            value={option.value}
            style={{ color: "#111827", WebkitTextFillColor: "#111827" }}
          >
            {option.label}
          </option>
        ))}
      </select>
      {overlayText && (
        <span className="pointer-events-none col-start-1 row-start-1 flex items-center whitespace-nowrap py-2 pl-3 pr-9 text-sm text-gray-900">
          {overlayText}
        </span>
      )}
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
