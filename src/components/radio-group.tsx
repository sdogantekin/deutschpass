import { useId } from "react";

export function RadioGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const name = useId();

  return (
    <fieldset className="min-w-0">
      <legend className="text-lg font-bold">{legend}</legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-12 min-w-0 items-center gap-3 rounded-xl border-2 border-line bg-card px-3 py-2 wrap-anywhere has-checked:border-link has-checked:font-bold"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="size-5 shrink-0 accent-link"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
