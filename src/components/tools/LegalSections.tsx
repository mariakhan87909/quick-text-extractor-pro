import React from 'react';
import { Link } from 'react-router-dom';
import type { LegalSection } from '@/i18n/legal';
import { bestPath, type LocaleCode } from '@/i18n/locales';

/** Renders legal-page sections (h2 + paragraph/h3/bullet/rich blocks) from copy modules. */
const LegalSections: React.FC<{ sections: LegalSection[]; locale?: LocaleCode }> = ({ sections, locale = 'en' }) => (
  <>
    {sections.map((section) => (
      <section key={section.h} className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">{section.h}</h2>
        {section.blocks.map((block, bi) => {
          if (block.h3) {
            return (
              <h3 key={bi} className="text-xl font-medium mb-3">{block.h3}</h3>
            );
          }
          if (block.ul) {
            return (
              <ul
                key={bi}
                className={block.ulPlain ? 'space-y-2 text-muted-foreground' : 'list-disc pl-6 space-y-2 text-muted-foreground'}
              >
                {block.ul.map((item, ii) => (
                  <li key={ii}>
                    {item.b && <strong>{item.b}</strong>}
                    {item.t}
                  </li>
                ))}
              </ul>
            );
          }
          if (block.parts) {
            return (
              <p key={bi} className="text-muted-foreground mb-4">
                {block.parts.map((part, pi) =>
                  part.mail ? (
                    <a key={pi} href={`mailto:${part.t}`} className="text-primary hover:underline">{part.t}</a>
                  ) : part.to ? (
                    <Link key={pi} to={part.to === '/' ? (locale === 'en' ? '/' : `/${locale}`) : bestPath(locale, part.to)} className="text-primary hover:underline">{part.t}</Link>
                  ) : (
                    <React.Fragment key={pi}>{part.t}</React.Fragment>
                  ),
                )}
              </p>
            );
          }
          return (
            <p key={bi} className="text-muted-foreground mb-4">{block.p}</p>
          );
        })}
      </section>
    ))}
  </>
);

export default LegalSections;
