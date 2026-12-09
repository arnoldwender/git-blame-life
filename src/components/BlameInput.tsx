import { PROBLEMS } from '../data/blame';

interface BlameInputProps {
  input: string;
  setInput: (val: string) => void;
  onBlame: () => void;
  isBlaming: boolean;
}

export default function BlameInput({
  input,
  setInput,
  onBlame,
  isBlaming,
}: BlameInputProps) {
  return (
    <div className="mb-6">
      <label
        htmlFor="blame-decision-input"
        className="block text-[0.65rem] tracking-[3px] text-[#e085ff] mb-2"
      >
        WHAT DO YOU WANT TO BLAME?
      </label>
      <div className="flex gap-1.5 flex-wrap mb-3">
        {PROBLEMS.map((p, i) => (
          <button
            type="button"
            key={i}
            onClick={() => setInput(p)}
            className="text-[0.65rem] border border-blame-primary/40 bg-transparent py-1.5 px-2.5 text-[#d67eff] transition-all duration-150 cursor-pointer hover:bg-blame-primary/15 hover:text-[#f0c7ff] hover:border-blame-primary/70"
          >
            {p}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-blame-primary">
            $
          </span>
          <input
            id="blame-decision-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onBlame()}
            placeholder='git blame "my life choices"'
            className="w-full bg-blame-dark border border-blame-primary/45 text-[#e8b3ff] font-mono text-[0.85rem] py-3 pr-3 pl-8 outline-none placeholder:text-[#c774ff] focus:border-blame-primary transition-colors"
            style={{ caretColor: '#cc44ff' }}
          />
        </div>
        <button
          type="button"
          onClick={onBlame}
          disabled={isBlaming}
          className="bg-transparent border border-blame-primary text-[#e085ff] font-mono text-[0.8rem] py-3 px-5 cursor-pointer tracking-[2px] transition-all duration-200 hover:bg-blame-primary hover:text-black disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#e085ff]"
        >
          {isBlaming ? 'BLAMING...' : 'GIT BLAME'}
        </button>
      </div>
    </div>
  );
}
