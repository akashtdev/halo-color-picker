import { useId } from 'react';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function Slider({ label, value, min, max, onChange }: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const inputId = useId();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={inputId} className={`w-[65px] text-[11px] font-medium text-[#ffffff]`}>
        {label}
      </label>
      <div className="flex-1 relative h-4 flex items-center group">
        <div
          className={`absolute w-full h-1.5 bg-black/30 rounded-full overflow-hidden shadow-inner`}
        >
          <div
            className="h-full bg-[#0a84ff] transition-all duration-150"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full h-full opacity-0 cursor-pointer z-10 focus:outline-none"
        />
        <div
          className="absolute h-[14px] w-[14px] bg-white rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.3),0_0_0_0.5px_rgba(0,0,0,0.1)] pointer-events-none transition-transform group-hover:scale-110 group-focus-within:ring-2 group-focus-within:ring-[#0a84ff] group-focus-within:ring-offset-1"
          style={{ left: `calc(${percentage}% - 7px)` }}
        />
      </div>
      <div className={`w-5 text-right text-[10px] font-mono text-[#86868b]`}>{value}</div>
    </div>
  );
}
