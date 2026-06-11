interface SegmentOption<T> {
  label: string;
  value: T;
}

export interface SegmentControlProps<T> {
  label?: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentControl<T extends string | boolean>({
  options,
  value,
  onChange,
  label,
}: SegmentControlProps<T>) {
  return (
    <fieldset className="flex flex-col gap-1.5 m-0 p-0 border-none min-w-0" aria-label={label}>
      {label && (
        <legend className={`text-[11px] font-medium text-[#ffffff] px-0 float-left w-full mb-1.5`}>
          {label}
        </legend>
      )}
      <div className={`flex bg-black/20 p-[2px] rounded-[6px] shadow-inner`}>
        {options.map((opt) => (
          <button
            type="button"
            key={String(opt.value)}
            aria-pressed={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex-1 px-2 py-1 rounded-[4px] text-[10px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] ${
              value === opt.value
                ? 'bg-[#555] text-white shadow-[0_1px_3px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.1)]'
                : 'text-[#86868b] hover:text-[#ffffff]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
