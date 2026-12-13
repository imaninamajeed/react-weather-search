"use client";

import {
  IconAlertTriangle,
  IconArrowRight,
  IconChartLine,
  IconRadar,
  IconTemperature,
  type Icon,
} from "@tabler/icons-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { OpenSearchButton } from "@/components/dashboard/open-search-button";
import { IsobarMark } from "@/components/shared/isobar-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LanguageToggle } from "@/components/layout/preference-toggles";
import { useMessages } from "@/lib/i18n/client";
import { HeroPreview, legible } from "./hero-preview";
import { SynopticChart } from "./synoptic-chart";

// The four features, in the order and colours of the social image, each linking to where it lives.
const FEATURES: {
  id: "alerts" | "confidence" | "climate" | "radar";
  tone: string;
  icon: Icon;
  href: string;
}[] = [
  { id: "alerts", tone: "var(--advisory)", icon: IconAlertTriangle, href: "/alerts" },
  { id: "confidence", tone: "var(--brand-violet)", icon: IconChartLine, href: "/about#confidence" },
  { id: "climate", tone: "var(--brand-teal-text)", icon: IconTemperature, href: "/about#climate" },
  { id: "radar", tone: "var(--brand-magenta)", icon: IconRadar, href: "/map" },
];

/**
 * The whole welcome page, full-bleed and outside the app shell, after the social image: the wordmark,
 * the promise and the four features (a 2×2 of cards) on the left; the storm and a few of the
 * app's cards on the right, on the page's own background in either theme; `--hero-bg` is that
 * surface, which the chart's label gaps and the shade behind the text also use. On a phone it is one
 * screen (390 × 844): the features are a tighter 2×2 and the preview keeps only its sky card.
 */
export function WelcomeHero() {
  const t = useMessages();
  const text = t.welcome;
  return (
    <section
      aria-labelledby="welcome-title"
      className="relative isolate flex flex-1 flex-col justify-center overflow-hidden bg-(--hero-bg) text-foreground [--hero-bg:var(--background)]"
    >
      <div className="absolute top-4 right-4 z-10 sm:top-6 sm:right-6">
        <LanguageToggle />
      </div>
      {/* Below lg the storm sits behind the cards, which stack under the text. */}
      <SynopticChart className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-136 w-full mask-[linear-gradient(to_bottom,transparent,black_35%)] lg:inset-y-0 lg:h-full lg:mask-none" />
      {/* Keeps the text on a near-plain surface, as the social image does. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 max-lg:hidden"
        style={{
          backgroundImage:
            "radial-gradient(65% 85% at 25% 55%, color-mix(in oklch, var(--hero-bg) 85%, transparent) 45%, transparent 100%)",
        }}
      />

      <div className="grid gap-6 p-6 sm:gap-12 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center lg:gap-8 lg:px-20 lg:py-14">
        <div>
          <div className="group/brand flex items-center gap-4 sm:gap-5">
            <IsobarMark
              animated
              className="size-14 shrink-0 rounded-[22.6%] sm:size-20"
              style={{
                boxShadow:
                  "0 14px 40px -8px color-mix(in oklch, var(--brand-magenta) 55%, transparent), -10px -6px 40px -10px color-mix(in oklch, var(--brand-teal) 50%, transparent)",
              }}
            />
            <h1
              id="welcome-title"
              className="bg-linear-to-b from-foreground from-30% to-foreground/75 bg-clip-text font-heading text-6xl leading-none font-semibold tracking-[-0.035em] text-transparent sm:text-8xl"
            >
              <span className="sr-only">{text.welcomeTo}</span>Isobar
            </h1>
          </div>

          <p className="mt-5 text-2xl leading-tight font-light text-balance text-foreground/85 sm:mt-8 sm:text-4xl">
            {text.taglineStart} <br className="max-sm:hidden" />
            <span
              className="bg-linear-to-r from-(--brand-teal-text) via-(--welcome-violet) via-55% to-(--welcome-magenta) bg-clip-text font-medium text-transparent"
              style={
                {
                  "--welcome-violet": legible("var(--brand-violet)"),
                  "--welcome-magenta": legible("var(--brand-magenta)"),
                } as CSSProperties
              }
            >
              {text.taglineEnd}
            </span>
          </p>
          <p className="mt-4 max-w-xl text-muted-foreground sm:mt-5">{text.body}</p>

          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <OpenSearchButton label={text.findYourCity} />
            <Button asChild variant="outline">
              <Link href="/dashboard">
                {text.openDashboard}
                <IconArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <ul
            aria-label={text.features}
            className="mt-6 grid max-w-xl grid-cols-2 gap-2 sm:mt-10 sm:gap-3"
          >
            {FEATURES.map(({ id, tone, icon: FeatureIcon, href }) => (
              <li key={id} className="flex">
                <Link
                  href={href}
                  style={{ "--tone": tone } as CSSProperties}
                  className="group/feature flex w-full rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Card
                    size="sm"
                    className="w-full flex-row items-center gap-3 bg-card/70 px-(--card-spacing) backdrop-blur-md transition-all group-hover/feature:-translate-y-0.5 group-hover/feature:ring-(--tone)/60 motion-reduce:transition-none max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:gap-x-2 max-sm:gap-y-1.5"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklch,var(--tone)_16%,transparent)] text-[color-mix(in_oklch,var(--tone)_80%,var(--foreground))] shadow-[0_0_24px_-6px_var(--tone)] sm:size-11 sm:rounded-2xl"
                    >
                      <FeatureIcon className="size-5 sm:size-6" />
                    </span>
                    {/* On a phone the label sits beside the icon and the line under both. */}
                    <span className="min-w-0 max-sm:contents">
                      <span className="flex items-center gap-1 font-heading text-base leading-tight font-medium">
                        {text.feature[id].label}
                        <IconArrowRight
                          aria-hidden="true"
                          className="size-3.5 -translate-x-1 text-muted-foreground opacity-0 transition group-hover/feature:translate-x-0 group-hover/feature:opacity-100 group-focus-visible/feature:translate-x-0 group-focus-visible/feature:opacity-100"
                        />
                      </span>
                      <span className="mt-0.5 block text-sm text-balance text-muted-foreground max-sm:col-span-2 max-sm:mt-0 max-sm:text-xs shortest:hidden">
                        {text.feature[id].text}
                      </span>
                    </span>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* A short phone keeps the words and the four features; the preview is decoration. */}
        <HeroPreview className="mx-auto lg:mr-0 short:hidden" />
      </div>
    </section>
  );
}
