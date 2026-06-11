import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import typescript from 'highlight.js/lib/languages/typescript';
import {
  Copy01Icon,
  DocumentCodeIcon,
  FlashIcon,
  PaintBoardIcon,
  PuzzleIcon,
  Settings02Icon,
  Tick01Icon,
} from 'hugeicons-react';
import { useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../utils';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('tsx', typescript);
hljs.registerLanguage('bash', bash);

function CodeBlock({
  code,
  language = 'tsx',
  headerContent,
}: {
  code: string;
  language?: string;
  headerContent?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Biome false positive on component props
  useEffect(() => {
    const currentRef = codeRef.current;
    if (currentRef) {
      delete currentRef.dataset.highlighted;
      hljs.highlightElement(currentRef);
    }
  }, [code, language]);

  const copy = () => {
    copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-2xl overflow-hidden bg-[#1d1d1f] border border-white/10 my-6 shadow-[0_2px_10px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-white/5">
      <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-3 border-b border-white/10 bg-[#2d2d2f]/50 backdrop-blur-sm rounded-t-[15px]">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-wrap">
          <span className="text-[11px] font-mono text-[#a1a1a6] uppercase tracking-wider">
            {language}
          </span>
          {headerContent}
        </div>
        <button
          type="button"
          onClick={copy}
          className="text-[#a1a1a6] hover:text-white transition-colors flex items-center justify-center w-6 h-6 rounded-md hover:bg-white/10"
          aria-label="Copy code"
        >
          {copied ? <Tick01Icon size={14} /> : <Copy01Icon size={14} />}
        </button>
      </div>
      <pre className="p-5 overflow-x-auto text-[13px] leading-relaxed custom-scrollbar bg-[#1d1d1f] rounded-b-[15px]">
        <code ref={codeRef} className={`language-${language} text-[#f5f5f7] font-mono`}>
          {code}
        </code>
      </pre>
    </div>
  );
}

function PropRow({
  name,
  type,
  defaultVal,
  desc,
}: {
  name: string;
  type: string;
  defaultVal?: string;
  desc: string;
}) {
  return (
    <div className="py-5 border-b border-white/5 last:border-0 flex flex-col md:flex-row gap-2 md:gap-8">
      <div className="w-full md:w-[280px] shrink-0 flex flex-col gap-1.5 mt-0.5">
        <div className="flex items-center gap-2">
          <code className="text-[13px] font-semibold text-[#f5f5f7] bg-white/10 px-1.5 py-0.5 rounded-md">
            {name}
          </code>
        </div>
        <code className="text-[12px] text-[#ff453a] font-mono break-all leading-tight">{type}</code>
      </div>
      <div className="w-full flex flex-col gap-2 justify-start">
        <p className="text-[14px] text-[#a1a1a6] leading-relaxed">{desc}</p>
        {defaultVal && (
          <p className="text-[12px] text-[#86868b]">
            Default:{' '}
            <code className="text-[#a1a1a6] font-mono bg-white/10 px-1.5 py-0.5 rounded-md">
              {defaultVal}
            </code>
          </p>
        )}
      </div>
    </div>
  );
}

export function Docs() {
  const [pm, setPm] = useState<'bun' | 'npm' | 'yarn' | 'pnpm'>('bun');

  const pmCommands = {
    bun: 'bun add halo-color-picker',
    npm: 'npm install halo-color-picker',
    yarn: 'yarn add halo-color-picker',
    pnpm: 'pnpm add halo-color-picker',
  };

  return (
    <div className="max-w-[760px] mx-auto w-full pb-20">
      <div className="flex flex-col gap-3 mb-14 mt-6 text-center items-center">
        <h1 className="text-[32px] md:text-[40px] font-semibold tracking-tight text-[#f5f5f7] leading-tight text-balance">
          Halo Color Picker
        </h1>
        <p className="text-[17px] md:text-[19px] text-[#86868b] max-w-[500px] leading-snug text-pretty">
          A tiny, beautiful, animated radial color picker for React.
        </p>
        <div className="mt-4 max-w-[600px] bg-[#1d1d1f] border border-white/10 rounded-2xl p-5 text-left shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
          <p className="text-[14px] font-semibold text-[#f5f5f7] mb-1.5">
            Extracted from{' '}
            <a
              href="https://stele.so"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-transparent bg-clip-text bg-[linear-gradient(110deg,#f26e22,45%,#fff,55%,#f26e22)] bg-[length:250%_100%] animate-[text-shimmer_3s_infinite]"
            >
              stele.so
            </a>
          </p>
          <p className="text-[14px] leading-relaxed text-[#a1a1a6] text-pretty">
            I couldn't find a color picker with the exact radial physics and premium feel I needed
            for my spatial UI canvas. So, I reverse-engineered the best one I'd ever seen and
            open-sourced it for the community.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-14">
        <section>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#f5f5f7] mb-3 flex items-center gap-2 text-balance">
            <FlashIcon className="text-[#007aff]" size={20} /> Getting Started
          </h2>
          <p className="text-[15px] text-[#a1a1a6] mb-4 leading-relaxed text-pretty">
            Install the package using your favorite package manager. It includes zero runtime
            dependencies.
          </p>
          <CodeBlock
            language="bash"
            code={pmCommands[pm]}
            headerContent={
              <div className="flex items-center bg-black/40 p-[3px] rounded-lg shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] ring-1 ring-inset ring-white/5">
                {(['bun', 'npm', 'yarn', 'pnpm'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPm(m)}
                    className={`px-2 sm:px-3 py-1 text-[11px] font-mono rounded-[5px] transition-all duration-200 ${
                      pm === m
                        ? 'bg-[#3a3a3c] text-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] ring-1 ring-inset ring-white/10'
                        : 'text-[#86868b] hover:text-[#f5f5f7] hover:bg-white/5'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            }
          />
        </section>

        <section>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#f5f5f7] mb-3 flex items-center gap-2 text-balance">
            <PuzzleIcon className="text-[#ff3b30]" size={20} /> Quick Integration
          </h2>
          <p className="text-[15px] text-[#a1a1a6] mb-4 leading-relaxed text-pretty">
            Integrating Halo into your React application takes only a few lines of code.
          </p>
          <CodeBlock
            language="tsx"
            code={`import { useState } from 'react';
import { HaloColorPicker, type HaloColor } from 'halo-color-picker';
import 'halo-color-picker/styles.css';

export default function App() {
  const [color, setColor] = useState<HaloColor>();

  return (
    <HaloColorPicker
      defaultValue="#3b82f6"
      onChange={setColor}
    />
  );
}`}
          />
        </section>

        <section>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#f5f5f7] mb-3 flex items-center gap-2 text-balance">
            <Settings02Icon className="text-[#ff9500]" size={20} /> Controlled State
          </h2>
          <p className="text-[15px] text-[#a1a1a6] mb-4 leading-relaxed text-pretty">
            If you need to strictly control the color or the open/closed state of the picker, use
            the <code className="bg-white/10 px-1 rounded font-mono text-[13px]">value</code> and{' '}
            <code className="bg-white/10 px-1 rounded font-mono text-[13px]">open</code> props.
          </p>
          <CodeBlock
            language="tsx"
            code={`const [hexString, setHexString] = useState('#22c55e');
const [isOpen, setIsOpen] = useState(false);

return (
  <HaloColorPicker
    value={hexString}
    onChange={(color) => setHexString(color.hex)}
    open={isOpen}
    onOpenChange={setIsOpen}
  />
);`}
          />
        </section>

        <section>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#f5f5f7] mb-3 flex items-center gap-2 text-balance">
            <PaintBoardIcon className="text-[#af52de]" size={20} /> Custom Swatches
          </h2>
          <p className="text-[15px] text-[#a1a1a6] mb-4 leading-relaxed text-pretty">
            You can provide your own curated palette instead of the default spectrum. Halo
            intelligently accepts Hex, RGB(A), HSL(A) strings, or raw color objects.
          </p>
          <CodeBlock
            language="tsx"
            code={`<HaloColorPicker
  swatches={[
    '#0ea5e9',
    '#6366f1',
    '#ec4899',
    { h: 140, s: 70, l: 50 }
  ]}
/>`}
          />
        </section>

        <section>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#f5f5f7] mb-6 flex items-center gap-2 text-balance">
            <DocumentCodeIcon className="text-[#5856d6]" size={20} /> API Reference
          </h2>
          <div className="flex flex-col border-t border-white/5">
            <PropRow name="value" type="ColorInput" desc="The controlled color value." />
            <PropRow
              name="defaultValue"
              type="ColorInput"
              defaultVal="'#3b82f6'"
              desc="The initial color when uncontrolled."
            />
            <PropRow
              name="swatches"
              type="ColorInput[]"
              defaultVal="Built-in Wheel"
              desc="Array of colors to display in the radial disc."
            />
            <PropRow
              name="onChange"
              type="(color: HaloColor) => void"
              desc="Callback fired when a color is selected."
            />
            <PropRow name="open" type="boolean" desc="Controlled visibility state of the disc." />
            <PropRow
              name="defaultOpen"
              type="boolean"
              defaultVal="false"
              desc="Initial visibility state when uncontrolled."
            />
            <PropRow
              name="onOpenChange"
              type="(open: boolean) => void"
              desc="Callback fired when the disc opens or closes."
            />
            <PropRow
              name="trigger"
              type="'click' | 'hover'"
              defaultVal="'click'"
              desc="Interaction required to open the disc."
            />
            <PropRow
              name="closeOnSelect"
              type="boolean"
              defaultVal="true"
              desc="Automatically collapse the disc after selection."
            />
            <PropRow
              name="disabled"
              type="boolean"
              defaultVal="false"
              desc="Disables interaction and dims the trigger."
            />
            <PropRow
              name="coreSize"
              type="number"
              defaultVal="36"
              desc="Diameter of the center trigger button (in px)."
            />
            <PropRow
              name="swatchSize"
              type="number"
              defaultVal="30"
              desc="Diameter of each individual swatch (in px)."
            />
            <PropRow
              name="duration"
              type="number"
              defaultVal="260"
              desc="Animation duration for opening/closing (in ms)."
            />
            <PropRow
              name="glow"
              type="boolean"
              defaultVal="true"
              desc="Enables a soft colored glow under the hovered swatch."
            />
            <PropRow
              name="magnify"
              type="'none' | 'focus' | 'dock'"
              defaultVal="'focus'"
              desc="Hover effect style. 'focus' enlarges the single hovered swatch, 'dock' swells the surrounding area."
            />
            <PropRow
              name="placement"
              type="'top' | 'bottom' | 'auto'"
              defaultVal="'auto'"
              desc="Origin point where the disc expands relative to the trigger."
            />
            <PropRow
              name="morph"
              type="boolean"
              defaultVal="false"
              desc="Expands the trigger into the disc center."
            />
            <PropRow
              name="liftOnHover"
              type="boolean"
              defaultVal="false"
              desc="Brings the hovered swatch to the top layer."
            />
            <PropRow
              name="gap"
              type="number"
              defaultVal="0"
              desc="Spacing between swatches. 0 allows slight overlap."
            />
          </div>
        </section>

        <section>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#f5f5f7] mb-3 flex items-center gap-2 text-balance">
            <div className="w-5 h-5 rounded-[4px] bg-gradient-to-br from-[#007aff] to-[#5856d6] shadow-sm flex items-center justify-center">
              <span className="text-[10px] font-bold text-white">H</span>
            </div>
            The HaloColor Object
          </h2>
          <p className="text-[15px] text-[#a1a1a6] mb-4 leading-relaxed text-pretty">
            When a selection is made, the{' '}
            <code className="bg-white/10 px-1 rounded font-mono text-[13px]">onChange</code>{' '}
            callback provides a comprehensive object, giving you the exact format you need instantly
            without external converters.
          </p>
          <CodeBlock
            language="typescript"
            code={`interface HaloColor {
  hex: string;
  rgb: string;
  rgba: string;
  hsl: string;
  hsla: string;
  
  r: number; g: number; b: number; a: number; 
  h: number; s: number; l: number;
}`}
          />
        </section>
      </div>
    </div>
  );
}
