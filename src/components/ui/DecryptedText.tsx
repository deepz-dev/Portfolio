import { nameMotion } from '@/lib/heroMotion';

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const { stagger, glyph: glyphDuration } = nameMotion;
const offsets = [7, 13];

// React Bits DecryptedText, adapted for a short, one-way name reveal.
export function DecryptedText({ text }: { text: string }) {
  return (
    <span className="decrypted-text" aria-hidden="true">
      {Array.from(text, (letter, index) => {
        if (/\s/.test(letter)) return letter;
        const from = glyphs.indexOf(letter);
        const alternates = offsets.map(offset => glyphs[(from + index + offset) % glyphs.length]);
        const delay = index * stagger;
        return (
          <span className="decrypted-cell" key={index}>
            <span className="decrypted-letter"
              style={{ animationDuration: `${nameMotion.letter}ms`, animationTimingFunction: nameMotion.ease,
                animationDelay: `${delay + glyphDuration * alternates.length}ms` }}>{letter}</span>
            {alternates.map((glyph, step) => (
              <span className="decrypted-glyph" key={step}
                style={{ animationDelay: `${delay + step * glyphDuration}ms`, animationDuration: `${glyphDuration}ms` }}>
                {glyph}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}
