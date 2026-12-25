import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import { getSiteContent } from "@/sanity/lib/fetch";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteContent();
  return {
    title: `Termeni și Condiții — ${settings.businessName}`,
    description: `Termenii și condițiile de utilizare ale site-ului ${settings.businessName}, regulile programărilor online și informații privind protecția consumatorului.`,
  };
}

export default async function TermsPage() {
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
  const phoneDisplay = formatPhoneDisplay(settings.phone);
  const anpcUrl = legal?.anpcUrl || "https://anpc.ro/";
  const salUrl = legal?.salUrl || "https://anpc.ro/ce-este-sal/";
  const solUrl = legal?.solUrl || "https://consumer-redress.ec.europa.eu/index_ro";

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
            Termeni și Condiții
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            Condițiile generale de utilizare a site-ului {settings.businessName} și de
            efectuare a programărilor online pentru servicii auto.
          </p>
        </header>

        {settings.isDemo ? (
          <div className="mt-8 rounded-lg border border-line bg-surface p-5 text-sm leading-relaxed text-ink-muted">
            Acesta este un site demonstrativ. Datele juridice și de contact de mai jos au
            rol de prezentare și sunt înlocuite cu datele reale ale atelierului la lansare.
          </div>
        ) : null}

        <div className="mt-10 space-y-10 text-base leading-relaxed text-ink">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              1. Date de identificare ale operatorului
            </h2>
            <p className="text-ink-muted">
              Site-ul este operat de <strong className="font-semibold text-ink">{legalName}</strong>
              {legal?.cui ? `, CUI/CIF ${legal.cui}` : ""}
              {legal?.regCom ? `, înregistrată la Registrul Comerțului sub nr. ${legal.regCom}` : ""}
              , cu sediul / punctul de lucru la adresa:{" "}
              <strong className="font-semibold text-ink">{headquarters}</strong>.
            </p>
            <p className="text-ink-muted">
              Contact:{" "}
              <a
                href={`tel:${settings.phone}`}
                className="tabular-data font-semibold text-ink underline underline-offset-4 hover:text-brand"
              >
                {phoneDisplay}
              </a>
              {settings.email ? (
                <>
                  {" "}
                  ·{" "}
                  <a
                    href={`mailto:${settings.email}`}
                    className="font-semibold text-ink underline underline-offset-4 hover:text-brand"
                  >
                    {settings.email}
                  </a>
                </>
              ) : null}
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              2. Programări online și cereri de ofertă
            </h2>
            <p className="text-ink-muted">
              Programarea efectuată pe site rezervă orientativ un interval de lucru în
              atelier, fără plata unui avans. Confirmarea finală a lucrării și a costului
              exact are loc după verificarea autovehiculului în atelier sau prin contact
              telefonic cu un reprezentant {settings.businessName}.
            </p>
            <p className="text-ink-muted">
              Dacă nu mai poți ajunge la ora aleasă, te rugăm să ne anunți telefonic cu cel
              puțin 2 ore înainte, menționând codul programării.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              3. Tarife și garanție
            </h2>
            <p className="text-ink-muted">
              Tarifele afișate pe site sunt prețuri orientative „de la” pentru manoperă și
              includ TVA, dacă nu se specifică altfel. Prețul final depinde de marca,
              modelul autovehiculului și starea pieselor constatate în atelier și îți este
              comunicat înainte de începerea lucrării.
            </p>
            <p className="text-ink-muted">
              Lucrările efectuate și piesele furnizate de atelier beneficiază de garanție
              legală conform legislației în vigoare (OUG nr. 140/2021 și OG nr. 21/1992
              privind protecția consumatorilor).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              4. Harta Google Maps și servicii terțe
            </h2>
            <p className="text-ink-muted">
              Secțiunea de localizare include opțiunea de a încărca o hartă interactivă
              furnizată de Google Maps (Google Ireland Limited / Google LLC). Harta{" "}
              <strong className="font-semibold text-ink">nu este încărcată automat</strong>{" "}
              la accesarea site-ului.
            </p>
            <p className="text-ink-muted">
              Prin apăsarea butonului de acceptare și încărcare a hărții, accepți
              acești Termeni și Condiții și ești de acord ca browserul tău să stabilească o
              conexiune directă cu serverele Google, ceea ce implică transmiterea adresei
              tale IP și a datelor tehnice ale conexiunii către Google. Poți retrage oricând
              acest acord folosind opțiunea „Ascunde harta” din secțiunea de locație. Mai
              multe detalii găsești în{" "}
              <Link
                href="/politica-de-confidentialitate"
                className="font-semibold text-ink underline underline-offset-4 hover:text-brand"
              >
                Politica de Confidențialitate
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              5. Proprietate intelectuală și limitarea răspunderii
            </h2>
            <p className="text-ink-muted">
              Conținutul acestui site (texte, fotografii, elemente grafice) aparține{" "}
              {legalName} sau partenerilor săi și nu poate fi preluat în scop comercial fără
              acord scris. Depunem toate eforturile ca informațiile și programul afișat să
              fie actuale, însă pot apărea modificări neprevăzute ale disponibilității
              atelierului.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              6. Protecția Consumatorului și soluționarea litigiilor
            </h2>
            <p className="text-ink-muted">
              Eventualele neînțelegeri se rezolvă pe cale amiabilă. Dacă nu ajungem la o
              soluție, te poți adresa Autorității Naționale pentru Protecția Consumatorilor
              (ANPC), procedurii de Soluționare Alternativă a Litigiilor (SAL) sau
              platformei europene de soluționare a litigiilor (SOL):
            </p>
            <ul className="space-y-2 pt-1 text-sm">
              <li>
                <a
                  href={anpcUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4 hover:text-brand"
                >
                  <span>Autoritatea Națională pentru Protecția Consumatorilor (ANPC)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={salUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4 hover:text-brand"
                >
                  <span>Soluționarea Alternativă a Litigiilor (ANPC – SAL)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={solUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4 hover:text-brand"
                >
                  <span>Soluționarea Online a Litigiilor (Platforma UE – SOL)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
