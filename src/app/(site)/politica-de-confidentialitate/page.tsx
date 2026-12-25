import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import { getSiteContent } from "@/sanity/lib/fetch";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteContent();
  return {
    title: `Politica de Confidențialitate — ${settings.businessName}`,
    description: `Informații privind prelucrarea datelor cu caracter personal (GDPR) și utilizarea hărții Google Maps pe site-ul ${settings.businessName}.`,
  };
}

export default async function PrivacyPolicyPage() {
  const { settings } = await getSiteContent();
  const legal = settings.legal;
  const fullAddress = [
    settings.address.street,
    settings.address.area,
    [settings.address.postalCode, settings.address.city].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const legalName = legal?.legalName || settings.businessName;
  const headquarters = legal?.headquarters || fullAddress;
  const contactEmail = legal?.dpoEmail || settings.email;
  const phoneDisplay = formatPhoneDisplay(settings.phone);

  return (
    <article className="relative z-10 py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Înapoi la pagina principală</span>
        </Link>

        <header className="mt-6 border-b border-line pb-8">
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Politica de Confidențialitate
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            Cum prelucrăm datele tale cu caracter personal în conformitate cu Regulamentul
            (UE) 2016/679 (GDPR).
          </p>
        </header>

        {settings.isDemo ? (
          <div className="mt-8 rounded-lg border border-line bg-surface p-5 text-sm leading-relaxed text-ink-muted">
            Acesta este un site demonstrativ. Datele operatorului de mai jos au rol de
            prezentare și se actualizează automat din panoul de administrare pentru
            fiecare atelier.
          </div>
        ) : null}

        <div className="mt-10 space-y-10 text-base leading-relaxed text-ink">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              1. Operatorul de date
            </h2>
            <p className="text-ink-muted">
              Operatorul datelor cu caracter personal este{" "}
              <strong className="font-semibold text-ink">{legalName}</strong>
              {legal?.cui ? `, CUI/CIF ${legal.cui}` : ""}
              {legal?.regCom ? `, nr. Reg. Com. ${legal.regCom}` : ""}, cu adresa{" "}
              <strong className="font-semibold text-ink">{headquarters}</strong>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              2. Ce date colectăm și în ce scop
            </h2>
            <p className="text-ink-muted">
              Colectăm strict datele necesare pentru gestionarea programării tale în
              atelier, atunci când completezi formularul online:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-ink-muted">
              <li>numele tău, pentru identificarea programării;</li>
              <li>
                numărul de telefon, pentru confirmarea, modificarea sau clarificarea
                programării;
              </li>
              <li>
                numărul de înmatriculare al autovehiculului, pentru primirea în atelier și
                evidența lucrării;
              </li>
              <li>observațiile pe care alegi să ni le transmiți opțional.</li>
            </ul>
            <p className="text-ink-muted">
              Site-ul nu folosește cookie-uri de publicitate sau profilare comercială.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              3. Temeiul legal al prelucrării
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-ink-muted">
              <li>
                <strong className="font-semibold text-ink">
                  Demersuri precontractuale / executarea serviciului (art. 6 alin. 1 lit. b
                  GDPR):
                </strong>{" "}
                pentru înregistrarea și onorarea programărilor sau a cererilor de ofertă.
              </li>
              <li>
                <strong className="font-semibold text-ink">
                  Consimțământul tău expres (art. 6 alin. 1 lit. a GDPR):
                </strong>{" "}
                pentru încărcarea hărții interactive Google Maps din secțiunea de locație.
              </li>
              <li>
                <strong className="font-semibold text-ink">
                  Obligații legale (art. 6 alin. 1 lit. c GDPR):
                </strong>{" "}
                pentru facturare, garanție și evidențele impuse de legislația fiscală și
                auto.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              4. Harta Google Maps și transmiterea adresei IP
            </h2>
            <p className="text-ink-muted">
              Pentru a evita transmiterea datelor tale (inclusiv adresa IP) către terți
              fără acordul tău, harta Google Maps din secțiunea „Program și locație” este
              blocată implicit. Nicio cerere nu este trimisă către serverele Google înainte
              să apeși butonul de acceptare și încărcare a hărții.
            </p>
            <p className="text-ink-muted">
              După acordarea consimțământului, browserul încarcă harta direct de la Google
              Ireland Limited / Google LLC și salvează local în browser (în{" "}
              <code className="font-mono text-sm text-ink">localStorage</code>) preferința
              ta pentru a nu te întreba la fiecare vizită. Îți poți retrage consimțământul
              oricând apăsând „Ascunde harta” sub hartă sau ștergând datele site-ului din
              browser.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              5. Durata de stocare
            </h2>
            <p className="text-ink-muted">
              Datele programărilor sunt păstrate pe durata necesară prestării serviciului
              și gestionării garanției, respectiv pe termenul prevăzut de legislația
              fiscală pentru documentele financiar-contabile. Nu vindem și nu cedăm datele
              tale către terți în scopuri de marketing.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              6. Drepturile tale
            </h2>
            <p className="text-ink-muted">
              Conform GDPR, beneficiezi de dreptul de acces la date, dreptul la rectificare,
              dreptul la ștergere („dreptul de a fi uitat”), dreptul la restricționarea
              prelucrării, dreptul la portabilitatea datelor, dreptul la opoziție și
              dreptul de a-ți retrage oricând consimțământul.
            </p>
            <p className="text-ink-muted">
              Pentru exercitarea acestor drepturi ne poți contacta la{" "}
              <a
                href={`tel:${settings.phone}`}
                className="tabular-data font-semibold text-ink underline underline-offset-4 hover:text-brand"
              >
                {phoneDisplay}
              </a>
              {contactEmail ? (
                <>
                  {" "}
                  sau prin email la{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-semibold text-ink underline underline-offset-4 hover:text-brand"
                  >
                    {contactEmail}
                  </a>
                </>
              ) : null}
              . De asemenea, ai dreptul de a depune o plângere la Autoritatea Națională de
              Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP):
            </p>
            <p className="text-sm">
              <a
                href="https://www.dataprotection.ro/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4 hover:text-brand"
              >
                <span>www.dataprotection.ro (ANSPDCP)</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </p>
          </section>

          <section className="border-t border-line pt-6 text-sm text-ink-muted">
            Vezi și{" "}
            <Link
              href="/termeni-si-conditii"
              className="font-semibold text-ink underline underline-offset-4 hover:text-brand"
            >
              Termenii și Condițiile
            </Link>
            .
          </section>
        </div>
      </div>
    </article>
  );
}
