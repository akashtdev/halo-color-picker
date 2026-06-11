import { SegmentControl } from './SegmentControl';
import { Slider } from './Slider';
import { Toggle } from './Toggle';

export interface SettingsSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  handleCopyCode: () => void;
  codeCopied: boolean;
  handleReset: () => void;
  hasChanges: boolean;
  size: number;
  setSize: (size: number) => void;
  gap: number;
  setGap: (gap: number) => void;
  triggerMode: 'hover' | 'click';
  setTriggerMode: (mode: 'hover' | 'click') => void;
  morph: boolean;
  setMorph: (morph: boolean) => void;
  placement: 'auto' | 'top' | 'bottom';
  setPlacement: (placement: 'auto' | 'top' | 'bottom') => void;
  magnify: 'none' | 'focus' | 'dock';
  setMagnify: (magnify: 'none' | 'focus' | 'dock') => void;
  liftOnHover: boolean;
  setLiftOnHover: (liftOnHover: boolean) => void;
  colorCount: number;
  handleCountChange: (count: number) => void;
  jsonInput: string;
  handleJsonChange: (val: string) => void;
  jsonError: string;
}

export function SettingsSidebar({
  sidebarOpen,
  setSidebarOpen,
  handleCopyCode,
  codeCopied,
  handleReset,
  hasChanges,
  size,
  setSize,
  gap,
  setGap,
  triggerMode,
  setTriggerMode,
  morph,
  setMorph,
  placement,
  setPlacement,
  magnify,
  setMagnify,
  liftOnHover,
  setLiftOnHover,
  colorCount,
  handleCountChange,
  jsonInput,
  handleJsonChange,
  jsonError,
}: SettingsSidebarProps) {
  return (
    <>
      <aside
        className={`h-full ${'bg-[#282828]/70'} ${sidebarOpen ? `border-r ${'border-[#38383a]'}` : 'border-r-0'} flex flex-col z-40 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] relative max-lg:absolute max-lg:inset-y-0 max-lg:left-0 max-lg:backdrop-blur-2xl max-lg:bg-[#1c1c1e]/90 ${sidebarOpen ? 'max-lg:shadow-[8px_0_40px_rgba(0,0,0,0.5)]' : ''}`}
        style={{ width: sidebarOpen ? 280 : 0, minWidth: sidebarOpen ? 280 : 0 }}
        aria-hidden={!sidebarOpen}
      >
        <div className="w-[280px] h-full flex flex-col absolute top-0 left-0">
          <header className={`h-12 flex items-center justify-between pl-12 pr-4 shrink-0 pt-1`}>
            <h2 className={`text-[13px] font-semibold tracking-tight ${'text-[#ffffff]'}`}>
              Settings
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopyCode}
                className={`text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] rounded-sm px-1 text-[#2997ff] opacity-80 hover:opacity-100 cursor-pointer`}
                aria-label="Copy as Code"
              >
                {codeCopied ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={!hasChanges}
                className={`text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] rounded-sm px-1 ${!hasChanges ? 'text-[#86868b] opacity-50 cursor-not-allowed' : 'text-[#2997ff] hover:opacity-80 cursor-pointer'}`}
                aria-label="Reset Settings"
              >
                Reset
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-5 pb-6 flex flex-col gap-6 custom-scrollbar">
            <div className="flex flex-col gap-2.5">
              <h3
                className={`text-[10px] font-semibold uppercase tracking-wider ${'text-[#86868b]'} px-1`}
              >
                Dimensions
              </h3>
              <div
                className={`p-4 rounded-xl ${'bg-white/5'} border ${'border-white/5'} shadow-sm flex flex-col gap-4`}
              >
                <Slider label="Size" min={16} max={80} value={size} onChange={setSize} />
                <div className={`h-px w-full ${'border-white/5'} border-t`} />
                <Slider label="Gap" min={0} max={32} value={gap} onChange={setGap} />
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3
                className={`text-[10px] font-semibold uppercase tracking-wider ${'text-[#86868b]'} px-1`}
              >
                Behavior
              </h3>
              <div
                className={`p-4 rounded-xl ${'bg-white/5'} border ${'border-white/5'} shadow-sm flex flex-col gap-3.5`}
              >
                <SegmentControl
                  label="Trigger"
                  options={[
                    { label: 'Click', value: 'click' },
                    { label: 'Hover', value: 'hover' },
                  ]}
                  value={triggerMode}
                  onChange={setTriggerMode}
                />

                <SegmentControl
                  label="Animation"
                  options={[
                    { label: 'Pop', value: false },
                    { label: 'Morph', value: true },
                  ]}
                  value={morph}
                  onChange={setMorph}
                />

                {!morph && (
                  <SegmentControl
                    label="Direction"
                    options={[
                      { label: 'Auto', value: 'auto' },
                      { label: 'Top', value: 'top' },
                      { label: 'Bottom', value: 'bottom' },
                    ]}
                    value={placement}
                    onChange={setPlacement}
                  />
                )}

                <SegmentControl
                  label="Focus Effect"
                  options={[
                    { label: 'None', value: 'none' },
                    { label: 'Zoom', value: 'focus' },
                    { label: 'Dock', value: 'dock' },
                  ]}
                  value={magnify}
                  onChange={setMagnify}
                />

                <div className={`h-px w-full ${'border-white/5'} border-t my-1`} />

                <Toggle
                  label="Hover Lift"
                  active={liftOnHover}
                  onClick={() => setLiftOnHover(!liftOnHover)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3
                className={`text-[10px] font-semibold uppercase tracking-wider ${'text-[#86868b]'} px-1`}
              >
                Palette
              </h3>
              <div
                className={`p-4 rounded-xl ${'bg-white/5'} border ${'border-white/5'} shadow-sm flex flex-col gap-3.5`}
              >
                <Slider
                  label="Colors"
                  min={6}
                  max={36}
                  value={colorCount}
                  onChange={handleCountChange}
                />

                <div className="flex flex-col gap-2 mt-1">
                  <label
                    htmlFor="json-input"
                    className={`text-[11px] font-medium ${'text-[#ffffff]'}`}
                  >
                    Custom JSON
                  </label>
                  <textarea
                    id="json-input"
                    value={jsonInput}
                    onChange={(e) => handleJsonChange(e.target.value)}
                    className={`w-full h-24 ${'bg-black/20'} border ${'border-white/10'} rounded-md p-2 text-[10px] font-mono ${'text-[#86868b]'} focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] resize-none`}
                    spellCheck={false}
                  />
                  {jsonError && (
                    <span className="text-[10px] text-[#ff453a] font-medium">{jsonError}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setSidebarOpen(false)}
        className={`absolute inset-0 z-30 bg-black/40 lg:hidden transition-opacity duration-500 cursor-default ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        aria-label="Close Settings"
        tabIndex={sidebarOpen ? 0 : -1}
      />
    </>
  );
}
