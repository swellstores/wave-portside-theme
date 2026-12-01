import type { ReactNode } from 'react';
import { AgeGate } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// Portside's layout around every page: the age confirmation prompt (ui-kit AgeGate, Store text area age_gate) before
// the page while the theme setting "Ask shoppers to confirm their age" (age_gate) is on; otherwise the page as it is.
// It's a courtesy prompt, not age verification: the page underneath is the same for everyone, and a device that
// answered Yes isn't asked again for age_gate_days days. No goes to age_gate_leave, else shows the declined words.
// Never on the password page (site.password): it shows none of the store, and the prompt would cover the form.
type Props = { site?: SiteInfo; settings?: Record<string, string | number | boolean>; children?: ReactNode; t: Translate };

export default function Layout({ site, settings, children, t }: Props) {
  const ts = settings ?? {};
  if (ts.age_gate !== true || site?.password) return <>{children}</>;
  const age = typeof ts.age_gate_age === 'number' ? ts.age_gate_age : 21;
  return (
    <>
      <AgeGate
        site={site}
        age={age}
        days={typeof ts.age_gate_days === 'number' ? ts.age_gate_days : 30}
        leave={typeof ts.age_gate_leave === 'string' ? ts.age_gate_leave : undefined}
        labels={{
          title: t('age_gate.title', { age }),
          text: t('age_gate.text', { age }),
          confirm: t('age_gate.confirm', { age }),
          leave: t('age_gate.leave', { age }),
          declined: t('age_gate.declined', { age }),
        }}
      />
      {children}
    </>
  );
}
