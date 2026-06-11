export interface ToggleProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export function Toggle({ label, active, onClick }: ToggleProps) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-[11px] font-medium text-[#ffffff]`}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label={label}
        onClick={onClick}
        className={`relative w-[36px] h-[20px] rounded-full transition-colors duration-300 ease-in-out shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] ${
          active ? 'bg-[#34c759]' : 'bg-black/20'
        }`}
      >
        <span
          className={`absolute left-[2px] top-[2px] w-[16px] h-[16px] rounded-full bg-white transition-transform duration-300 ease-in-out shadow-[0_1px_3px_rgba(0,0,0,0.2),0_0_0_0.5px_rgba(0,0,0,0.05)] ${
            active ? 'translate-x-[16px]' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
