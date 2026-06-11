import {
  ArrowLeft01Icon,
  Book03Icon,
  CenterFocusIcon,
  Copy01Icon,
  Delete02Icon,
  Folder02Icon,
  LabelIcon,
  PackageIcon,
  PanelLeftIcon,
  PanelRightIcon,
  StarIcon,
  Tick01Icon,
} from 'hugeicons-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { type HaloColor, HaloColorPicker } from '../src';
import { DEFAULT_PALETTE } from '../src/lib/palette';
import arrowImage from './assets/arrow.svg';

const Docs = lazy(() => import('./components/Docs').then((module) => ({ default: module.Docs })));

import demoImage from './assets/demo.jpg';
import { SettingsSidebar } from './components/SettingsSidebar';

import { copyToClipboard } from './utils';

const AESTHETIC_PALETTE = [
  ...DEFAULT_PALETTE,
  '#f43f5e',
  '#fb7185',
  '#fda4af',
  '#fcd34d',
  '#bef264',
  '#86efac',
  '#6ee7b7',
  '#5eead4',
  '#67e8f9',
  '#7dd3fc',
  '#93c5fd',
  '#a5b4fc',
  '#c4b5fd',
  '#d8b4fe',
  '#f0abfc',
  '#f472b6',
  '#fb923c',
];

function getAestheticColors(count: number) {
  return AESTHETIC_PALETTE.slice(0, count);
}

export function App() {
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches,
  );

  const [color, setColor] = useState<HaloColor>();
  const currentColor = typeof color === 'string' ? color : color?.hex || '#0a84ff';

  useEffect(() => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="${currentColor}" stroke="white" stroke-width="8" /></svg>`;
    const dataUrl = `data:image/svg+xml,${encodeURIComponent(svg)}`;

    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = dataUrl;
  }, [currentColor]);

  const [size, setSize] = useState(28);
  const [gap, setGap] = useState(0);
  const [magnify, setMagnify] = useState<'none' | 'focus' | 'dock'>('focus');
  const [triggerMode, setTriggerMode] = useState<'hover' | 'click'>('click');
  const [liftOnHover, setLiftOnHover] = useState(false);

  const [morph, setMorph] = useState<boolean>(true);
  const [placement, setPlacement] = useState<'auto' | 'top' | 'bottom'>('auto');

  const [colorCount, setColorCount] = useState(19);
  const [colors, setColors] = useState(() => getAestheticColors(19));
  const [jsonInput, setJsonInput] = useState(() => JSON.stringify(getAestheticColors(19), null, 2));
  const [jsonError, setJsonError] = useState('');
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [showDocs, setShowDocs] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const togglePreview = () => {
    const next = !previewMode;
    setPreviewMode(next);
    if (next) {
      setSidebarOpen(false);
    } else if (window.matchMedia('(min-width: 1024px)').matches) {
      setSidebarOpen(true);
    }
  };

  const handleCopy = () => {
    copyToClipboard('npm install halo-color-picker');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = () => {
    const props = [
      triggerMode !== 'click' && `trigger="${triggerMode}"`,
      !morph && `morph={false}`,
      !morph && placement !== 'auto' && `placement="${placement}"`,
      size !== 28 && `swatchSize={${size}}`,
      gap !== 0 && `gap={${gap}}`,
      magnify !== 'focus' && `magnify="${magnify}"`,
      liftOnHover && `liftOnHover`,
    ].filter(Boolean);

    const isDefaultPalette =
      colorCount === 19 && jsonInput === JSON.stringify(getAestheticColors(19), null, 2);

    let code = '<HaloColorPicker';

    if (props.length === 0 && isDefaultPalette) {
      code += ' />';
    } else if (!isDefaultPalette || props.length > 2) {
      if (props.length > 0) {
        code += `\n  ${props.join('\n  ')}`;
      }
      if (!isDefaultPalette) {
        const formattedJson = jsonInput.split('\n').join('\n  ');
        code += `\n  swatches={${formattedJson}}`;
      }
      code += '\n/>';
    } else {
      code += ` ${props.join(' ')} />`;
    }

    copyToClipboard(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleCountChange = (c: number) => {
    setColorCount(c);
    const newColors = getAestheticColors(c);
    setColors(newColors);
    setJsonInput(JSON.stringify(newColors, null, 2));
    setJsonError('');
  };

  const handleReset = () => {
    setSize(28);
    setGap(0);
    setMagnify('focus');
    setTriggerMode('click');
    setLiftOnHover(false);
    setMorph(true);
    setPlacement('auto');
    setColorCount(19);
    const newColors = getAestheticColors(19);
    setColors(newColors);
    setJsonInput(JSON.stringify(newColors, null, 2));
    setJsonError('');
  };

  const handleJsonChange = (val: string) => {
    setJsonInput(val);
    try {
      const parsed = JSON.parse(val);
      if (!Array.isArray(parsed)) throw new Error('Must be an array of colors');
      if (parsed.length !== colorCount)
        throw new Error(`Array must have exactly ${colorCount} colors`);
      setColors(parsed);
      setJsonError('');
    } catch (e: unknown) {
      setJsonError(e instanceof Error ? e.message : String(e));
    }
  };

  const hasChanges =
    size !== 28 ||
    gap !== 0 ||
    magnify !== 'focus' ||
    triggerMode !== 'click' ||
    liftOnHover !== false ||
    morph !== true ||
    placement !== 'auto' ||
    colorCount !== 19 ||
    jsonInput !== JSON.stringify(getAestheticColors(19), null, 2);

  return (
    <main
      className={`min-h-dvh flex items-center justify-center p-0 lg:p-6 relative overflow-hidden ${'bg-[#000000]'} font-sans selection:bg-[#007aff]/30 duration-500`}
    >
      <a
        href="https://www.stele.so/"
        target="_blank"
        rel="noopener noreferrer"
        className="hidden lg:flex absolute ml-5 bottom-[calc(50%+355px)] left-1/2 -translate-x-[512px] text-[#86868b] text-[13px] font-mono tracking-tight transition-colors items-center gap-1.5 group z-50 hover:text-[#a0a0a5]"
      >
        Crafted for
        <span className="font-semibold text-transparent bg-clip-text bg-[linear-gradient(110deg,#f26e22,45%,#fff,55%,#f26e22)] bg-[length:250%_100%] animate-[text-shimmer_3s_infinite]">
          stele.so
        </span>
      </a>

      <div
        className={`relative w-full h-dvh rounded-none border-0 lg:w-[1024px] lg:h-[680px] lg:max-h-[calc(100dvh-3rem)] lg:rounded-[24px] lg:border shadow-[0_30px_80px_rgba(0,0,0,0.5),0_0_0_1px_rgba(0,0,0,0.1)] ${'border-[#38383a]'} backdrop-blur-[80px] bg-black/20 overflow-hidden`}
      >
        <section
          className={`absolute inset-0 z-20 flex flex-col transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] bg-[#151515] ${showDocs ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
          <header
            className={`h-12 pl-6 pr-4 border-b ${'border-[#38383a]'} flex items-center justify-between shrink-0`}
          >
            <h1 className={`text-[13px] font-semibold tracking-tight ${'text-[#ffffff]'}`}>
              Documentation
            </h1>
            <button
              type="button"
              onClick={() => setShowDocs(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-b from-[#3a3a3c] to-[#2c2c2e] ${'text-[#ffffff]'} shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.2)] text-[11px] font-medium rounded-md transition-all active:scale-95 border border-white/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]`}
              aria-label="Close Documentation"
            >
              <ArrowLeft01Icon size={13} />
              Back
            </button>
          </header>
          <div className="flex-1 p-5 sm:p-8 md:p-16 overflow-y-auto custom-scrollbar flex justify-center bg-[#151515]">
            <Suspense
              fallback={<div className={`text-[#86868b] text-[13px]`}>Loading docs...</div>}
            >
              {showDocs && <Docs />}
            </Suspense>
          </div>
        </section>

        <section
          className={`absolute inset-0 z-10 flex flex-row transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${!showDocs ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`group absolute top-3 left-3 z-50 p-1.5 rounded-md ${sidebarOpen ? 'hover:bg-white/10' : 'hover:bg-white/5'} ${'text-[#ffffff]'} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]`}
            aria-label="Toggle Sidebar"
            title="Toggle Sidebar"
          >
            <PanelLeftIcon
              size={16}
              strokeWidth={2.5}
              aria-hidden="true"
              className="opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </button>

          <SettingsSidebar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            handleCopyCode={handleCopyCode}
            codeCopied={codeCopied}
            handleReset={handleReset}
            hasChanges={hasChanges}
            size={size}
            setSize={setSize}
            gap={gap}
            setGap={setGap}
            triggerMode={triggerMode}
            setTriggerMode={setTriggerMode}
            morph={morph}
            setMorph={setMorph}
            placement={placement}
            setPlacement={setPlacement}
            magnify={magnify}
            setMagnify={setMagnify}
            liftOnHover={liftOnHover}
            setLiftOnHover={setLiftOnHover}
            colorCount={colorCount}
            handleCountChange={handleCountChange}
            jsonInput={jsonInput}
            handleJsonChange={handleJsonChange}
            jsonError={jsonError}
          />

          <div className={`flex-1 h-full flex flex-col relative bg-[#161616] z-10 overflow-hidden`}>
            <div
              className={`absolute top-0.5 z-50 flex items-center h-12 transition-all duration-500 ${sidebarOpen ? 'left-6' : 'left-12'}`}
            >
              <h1 className={`text-[13px] font-semibold tracking-tight ${'text-[#ffffff]'}`}>
                Halo Color Picker
              </h1>
            </div>

            <div className="absolute top-0 right-4 z-50 flex items-center gap-2 h-12">
              <button
                type="button"
                onClick={togglePreview}
                className={`flex items-center gap-1.5 px-3 py-1.5 ${
                  previewMode
                    ? 'bg-gradient-to-b from-[#0a84ff] to-[#0066cc] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_1px_2px_rgba(0,0,0,0.1)] border-transparent'
                    : `bg-gradient-to-b from-[#3a3a3c] to-[#2c2c2e] ${'text-[#ffffff]'} shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.2)] border-white/5`
                } text-[11px] font-medium rounded-md transition-all active:scale-95 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]`}
                aria-label="Toggle Preview Mode"
              >
                <CenterFocusIcon size={13} />
                <span className="hidden min-[440px]:inline">Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDocs(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-b from-[#3a3a3c] to-[#2c2c2e] ${'text-[#ffffff]'} shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.2)] text-[11px] font-medium rounded-md transition-all active:scale-95 border border-white/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]`}
                aria-label="Open Documentation"
              >
                <Book03Icon size={13} />
                <span>Docs</span>
              </button>
            </div>

            <div
              className={`absolute bottom-[-20px] left-[-20px] right-4 lg:right-10 h-[60%] z-0 pointer-events-none transition-opacity duration-700 will-change-opacity transform-gpu ${previewMode ? 'opacity-0' : 'opacity-100'}`}
            >
              <div
                className={`w-full h-full relative bg-cover bg-center rounded-tr-[40px] border-t border-r border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]`}
                style={{
                  backgroundImage: `url(${demoImage})`,
                }}
              >
                <div className={`absolute inset-0 rounded-tr-[40px] bg-black/10`} />

                <div
                  className={`absolute top-4 right-4 lg:top-6 lg:right-8 flex items-center p-1 lg:p-1.5 rounded-2xl border shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-3xl transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] bg-[#222222]/40 border-white/10 ${previewMode ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'}`}
                >
                  <a
                    href="https://github.com/akashtdev/halo-color-picker"
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl transition-all duration-200 active:scale-95 text-[#f5f5f7]`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="15"
                      height="15"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.113.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                    </svg>
                    <span className="text-[13px] font-semibold tracking-tight">GitHub</span>
                  </a>

                  <div className={`w-px h-5 mx-1 bg-white/20`} />

                  <a
                    href="https://www.npmjs.com/package/halo-color-picker"
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl transition-all duration-200 active:scale-95 text-[#f5f5f7]`}
                  >
                    <PackageIcon size={15} strokeWidth={2.5} className="text-[#ff5f5f]" />
                    <span className="text-[13px] font-semibold tracking-tight">npm</span>
                  </a>
                </div>
              </div>
            </div>
            {!previewMode && (
              <>
                <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#161616] via-[#161616]/80 to-transparent pointer-events-none z-10 lg:hidden" />

                <a
                  href="https://www.stele.so/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex lg:hidden absolute bottom-5 left-0 right-0 justify-center text-[#86868b] text-[13px] font-mono tracking-tight transition-colors items-center gap-1.5 group z-10 hover:text-[#a0a0a5]"
                >
                  Crafted for
                  <span className="font-semibold text-transparent bg-clip-text bg-[linear-gradient(110deg,#f26e22,45%,#fff,55%,#f26e22)] bg-[length:250%_100%] animate-[text-shimmer_3s_infinite]">
                    stele.so
                  </span>
                </a>
              </>
            )}

            <div
              className={`absolute bottom-8 left-0 w-full pl-10 pr-18 flex items-center justify-between z-20 pointer-events-none max-lg:bottom-20 max-lg:flex-col max-lg:items-start max-lg:gap-3 max-lg:px-5`}
            >
              <div
                className={`pointer-events-auto flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl border shadow-[0_4px_12px_rgba(0,0,0,0.05),0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur-3xl bg-[#222222]/40 border-white/10 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${previewMode ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'}`}
              >
                <span
                  className={`text-[12px] sm:text-[13px] font-mono tracking-tight flex items-center gap-2 ${'text-[#ffffff]'}`}
                >
                  <span className={`text-[#ff5f5f]`}>npm</span>
                  <span className={`text-[#ff5f5f]`}>install</span>
                  <span className={`text-[#c4b5fd]`}>halo-color-picker</span>
                </span>
                <div className={`w-px h-4 mx-1 bg-white/20`} />
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`transition-colors active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff] rounded-sm p-1 text-[#86868b] hover:text-white`}
                  aria-label="Copy installation command to clipboard"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <Tick01Icon
                      size={16}
                      strokeWidth={2.5}
                      className="text-[#34c759]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy01Icon size={16} strokeWidth={2.5} aria-hidden="true" />
                  )}
                </button>
              </div>

              <div
                className={`pointer-events-auto flex items-center gap-3 px-5 py-3 rounded-2xl border shadow-[0_4px_12px_rgba(0,0,0,0.05),0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur-3xl bg-[#222222]/40 border-white/10 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${previewMode ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}
              >
                <div
                  className="w-4 h-4 rounded-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
                  style={{
                    backgroundColor: currentColor,
                  }}
                />
                <span className={`text-[13px] font-mono tracking-tight mr-1 text-[#86868b]`}>
                  {currentColor.toUpperCase()}
                </span>
              </div>
            </div>

            <div
              className={`absolute z-20 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${previewMode ? 'bottom-1/2 right-1/2 translate-x-[15px] translate-y-[15px]' : 'bottom-[60%] right-4 translate-x-0 lg:right-10 translate-y-0'}`}
            >
              {!hasInteracted && (
                <div
                  className={`absolute top-[-40px] left-[20px] translate-x-0 w-max lg:top-[-45px] lg:left-[-180px] lg:translate-x-0 lg:w-auto flex items-center lg:items-start pointer-events-none transition-opacity duration-500 ${previewMode ? 'opacity-0' : 'opacity-100'} animate-in fade-in slide-out-to-top-2`}
                >
                  <img
                    src={arrowImage}
                    alt=""
                    className="block lg:hidden w-4 h-6 opacity-60 mr-3 -scale-x-100 rotate-45"
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[12px] -mt-3 lg:mt-0 font-mono tracking-tight whitespace-nowrap lg:mr-5 text-[#86868b]`}
                  >
                    click the color picker
                  </span>
                  <img
                    src={arrowImage}
                    alt=""
                    className="hidden lg:block w-5 h-8 opacity-60 -rotate-45"
                    aria-hidden="true"
                  />
                </div>
              )}

              <div
                className={`flex items-center rounded-3xl transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] border backdrop-blur-3xl ${previewMode ? 'gap-0 p-0 bg-[#222222]/0 border-[#38383a]/0 shadow-[0_20px_50px_rgba(0,0,0,0),0_0_0_1px_rgba(255,255,255,0)]' : 'gap-4 pl-2.5 pr-4 sm:gap-6 sm:pl-3 sm:pr-6 py-2.5 bg-[#222222]/95 border-[#38383a] shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.02)]'}`}
              >
                <div
                  className="relative flex items-center justify-center"
                  onPointerDown={() => setHasInteracted(true)}
                >
                  <HaloColorPicker
                    trigger={triggerMode}
                    morph={morph}
                    placement={placement}
                    defaultValue="#0a84ff"
                    onChange={setColor}
                    coreSize={28}
                    swatchSize={size}
                    gap={gap}
                    magnify={magnify}
                    swatches={colors}
                    liftOnHover={liftOnHover}
                  />
                </div>

                <div
                  className={`flex items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${previewMode ? 'max-w-0 opacity-0 gap-0' : 'max-w-[150px] sm:max-w-[270px] opacity-100 gap-4 sm:gap-5'}`}
                  aria-hidden="true"
                >
                  <button type="button" className="transition-colors opacity-40 text-[#86868b]">
                    <StarIcon size={28} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className="hidden sm:block transition-colors opacity-40 text-[#86868b]"
                  >
                    <Folder02Icon size={28} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className="hidden sm:block transition-colors opacity-40 text-[#86868b]"
                  >
                    <LabelIcon size={28} strokeWidth={2} />
                  </button>

                  <div className="w-px h-6 mx-1 sm:mx-2 bg-white/10" />

                  <button type="button" className="transition-colors opacity-40 text-[#86868b]">
                    <Delete02Icon size={28} strokeWidth={2} />
                  </button>
                  <button type="button" className="transition-colors opacity-40 text-[#86868b]">
                    <PanelRightIcon size={28} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <style>
        {`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(150, 150, 150, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(150, 150, 150, 0.5);
        }
      `}
      </style>
    </main>
  );
}
