import { IconArrowLeft } from "@tabler/icons-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";
import { placeHref } from "@/lib/places";
import { lookupPlace } from "@/lib/resolve-place";

/**
 * Radar opened from a place (`?place=<key>`) keeps a way back to that place's forecast, above the
 * page's title. Nothing at all when the map was opened on its own.
 */
export async function BackToPlace({
  searchParams,
}: {
  searchParams: PageProps<"/map">["searchParams"];
}) {
  const params = await searchParams;
  const [place, { t }] = await Promise.all([
    typeof params.place === "string" ? lookupPlace(params.place) : null,
    getI18n(),
  ]);
  if (!place) return null;
  return (
    <Button asChild variant="ghost" size="sm" className="-mb-1 -ml-2.5 self-start">
      <Link href={placeHref(place)}>
        <IconArrowLeft aria-hidden="true" />
        {t.map.backToPlace(place.name)}
      </Link>
    </Button>
  );
}
