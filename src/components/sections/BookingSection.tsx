"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Check, Clock, Download, Navigation, Phone, QrCode } from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";
import { Field, INPUT_CLASSES } from "@/components/ui/Field";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";
import { getBookableDates, getBucharestNow } from "@/lib/booking/hours";
import type { SlotAvailability } from "@/lib/booking/types";
import { getGoogleMapsUrl } from "@/lib/seo/maps";
import { bookingSubmissionSchema, type BookingSubmissionInput } from "@/lib/validation/booking";
import { formatPhoneDisplay, formatPhoneInput } from "@/lib/validation/phone";
import { formatLicensePlate } from "@/lib/validation/plate";
import type { HomePage, Service, SiteSettings } from "@/types/content";

interface BookingSectionProps {
  settings: SiteSettings;
  home: HomePage;
  services: Service[];
  selectedServiceId: string;
  onChangeService: (serviceId: string) => void;
}

interface BookingConfirmation {
  code: string;
  verificationToken?: string;
  kind: "slot" | "quote";
  serviceTitle: string;
  date: string | null;
  startTime: string | null;
  durationMinutes: number;
  plate: string;
  customerName: string;
}

interface SlotFetchState {
  key: string;
  slots: SlotAvailability[];
  error: string | null;
}

const emptySubscribe = () => () => {};
const getClientDateKey = () => getBucharestNow().date;
const getServerDateKey = () => "";

export function BookingSection({
  settings,
  home,
  services,
  selectedServiceId,
  onChangeService,
}: BookingSectionProps) {
  const clientDateKey = useSyncExternalStore(
    emptySubscribe,
    getClientDateKey,
    getServerDateKey,
  );

  const bookableDates = useMemo(
    () =>
      clientDateKey
        ? getBookableDates(settings.openingHours, settings.bookingDaysAhead)
        : [],
    [clientDateKey, settings.openingHours, settings.bookingDaysAhead],
  );

  const selectedService =
    services.find((item) => item.id === selectedServiceId) ?? services[0];

  const [slotFetch, setSlotFetch] = useState<SlotFetchState>({
    key: "",
    slots: [],
    error: null,
  });
  const [slotRefreshNonce, setSlotRefreshNonce] = useState(0);
  const [turnstileResetNonce, setTurnstileResetNonce] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    serviceId: string;
    data: BookingConfirmation;
  } | null>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const bookingGridRef = useRef<HTMLDivElement>(null);
  const stickyColRef = useRef<HTMLDivElement>(null);

  // Frame-locked sticky positioning for the left summary column on desktop (>= 1024px).
  // Syncs via translate3d on rAF so it never jitters in Safari alongside Lenis smooth scroll.
  useEffect(() => {
    let rafId = 0;
    let lastShift = -1;
    const TOP_OFFSET = 96;

    const updateSticky = () => {
      const grid = bookingGridRef.current;
      const col = stickyColRef.current;
      if (grid && col) {
        if (window.innerWidth >= 1024) {
          const gridRect = grid.getBoundingClientRect();
          const maxShift = Math.max(0, grid.offsetHeight - col.offsetHeight);
          const shift = Math.max(0, Math.min(maxShift, TOP_OFFSET - gridRect.top));
          if (Math.abs(shift - lastShift) > 0.05) {
            col.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
            lastShift = shift;
          }
        } else if (lastShift !== -1) {
          col.style.transform = "";
          lastShift = -1;
        }
      }
      rafId = window.requestAnimationFrame(updateSticky);
    };

    const colAtMount = stickyColRef.current;
    rafId = window.requestAnimationFrame(updateSticky);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (colAtMount) {
        colAtMount.style.transform = "";
      }
    };
  }, []);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookingSubmissionInput>({
    resolver: zodResolver(bookingSubmissionSchema),
    mode: "onTouched",
    defaultValues: {
      serviceId: selectedService?.id ?? "",
      bookingMode: selectedService?.bookingMode ?? "slot",
      date: bookableDates[0]?.date ?? "",
      startTime: "",
      customerName: "",
      phone: "",
      isForeignPlate: false,
      plate: "",
      notes: "",
      website: "",
      turnstileToken: "",
    },
  });

  const watchedDate = useWatch({ control, name: "date" });
  const watchedStartTime = useWatch({ control, name: "startTime" });
  const watchedPlate = useWatch({ control, name: "plate" });
  const watchedPhone = useWatch({ control, name: "phone" });
  const watchedIsForeignPlate = useWatch({ control, name: "isForeignPlate" });
  const activeDate = watchedDate || bookableDates[0]?.date || "";

  // Sync external service selection (from clicking "Programează" in ServicesSection)
  useEffect(() => {
    if (!selectedService) return;
    setValue("serviceId", selectedService.id, { shouldValidate: false });
    setValue("bookingMode", selectedService.bookingMode, { shouldValidate: false });
    setValue("startTime", "", { shouldValidate: false });
  }, [selectedService, setValue]);

  // Seed default date once client date is available
  useEffect(() => {
    if (!watchedDate && bookableDates[0]?.date) {
      setValue("date", bookableDates[0].date, { shouldValidate: false });
    }
  }, [watchedDate, bookableDates, setValue]);

  const activeSlotKey =
    selectedService && selectedService.bookingMode === "slot" && activeDate
      ? `${selectedService.id}|${activeDate}|${slotRefreshNonce}`
      : "";

  // Fetch available slots whenever date or service changes
  useEffect(() => {
    if (!activeSlotKey || !selectedService || !activeDate) {
      return;
    }

    const controller = new AbortController();

    fetch(
      `/api/bookings/availability?date=${encodeURIComponent(activeDate)}&serviceId=${encodeURIComponent(selectedService.id)}`,
      { signal: controller.signal },
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("Nu am putut încărca orele disponibile.");
        return res.json() as Promise<{ slots: SlotAvailability[] }>;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setSlotFetch({ key: activeSlotKey, slots: data.slots, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setSlotFetch({
          key: activeSlotKey,
          slots: [],
          error: "Nu am putut verifica orele libere. Încearcă din nou sau sună-ne.",
        });
      });

    return () => controller.abort();
  }, [activeSlotKey, selectedService, activeDate]);

  const loadingSlots = Boolean(activeSlotKey) && slotFetch.key !== activeSlotKey;
  const slots = activeSlotKey && slotFetch.key === activeSlotKey ? slotFetch.slots : [];
  const slotsError = activeSlotKey && slotFetch.key === activeSlotKey ? slotFetch.error : null;
  const activeConfirmation =
    confirmation && selectedService && confirmation.serviceId === selectedService.id
      ? confirmation.data
      : null;

  // Keep the confirmation receipt in view when the taller form collapses into the shorter receipt
  useEffect(() => {
    if (!activeConfirmation) return;
    const section = document.getElementById("programare");
    if (section) {
      if (window.__lenis) {
        window.__lenis.scrollTo(section, {
          offset: -64,
          duration: 1.0,
          easing: (t) => 1 - (1 - t) ** 4,
        });
      } else {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    confirmationRef.current?.focus({ preventScroll: true });
  }, [activeConfirmation]);

  const onSubmit = async (values: BookingSubmissionInput) => {
    setSubmitError(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
        fieldErrors?: Record<string, string>;
        booking?: BookingConfirmation;
      };

      if (!response.ok || !payload.ok || !payload.booking) {
        if (payload.fieldErrors) {
          for (const [field, message] of Object.entries(payload.fieldErrors)) {
            if (
              field === "serviceId" ||
              field === "date" ||
              field === "startTime" ||
              field === "customerName" ||
              field === "phone" ||
              field === "plate" ||
              field === "notes"
            ) {
              setError(field, { message });
            }
          }
        }
        setSubmitError(payload.error ?? "Nu am putut salva programarea. Încearcă din nou.");
        setValue("turnstileToken", "", { shouldValidate: false });
        setTurnstileResetNonce((n) => n + 1);
        return;
      }

      setConfirmation({
        serviceId: selectedService?.id ?? "",
        data: payload.booking,
      });
      setSlotRefreshNonce((n) => n + 1);
      setValue("turnstileToken", "", { shouldValidate: false });
      setTurnstileResetNonce((n) => n + 1);
    } catch {
      setSubmitError("Conexiunea a fost întreruptă. Verifică internetul sau sună-ne direct.");
      setValue("turnstileToken", "", { shouldValidate: false });
      setTurnstileResetNonce((n) => n + 1);
    }
  };

  const handleResetForNewBooking = () => {
    setConfirmation(null);
    setSubmitError(null);
    reset({
      serviceId: selectedService?.id ?? "",
      bookingMode: selectedService?.bookingMode ?? "slot",
      date: bookableDates[0]?.date ?? "",
      startTime: "",
      customerName: "",
      phone: "",
      isForeignPlate: false,
      plate: "",
      notes: "",
      website: "",
      turnstileToken: "",
    });
    setTurnstileResetNonce((n) => n + 1);
  };

  const phoneDisplay = formatPhoneDisplay(settings.phone);
  const googleMapsUrl = getGoogleMapsUrl(settings.address);
  const availableCount = slots.filter((slot) => slot.available).length;

  return (
    <section
      id="programare"
      className="relative z-10 scroll-mt-20 border-t border-line py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          ref={bookingGridRef}
          className="grid items-start gap-10 lg:grid-cols-12"
        >
          <div
            ref={stickyColRef}
            className="self-start will-change-transform lg:col-span-4"
          >
            <h2 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
              {home.bookingHeading}
            </h2>
            {home.bookingIntro ? (
              <p className="mt-3 text-base leading-relaxed text-ink-muted">
                {home.bookingIntro}
              </p>
            ) : null}

            {selectedService ? (
              <div className="mt-6 rounded-lg border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(14,17,22,0.04)]">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                  Serviciu selectat
                </p>
                <p className="font-display mt-1.5 text-lg font-bold text-ink">
                  {selectedService.title}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
                  {typeof selectedService.priceFrom === "number" ? (
                    <span className="tabular-data font-semibold text-ink">
                      de la {selectedService.priceFrom} lei
                    </span>
                  ) : (
                    <span>Estimare telefonică</span>
                  )}
                  {selectedService.bookingMode === "slot" ? (
                    <span className="tabular-data inline-flex items-center gap-1">
                      <Clock
                        className="h-3.5 w-3.5"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      ~{selectedService.durationMinutes} min
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="mt-6 text-sm text-ink-muted">
              <p>Preferi să suni direct?</p>
              <a
                href={`tel:${settings.phone}`}
                className="tabular-data mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline-offset-4 hover:underline"
              >
                <Phone
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(14,17,22,0.04)] sm:p-8 lg:col-span-8">
            {activeConfirmation ? (
              <div
                ref={confirmationRef}
                tabIndex={-1}
                role="status"
                aria-live="polite"
                className="space-y-6 focus:outline-none"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
                    <Check
                      className="h-5 w-5"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-black uppercase text-ink">
                      {activeConfirmation.kind === "slot"
                        ? "Programarea a fost înregistrată"
                        : "Cererea de ofertă a fost trimisă"}
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted">
                      {activeConfirmation.kind === "slot"
                        ? "Descarcă PDF-ul de confirmare și prezintă codul QR la sosirea în atelier."
                        : "Te sunăm în timpul programului de lucru cu estimarea și o oră liberă."}
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-line rounded border border-line bg-canvas/60 text-sm">
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted">Cod programare</dt>
                    <dd className="tabular-data text-base font-bold text-ink">
                      {activeConfirmation.code}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted">Serviciu</dt>
                    <dd className="font-semibold text-ink">
                      {activeConfirmation.serviceTitle}
                    </dd>
                  </div>
                  {activeConfirmation.kind === "slot" && activeConfirmation.date && activeConfirmation.startTime ? (
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-ink-muted">Data și ora</dt>
                      <dd className="tabular-data font-semibold text-ink">
                        {activeConfirmation.date} · {activeConfirmation.startTime} (~{activeConfirmation.durationMinutes} min)
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted">Număr înmatriculare</dt>
                    <dd className="tabular-data font-semibold text-ink">
                      {activeConfirmation.plate}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-ink-muted">Adresă atelier</dt>
                    <dd className="text-right font-medium text-ink">
                      {settings.address.street}, {settings.address.city}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-3">
                  {activeConfirmation.verificationToken ? (
                    <LinkButton
                      href={`/api/bookings/${activeConfirmation.verificationToken}/pdf`}
                      variant="brand"
                      size="md"
                    >
                      <Download
                        className="h-4 w-4"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                      <span>Descarcă PDF cu cod QR</span>
                    </LinkButton>
                  ) : null}

                  {activeConfirmation.verificationToken ? (
                    <Link
                      href={`/rezervare/${activeConfirmation.verificationToken}`}
                      className="btn-metal btn-metal-outline inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-ink/55 bg-surface px-4 py-2.5 text-sm font-semibold text-ink whitespace-nowrap"
                    >
                      <QrCode
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Pagină verificare</span>
                    </Link>
                  ) : null}

                  <LinkButton
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="inverse"
                    size="md"
                  >
                    <Navigation
                      className="h-4 w-4"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>Traseu Google Maps</span>
                  </LinkButton>

                  <Button
                    variant="outline"
                    size="md"
                    onClick={handleResetForNewBooking}
                  >
                    Altă programare
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-6"
              >
                {/* Honeypot field: hidden from users and assistive tech */}
                <div
                  aria-hidden="true"
                  className="hidden"
                >
                  <label htmlFor="booking-website">Website</label>
                  <input
                    id="booking-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    {...register("website")}
                  />
                </div>

                <Field
                  id="booking-service"
                  label="Serviciu"
                  required
                  error={errors.serviceId?.message}
                >
                  <select
                    id="booking-service"
                    className={INPUT_CLASSES}
                    aria-invalid={Boolean(errors.serviceId)}
                    value={selectedService?.id ?? ""}
                    onChange={(event) => {
                      const nextId = event.target.value;
                      onChangeService(nextId);
                    }}
                  >
                    {services.map((service) => (
                      <option
                        key={service.id}
                        value={service.id}
                      >
                        {service.title}
                        {typeof service.priceFrom === "number"
                          ? ` — de la ${service.priceFrom} lei`
                          : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                {selectedService?.bookingMode === "slot" ? (
                  <>
                    <div className="space-y-2">
                      <span className="block text-sm font-semibold text-ink">
                        Alege ziua <span className="text-ink-muted">*</span>
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Ziua programării"
                        className="flex gap-2 overflow-x-auto pb-1"
                      >
                        {bookableDates.slice(0, 10).map((item) => {
                          const isSelected = activeDate === item.date;
                          return (
                            <button
                              key={item.date}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => {
                                setValue("date", item.date, { shouldValidate: true });
                                setValue("startTime", "", { shouldValidate: false });
                              }}
                              className={`min-h-11 shrink-0 rounded border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                                isSelected
                                  ? "border-ink bg-inverse text-inverse-ink"
                                  : "border-line bg-surface text-ink hover:border-ink"
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                      {errors.date ? (
                        <p
                          role="alert"
                          className="text-sm font-medium text-danger"
                        >
                          {errors.date.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="block text-sm font-semibold text-ink">
                          Alege ora <span className="text-ink-muted">*</span>
                        </span>
                        {!loadingSlots && !slotsError ? (
                          <span className="tabular-data text-xs text-ink-muted">
                            {availableCount > 0
                              ? `${availableCount} ore libere · ${settings.bays} elevatoare`
                              : "Nicio oră liberă în această zi"}
                          </span>
                        ) : null}
                      </div>

                      {loadingSlots ? (
                        <p className="py-3 text-sm text-ink-muted">
                          Verificăm orele libere...
                        </p>
                      ) : slotsError ? (
                        <p
                          role="alert"
                          className="rounded border border-danger/30 bg-danger-surface px-3.5 py-2.5 text-sm text-danger"
                        >
                          {slotsError}
                        </p>
                      ) : slots.length === 0 ? (
                        <p className="py-2 text-sm text-ink-muted">
                          Nu mai sunt intervale disponibile în această zi. Alege altă zi.
                        </p>
                      ) : (
                        <div
                          role="radiogroup"
                          aria-label="Ora programării"
                          className="grid grid-cols-3 gap-2 sm:grid-cols-5"
                        >
                          {slots.map((slot) => {
                            const isSelected = watchedStartTime === slot.time;
                            const isLastBay =
                              slot.available &&
                              settings.bays > 1 &&
                              slot.remainingBays === 1;

                            return (
                              <button
                                key={slot.time}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={
                                  !slot.available
                                    ? `${slot.time}, ocupat`
                                    : isLastBay
                                      ? `${slot.time}, ultimul post liber`
                                      : `${slot.time}, disponibil`
                                }
                                disabled={!slot.available}
                                onClick={() =>
                                  setValue("startTime", slot.time, {
                                    shouldValidate: true,
                                  })
                                }
                                className={`flex min-h-12 flex-col items-center justify-center rounded border px-2 py-1.5 transition-colors ${
                                  !slot.available
                                    ? "cursor-not-allowed border-danger/35 bg-danger-surface text-danger/80"
                                    : isSelected
                                      ? "cursor-pointer border-ink bg-brand text-brand-foreground"
                                      : "cursor-pointer border-line bg-surface text-ink hover:border-ink"
                                }`}
                              >
                                <span
                                  className={`tabular-data text-sm font-semibold leading-tight ${
                                    !slot.available ? "line-through" : ""
                                  }`}
                                >
                                  {slot.time}
                                </span>
                                {!slot.available ? (
                                  <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-danger">
                                    Ocupat
                                  </span>
                                ) : isLastBay ? (
                                  <span
                                    className={`mt-0.5 text-[10px] font-medium leading-none ${
                                      isSelected
                                        ? "text-brand-foreground/85"
                                        : "text-ink-muted"
                                    }`}
                                  >
                                    1 post liber
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {errors.startTime ? (
                        <p
                          role="alert"
                          className="text-sm font-medium text-danger"
                        >
                          {errors.startTime.message}
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <p className="rounded border border-line bg-canvas px-4 py-3 text-sm text-ink-muted">
                    Pentru această lucrare nu e nevoie să alegi o oră fixă acum — descrie
                    pe scurt ce face mașina și te sunăm cu o estimare și un interval liber.
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Field
                      id="booking-plate"
                      label="Număr de înmatriculare"
                      required
                      hint={
                        watchedIsForeignPlate
                          ? "Introdu numărul exact (litere și cifre)."
                          : "Format RO: B 123 ABC, IF 01 XYZ sau B 012345."
                      }
                      error={errors.plate?.message}
                    >
                      <input
                        id="booking-plate"
                        type="text"
                        autoCapitalize="characters"
                        autoComplete="off"
                        placeholder={watchedIsForeignPlate ? "M AB 1234" : "B 123 ABC"}
                        aria-invalid={Boolean(errors.plate)}
                        aria-describedby={
                          errors.plate ? "booking-plate-error" : "booking-plate-hint"
                        }
                        className={`${INPUT_CLASSES} tabular-data uppercase tracking-wider font-semibold`}
                        value={watchedPlate}
                        onChange={(event) => {
                          const formatted = formatLicensePlate(
                            event.target.value,
                            Boolean(watchedIsForeignPlate),
                          );
                          setValue("plate", formatted, {
                            shouldValidate: Boolean(errors.plate),
                          });
                        }}
                        onBlur={() => {
                          setValue("plate", watchedPlate, { shouldValidate: true });
                        }}
                      />
                    </Field>

                    <label className="inline-flex min-h-8 cursor-pointer items-center gap-2 text-xs text-ink-muted select-none">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-line accent-ink"
                        checked={Boolean(watchedIsForeignPlate)}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setValue("isForeignPlate", checked, { shouldValidate: true });
                          setValue("plate", formatLicensePlate(watchedPlate, checked), {
                            shouldValidate: Boolean(watchedPlate),
                          });
                        }}
                      />
                      <span>Mașină înmatriculată în străinătate</span>
                    </label>
                  </div>

                  <Field
                    id="booking-phone"
                    label="Telefon"
                    required
                    hint="Format: 07xx xxx xxx sau +40..."
                    error={errors.phone?.message}
                  >
                    <input
                      id="booking-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0721 000 000"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "booking-phone-error" : "booking-phone-hint"
                      }
                      className={`${INPUT_CLASSES} tabular-data`}
                      value={watchedPhone}
                      onChange={(event) => {
                        const formatted = formatPhoneInput(event.target.value);
                        setValue("phone", formatted, {
                          shouldValidate: Boolean(errors.phone),
                        });
                      }}
                      onBlur={() => {
                        setValue("phone", watchedPhone, { shouldValidate: true });
                      }}
                    />
                  </Field>
                </div>

                <Field
                  id="booking-name"
                  label="Nume"
                  required
                  error={errors.customerName?.message}
                >
                  <input
                    id="booking-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Ex. Andrei Popescu"
                    aria-invalid={Boolean(errors.customerName)}
                    aria-describedby={errors.customerName ? "booking-name-error" : undefined}
                    className={INPUT_CLASSES}
                    {...register("customerName")}
                  />
                </Field>

                <Field
                  id="booking-notes"
                  label="Observații (opțional)"
                  hint="Ex. modelul mașinii, dacă aduci uleiul tău sau ce zgomot ai observat."
                  error={errors.notes?.message}
                >
                  <textarea
                    id="booking-notes"
                    rows={3}
                    placeholder="Ex. Dacia Logan 1.0 TCe, aduc uleiul și filtrul"
                    aria-invalid={Boolean(errors.notes)}
                    aria-describedby={
                      errors.notes ? "booking-notes-error" : "booking-notes-hint"
                    }
                    className={`${INPUT_CLASSES} min-h-24 resize-y`}
                    {...register("notes")}
                  />
                </Field>

                <TurnstileWidget
                  resetNonce={turnstileResetNonce}
                  onToken={(token) =>
                    setValue("turnstileToken", token, { shouldValidate: false })
                  }
                />

                {submitError ? (
                  <p
                    role="alert"
                    className="rounded border border-danger/30 bg-danger-surface px-4 py-3 text-sm font-medium text-danger"
                  >
                    {submitError}
                  </p>
                ) : null}

                <div className="space-y-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="submit"
                      variant="brand"
                      size="lg"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto sm:min-w-60"
                    >
                      {isSubmitting
                        ? "Se trimite..."
                        : selectedService?.bookingMode === "quote"
                          ? "Trimite cererea de ofertă"
                          : "Confirmă programarea"}
                    </Button>
                    <p className="text-xs text-ink-muted">
                      Fără avans. Poți anula sau muta telefonic.
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    Prin trimiterea programării confirmi că ai citit{" "}
                    <Link
                      href="/termeni-si-conditii"
                      className="font-medium text-ink underline underline-offset-4 hover:text-brand"
                    >
                      Termenii și Condițiile
                    </Link>{" "}
                    și{" "}
                    <Link
                      href="/politica-de-confidentialitate"
                      className="font-medium text-ink underline underline-offset-4 hover:text-brand"
                    >
                      Politica de Confidențialitate
                    </Link>
                    .
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
