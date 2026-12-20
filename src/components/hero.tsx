import Image from "next/image";

import { HeroContours } from "@/components/hero-contours";
import { photo, profile } from "@/content/site";

const hasCaption = photo.coords.length > 0 || photo.place.length > 0;

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative md:flex md:h-[calc(100svh-57px)] md:flex-col"
    >
      {/* Overlay wrapper: the scrim is sized to the text block, not the viewport. */}
      <div className="md:absolute md:inset-x-0 md:top-0">
        {/* Solid white through the H1 + location line; fades over the padding. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-linear-to-b from-white from-80% to-transparent md:z-20 md:block"
        />

        <div className="site-container relative pt-12 pb-10 md:z-30 md:pt-12 md:pb-14">
          <div className="mask-rise">
            <h1 id="hero-title" className="display-hero animate-rise">
              {profile.name}
            </h1>
          </div>

          {profile.headline ? (
            <p className="mt-5 text-base text-muted-foreground sm:text-lg md:text-xl">
              {profile.headline}
            </p>
          ) : null}

          <p className="mt-2 font-mono text-xs text-muted-foreground md:mt-3 md:text-sm">
            {profile.location} · UBC Computer Science ’28
          </p>
        </div>
      </div>

      <figure className="md:flex md:min-h-0 md:flex-1 md:flex-col">
        <div className="relative md:min-h-0 md:flex-1">
          <Image
            src="/headshot.jpg"
            alt="Mattias in a black jacket standing on a rocky riverbank with forest and snow-dusted mountains behind him"
            width={2000}
            height={1333}
            sizes="100vw"
            quality={85}
            preload
            fetchPriority="high"
            className="animate-fade photo-dissolve w-full md:absolute md:inset-0 md:aspect-auto md:h-full md:object-cover md:object-bottom"
          />
          <HeroContours />
        </div>

        {hasCaption ? (
          <figcaption className="site-container flex items-center justify-between gap-4 pt-3 pb-4 font-mono text-[11px] tracking-wide text-muted-foreground sm:text-xs">
            {photo.coords ? <span>{photo.coords}</span> : null}
            {photo.place ? (
              <span className={photo.coords ? undefined : "ml-auto"}>
                {photo.place}
              </span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}
