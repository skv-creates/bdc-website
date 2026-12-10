/**
 * InitiativeOverlayContent — the initiative body, shared by the standalone page
 * and the <OverlayPanel/> overlay.
 *
 * Long-form document rather than the two-up split used by the event and member
 * bodies, following Figma "home-desktop-info-overlay" (node 327:1137): title →
 * category → separator → standfirst → two text columns → cover → body →
 * feature block → checklist rows → closing CTAs.
 *
 * Two rules carried over from that frame and easy to undo by accident:
 *
 * - Every two-up row is a plain 50/50 split with the 24px grid gutter between
 *   the halves (516 + 24 + 516 on the 1056 column), not a wide editorial gap.
 *   Widening it reflows every heading in the page.
 * - Vertical rhythm is owned by the blocks, not by a gap on the wrapper: 48px
 *   between the hero and the cover on each side (96 total), then 80px above and
 *   below the feature and checklist-question rows (160 between them), 48 around
 *   the closing CTAs. Sizes below lg are halved to 48 so the page doesn't turn
 *   into whitespace on a phone.
 *
 * `detail` is optional. Initiatives without it (everything except Policy Lab
 * today) fall back to the short card copy, so adding one to the carousel never
 * requires writing long-form content first.
 */
import type { ReactNode } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { InitiativeActions } from "@/components/partner/InitiativeActions";
import { ChecklistRows } from "@/components/ui/ChecklistRows";
import type { Initiative } from "@/lib/home-content";

/** 16×8 accent block before the category — matches EventOverlayContent. */
function Accent() {
  return (
    <span
      className="h-2 w-4 shrink-0"
      style={{ background: "var(--tri-band)" }}
      aria-hidden
    />
  );
}

/**
 * `**like this**` in authored copy becomes <strong>. Отвъд бариерите
 * (737:3135, 737:3154, 737:3191) bolds one sentence in the middle of a run of
 * paragraphs and a phrase at the start of another, which a per-paragraph flag
 * cannot express. Nothing else is parsed — a link in prose goes through
 * Button, as everywhere on the site.
 */
function withEmphasis(text: string): ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

export function InitiativeOverlayContent({
  initiative,
  variant = "overlay",
}: {
  initiative: Initiative;
  /**
   * "overlay" — inside <OverlayPanel/>, which spans over the rail, so the body
   * supplies its own gutters and rail inset.
   * "page" — inside the standalone page shell, whose wrapper already applies
   * both. Repeating them there double-pads the right edge.
   */
  variant?: "overlay" | "page";
}) {
  const d = initiative.detail;
  const inPage = variant === "page";

  /**
   * Column placement per variant.
   *
   * overlay — the panel has no gutter of its own, so col 1 acts as one and
   *   every block starts at col 2. The md step is load-bearing: px-0 begins at
   *   md but the lg offset doesn't, and without it content sits flush against
   *   the panel edge (same bug fixed earlier on the event/member bodies).
   * page — the shell already applies --page-gutter, so blocks start at col 1
   *   and run the full grid. Starting at col 2 here indents everything one
   *   column past the logo.
   */
  const cols = inPage
    ? "col-span-full"
    : "col-span-full md:col-start-2 md:col-span-6 lg:col-start-2 lg:col-span-10";

  /** Two-up row: 50/50 from lg, split by the grid gutter. */
  const twoUp = "grid gap-y-8 lg:grid-cols-2 lg:gap-x-[var(--grid-gap)]";

  return (
    <div
      // The reading column stops at column 11 so the copy never runs up against
      // the pattern. It lives here rather than on the page's <main> — see the
      // note there.
      className={`bdc-grid ${inPage ? "bdc-stop-11" : "px-6 md:px-0"}`}
      style={inPage ? undefined : { paddingInlineEnd: "calc(var(--rail-w) + var(--rail-clear))" }}
    >
      {/* section-mission — title through the two intro columns. */}
      <div
        className={`${cols} flex flex-col gap-12 pb-12 ${
          inPage ? "pt-16 lg:pt-[120px]" : "pt-16 lg:pt-20"
        }`}
      >
        {/* The frames size the title box to hug its lines: 732 on Policy Lab
            (327:1150), 819 on Отвъд бариерите (737:3108), whose first line
            „Отвъд бариерите:" is 749px wide and broke into five lines under the
            old 732 cap. 819 wraps every other title exactly as before — none
            of them has a line between 732 and 819 wide. */}
        <h1 className="t-h01 max-w-[819px]">{initiative.title}</h1>

        <div className="flex items-center gap-3">
          <Accent />
          <span className="t-caption">{initiative.label}</span>
        </div>

        <div className="h-px w-full bg-border" />

        {d ? (
          <>
            <p className="t-body-lg max-w-[540px] font-bold leading-[1.1] tracking-[-1px]">
              {d.lead}
            </p>

            <div className={twoUp}>
              {d.columns.map((column, i) => (
                <div key={i} className="flex flex-col gap-5">
                  {column.map((p) => (
                    <p key={p} className="t-body">
                      {p}
                    </p>
                  ))}
                </div>
              ))}
            </div>
            {/* Wrapped so the flex column's default stretch doesn't pull the
                pill across the full width. */}
            {d.leadAction && (
              <div>
                <Button href={d.leadAction.href} variant="secondary">
                  {d.leadAction.label}
                </Button>
              </div>
            )}
          </>
        ) : (
          <p className="t-body max-w-[540px]">{initiative.text}</p>
        )}
      </div>

      {initiative.cover && (
        <div className={`${cols} py-12`}>
          {/* "initiatives-hero-image" (Figma 391:4769): one 1092×640 frame for
              every initiative page, so the pages line up however tall or wide
              the photograph dropped into it happens to be. Square on phones —
              a 1092/640 crop at a phone's width is barely 220px tall and the
              subject reads as a strip.

              Centred crop unless the initiative names a focal point: the frame
              is much wider than the photographs dropped into it, and anchoring
              every one to the top cut the people out of the shots where they
              stand low in the picture. */}
          <div className="relative aspect-square w-full overflow-hidden md:aspect-[1092/640]">
            <Image
              src={initiative.cover.src}
              alt={initiative.cover.alt}
              fill
              sizes="(max-width: 1023px) 90vw, 80vw"
              // Full-bleed photography — see the note on images.qualities in
              // next.config.ts. The site default of 75 is fine for a 60px
              // avatar and visibly soft at 1092px wide.
              quality={80}
              className="object-cover"
              style={{ objectPosition: initiative.cover.focal ?? "center" }}
            />
          </div>
        </div>
      )}

      {d && (
        <div className={`${cols} pt-12 pb-12 lg:pb-20`}>
          {/* Body copy occupies the left column only; the right stays empty, as
              in the design. */}
          <div className={twoUp}>
            <div className="flex flex-col gap-5">
              {/* Bold opening statement (737:3125). The frame draws that block
                  in body-medium, but every other initiative page sets it in
                  t-body (327:1167 is body-default), and shipping it at 24px
                  made the page read as a different template. It stays the
                  site's body size, bold where the frame is bold. */}
              {d.bodyIntro && <p className="t-body font-bold">{d.bodyIntro}</p>}
              {d.body.map((p) => (
                <p key={p} className="t-body">
                  {withEmphasis(p)}
                </p>
              ))}
            </div>
          </div>

          {/* Both CTAs sit here, straight under the body copy (Figma 351:1077)
              — they used to be split, one here and one in a closing row at the
              foot of the page. The page now ends on the checklist. */}
          {/* Partner-form buttons open the form as a side drawer; the hrefs
              stay as the no-JavaScript fallback. See InitiativeActions. */}
          {d.actions && <InitiativeActions actions={d.actions} />}

          {/* Feature — label + statement on the left, body-medium column on the
              right. body-medium is 24px/1.5 in the design system, i.e. t-body-lg.
              The right column drops 72px so its first line sits against the
              statement rather than the label above it. */}
          <div className={`${twoUp} py-12 lg:py-20`}>
            <div className="flex flex-col gap-8">
              <p className="t-body font-bold tracking-[0.05px]">{d.feature.label}</p>
              <h2 className="t-h02">{d.feature.heading}</h2>
            </div>

            <div className="flex flex-col gap-6 lg:pt-[72px]">
              {/* In the design the opening line and the paragraph under it are
                  one text block separated by a blank line, so the gap there
                  reads as a full 36px line rather than the 24px between the
                  paragraphs that follow. */}
              {d.feature.intro && <p className="t-body-lg pb-3 font-bold">{d.feature.intro}</p>}
              {d.feature.paragraphs.map((p) => (
                <p key={p} className="t-body-lg">
                  {withEmphasis(p)}
                </p>
              ))}

              {/* The list the paragraph above runs into (418:2276). A real
                  <ul> rather than the ruled ChecklistRows: these continue a
                  sentence, so they take the same type as the column and sit at
                  the design's 36px indent. */}
              {d.feature.bullets && (
                <ul className="t-body-lg ms-9 list-disc space-y-6">
                  {d.feature.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}

              {/* Ruled rows of the feature's own (742:3312) — the "from → to"
                  shifts on Отвъд бариерите. Same nested placement as below;
                  a separate field because that page also keeps a full-width
                  checklist of its own further down. */}
              {d.feature.rows && <ChecklistRows rows={d.feature.rows} className="pt-2" />}

              {/* Nested placement (373:4473): the rows continue the sentence
                  above them, so they stay inside this column instead of
                  breaking out to full width. */}
              {d.checklistInFeature && <ChecklistRows rows={d.checklist} className="pt-2" />}
            </div>
          </div>

          {/* Checklist question — left column only, right intentionally empty.
              Absent on initiatives whose list follows on from the feature text. */}
          {d.checklistHeading && (
            <div className={`${twoUp} py-12 lg:py-20`}>
              <h2 className="t-h02">{d.checklistHeading}</h2>
            </div>
          )}

          {/* Full-width placement — the default. See ChecklistRows. The rows
              start where the headings start: col 2 inside the overlay, whose
              col 1 is the gutter, but col 1 on the page, where the shell
              already supplies the gutter (327:1174 and 737:3141 both sit at
              x=0 of the 1056 column). Indenting them on the page too left the
              list one column adrift of the question above it. */}
          {!d.checklistInFeature && (
            <div className="bdc-grid pb-12">
              <ChecklistRows
                rows={d.checklist}
                className={inPage ? "col-span-full" : "col-span-full lg:col-start-2 lg:col-span-10"}
              />
            </div>
          )}

          {/* "How we work" (737:3149 → 737:3153): a heading row on its own —
              left half, right empty, like the checklist question — then two
              prose columns under it. The frame draws them in body-medium, but
              like the block under the cover they are plain prose, not the
              feature column beside a statement, so they take t-body — the
              designer's call on review, same as that block. */}
          {d.process && (
            <>
              <div className={`${twoUp} py-12 lg:py-20`}>
                <h2 className="t-h02">{d.process.heading}</h2>
              </div>
              <div className={`${twoUp} pb-12`}>
                {d.process.columns.map((column, i) => (
                  <div key={i} className="flex flex-col gap-5">
                    {column.map((p) => (
                      <p key={p} className="t-body">
                        {withEmphasis(p)}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Second feature block, closing the argument (355:3316). Same two-up
              as the first; no bold opening line in the frame. */}
          {d.featureClosing && (
            <div className={`${twoUp} py-12 lg:py-20`}>
              <div className="flex flex-col gap-8">
                <p className="t-body font-bold tracking-[0.05px]">{d.featureClosing.label}</p>
                <h2 className="t-h02">{d.featureClosing.heading}</h2>
              </div>

              <div className="flex flex-col items-start gap-6 lg:pt-[72px]">
                {d.featureClosing.paragraphs.map((p) => (
                  <p key={p} className="t-body-lg">
                    {withEmphasis(p)}
                  </p>
                ))}
                {d.featureClosing.action && (
                  <div className="pt-6">
                    <Button href={d.featureClosing.action.href} variant="primary">
                      {d.featureClosing.action.label}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {initiative.cta && !d && (
        <div className={`${cols} pb-12`}>
          <Button href={initiative.cta.href} variant="secondary">
            {initiative.cta.label}
          </Button>
        </div>
      )}
    </div>
  );
}

