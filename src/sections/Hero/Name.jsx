/**
 * A word drawn one letter at a time. Each letter keeps the width it has at rest through an invisible twin, and the
 * visible one is centered over it without taking up room, so a heavier letter never pushes its neighbors.
 * @param {{ text: string, firstIndex: number, register: (index: number) => (element: HTMLElement | null) => void }} props
 *   firstIndex numbers this word's letters after the ones in the words before it
 */
const WeightedWord = ({ text, firstIndex, register }) =>
  [...text].map((character, at) => (
    <span key={`${character}-${at}`} className="inline-grid">
      <span className="invisible [grid-area:1/1]">{character}</span>
      <span ref={register(firstIndex + at)} className="flex w-0 justify-center justify-self-center transition-[font-weight] duration-300 ease-out [grid-area:1/1]">
        {character}
      </span>
    </span>
  ));

// The name is readable immediately; the pointer-driven letter weights are unchanged.
const NameLine = ({ children, className = "" }) => (
  <span className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
    <span className={`block ${className}`}>{children}</span>
  </span>
);

const FIRST = "Cristopher";
const LAST = "Cervantes.";

/**
 * My name, huge, on two lines. Screen readers get it as one plain heading, the letters are
 * only drawn for the eye.
 * @param {{ register: (index: number) => (element: HTMLElement | null) => void }} props register
 *   comes from useLetterWeights
 */
const Name = ({ register }) => (
  <h1 className="text-[clamp(3.2rem,11vw,9.5rem)] leading-[0.9] font-semibold tracking-[-0.06em]">
    <span className="sr-only">
      {FIRST} {LAST}
    </span>
    <NameLine>
      <WeightedWord text={FIRST} firstIndex={0} register={register} />
    </NameLine>
    <NameLine className="text-sunset">
      <WeightedWord text={LAST} firstIndex={FIRST.length} register={register} />
    </NameLine>
  </h1>
);

export default Name;
