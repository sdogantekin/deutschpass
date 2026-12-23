import { ignoreSecondClick } from "../lib/double-click";

/** A checkbox with a large label below a question. */
export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      // Capture, because onChange of the box would still run otherwise.
      onClickCapture={ignoreSecondClick}
      className="mt-6 flex min-h-11 w-fit items-center gap-3 font-bold"
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-6 shrink-0 accent-link"
      />
      {label}
    </label>
  );
}
