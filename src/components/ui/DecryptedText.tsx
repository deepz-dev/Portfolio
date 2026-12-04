import { useEffect, useRef, useState } from 'react';

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const introDelay = 280;
const stagger = 132;
const glyphDuration = 96;
const offsets = [7, 13];

// React Bits DecryptedText, adapted for a short, one-way name reveal.
export function DecryptedText({ text }: { text: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setStarted(true);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <span className="decrypted-text" data-started={started || undefined} aria-hidden="true" ref={element}>
      {Array.from(text, (letter, index) => {
        if (/\s/.test(letter)) return letter;
        const from = glyphs.indexOf(letter);
        const alternates = offsets.map(offset => glyphs[(from + index + offset) % glyphs.length]);
        const delay = introDelay + index * stagger;
        return (
          <span className="decrypted-cell" key={index}>
            <span className="decrypted-letter"
              style={{ animationDelay: `${delay + glyphDuration * alternates.length}ms` }}>{letter}</span>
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
