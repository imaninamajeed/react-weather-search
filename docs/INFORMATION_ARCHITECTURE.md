# Information architecture

How the app is divided into pages, and why. The rule applied to every module: **give it its own page
only if people come to it for its own sake, it has enough content to fill a page, and it can be linked
to. Otherwise it belongs inside the page where the decision it informs is made.**

## Site map

| Route                  | Purpose                                                                                                  | Main nav                    | Breadcrumb                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------- |
| `/dashboard`           | Dashboard: alerts summary and the home forecast                                                          | Dashboard                   | Dashboard                       |
| `/places`              | Manage places: add, reorder, remove, set home; week-ahead comparison                                     | Places                      | Dashboard › Places              |
| `/alerts`              | Every alert across every place, under tabs (all, warnings, advisories)                                   | Alerts                      | Dashboard › Alerts              |
| `/map`                 | Radar and a map of your places                                                                           | Map                         | Dashboard › Map                 |
| `/place/[key]`         | Forecast: now, alerts, next 48 hours, a three-day teaser, readings                                       | Sidebar places              | Dashboard › Locations › _Place_ |
| `/place/[key]/outlook` | 14-day outlook with per-day model confidence                                                             | Place tabs                  | Dashboard › Locations › _Place_ |
| `/place/[key]/history` | Climate: the last year against 1991–2020 normals                                                         | Place tabs                  | Dashboard › Locations › _Place_ |
| `/about`               | Sources, how alerts, confidence and climate are computed, privacy                                        | Sidebar footer              | Dashboard › About               |
| `/`                    | Welcome, the landing page: what Isobar does and where to start. Standalone: no sidebar, header or footer | Brand link, empty dashboard | —                               |
| `/offline`             | Fallback when a page isn't cached                                                                        | —                           | —                               |

Search and settings are not pages: they are available from the sidebar (or the phone header) everywhere.

## Verdicts

| Module                        | Verdict                     | Why                                                                                                                                                                                                         |
| ----------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alerts                        | **Own page** + summary      | Safety information that people want in one place across every location. The dashboard and place page keep a short summary (top three, then "View all N alerts").                                            |
| Place management              | **Own page**                | Reordering and removing places is a task, not a glance. It used to be a `?manage` mode on the dashboard, which made the dashboard two screens in one; it now redirects to `/places`.                        |
| 14-day outlook and confidence | **Own page** (a place tab)  | It was the heaviest section of the forecast page and answers a different question ("can I plan around day 9?") than "what is it doing today?". The forecast page keeps a three-day teaser that links to it. |
| Climate history               | **Own page** (a place tab)  | Already separate; a different question (is this normal?) and a different time horizon.                                                                                                                      |
| Radar map                     | **Own page**                | Full-bleed interaction that does not fit in a column.                                                                                                                                                       |
| Data sources and methods      | **Own page**                | Trust content: thresholds, sources and limitations. Linked from the places that rely on it (alerts, confidence) so people can check how a number was made.                                                  |
| Week-ahead comparison         | **Inside** `/places`        | Only meaningful when comparing the places you follow, which is what that page is about.                                                                                                                     |
| Air quality, conditions grid  | **Inside** the forecast     | Context for today's forecast; no one visits it alone.                                                                                                                                                       |
| Search                        | **Global** (sidebar, ⌘K)    | Needed from every page.                                                                                                                                                                                     |
| Units and theme               | **Global** (header toolbar) | Preferences, not content.                                                                                                                                                                                   |

## Navigation model

- **The sidebar** (shadcn's `Sidebar`) is the app's navigation from md up. Top to bottom: the brand,
  the four destinations (Dashboard, Alerts, Places, Map), **your places** (home first, each with its
  current weather and an alert marker, and a "+" that opens search). It is the app's one place switcher: choosing a place keeps the view you are on
  (Forecast, Outlook or Climate). It collapses to an icon rail (⌘B, the header's toggle, or the
  rail's edge) and remembers that. A phone has no sidebar: a bottom tab bar holds the four
  destinations and About as a fifth tab, and the Locations tab lists your places.
- **The header** is the same at every size: the sidebar toggle, the breadcrumb (where you are; its
  place crumb is a dropdown to switch place), and the app toolbar: search, units (a toggle group),
  theme (a menu of light, dark and "Auto (Time)", the default, which is light from sunrise to sunset at home) and install. On a phone the brand joins it and the
  breadcrumb wraps to a row of its own. Below xl a place's trail folds Dashboard and Locations into
  an ellipsis menu, so on a tablet it never runs into search. A place's view (Forecast, Outlook,
  Climate) is not a crumb: the place tabs right under the header name it.
- **Breadcrumbs** are rendered by a parallel route slot (`app/@crumbs`) so each page defines its own
  trail without the layout knowing about it.
- **Place tabs** (Forecast, Outlook, Climate) switch views of one place. They are links, not client
  state, so each view has its own URL. The map opened from a place links back to that place's forecast.
- **Search is a command palette** (⌘K, "/" or any search button), mounted once in the layout. Before you
  type it offers the places you follow, recent searches, "use my location", the app's pages and the
  theme; once you type it searches cities (and still matches page names).
- **Every empty or failed state** (not found, offline, error) uses one layout and always offers a next
  step: search, retry, or back to the dashboard.
- **Pages scroll, except three.** From xl wide and 740px tall some pages use a denser multi-column
  layout (the `fit` variant in `globals.css`), but they still scroll. The map is held to the screen
  (`data-screen`): a small heading, the map taking every pixel left, then the radar's play button
  and time slider, always in view; opacity waits behind a button at the slider's end. Alerts is held to the screen
  (`data-screen` on its `main`, see the app layout): its head (a small heading, then the tabs on their own row) and source note stay put and
  the list of alerts scrolls between them, so any number of alerts fits; only a window too short to
  leave the list a useful height scrolls the page. With nothing to list, the list's room says why
  (all clear, nothing found, couldn't check), and offers to try again whenever something wasn't checked. The dashboard is sized to a screen by its content: the alerts banner, then home, whose hero takes the height that is
  left and shows the next hours (24 on a wide screen, six on a phone). That is all of it at every
  width: the other places you follow are in the sidebar and on `/places`, and the banner names any
  that needs attention. Only a prompt can follow the hero: the first-run one, or the nudge to follow a
  second place. On a phone shorter than 844px it drops the hour strip, then the button, instead of
  scrolling (the `short`, `shorter` and `shortest` variants in `globals.css`).

## Journey audit

Problems found when walking the app, and what changed.

| Problem                                                                                               | Why it hurt                                                                                | Change                                                                                  |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Three navigation rows above every place page (top bar, breadcrumb, place tabs: about 135px)           | Same information three times; it cost the height a one-screen page needs                   | Desktop navigation is one sidebar; the breadcrumb row is for phones and tablets only    |
| Three ways to switch place (chips, breadcrumb dropdown, Places page)                                  | Chips showed only names, and their red looked like the active units and theme buttons      | One list in the sidebar, with live weather and alert markers                            |
| Units and theme beside the main navigation                                                            | Rarely used, but in the most prominent spot                                                | A compact toolbar in the header, beside search                                          |
| Search could not reach what you already follow or any page                                            | Palette was only for adding cities                                                         | Palette lists your places and the app's pages                                           |
| Dead ends: not found and offline offered only "Back to dashboard"; radar had no way back to the place | The user had to guess the next step                                                        | Shared state screen with search and retry; "‹ Place forecast" on the map                |
| Dashboard hero's name was not a link                                                                  | The primary path ("open this forecast") was a small button                                 | The place name links to its forecast too                                                |
| Locations opened with a sky banner ("1 location", "Countries 1")                                      | It restated the tab's count and pushed the home card off a phone's first screen            | A plain title with Add a Location at its end, as on Alerts                              |
| The map opened with a sky banner ("Last 2 Hours", "Locations 2")                                      | The map got half a laptop screen and its play button fell below the fold                   | A plain title; the map fills the screen between it and the radar controls               |
| Alerts swapped its title for a sky banner when nothing was active, and "couldn't check" had no retry  | The page changed shape with its state, and a failed check was a dead end said twice        | The same title in every state; the reason in the list's room, with Try Again            |
| One slow alert feed held the whole Alerts page (12.7s of skeleton when a feed timed out)              | Places that had already answered waited for the slowest                                    | A shared 4s deadline; what misses it is reported as not checked, with Try Again         |
| A phone's dashboard hid the condition, feels-like and high / low beside 290px of empty sky            | The first screen didn't answer "what is it doing now"                                      | The condition and the day's four numbers under the temperature, at every width          |
| The dashboard's alert strip said "1 warning" with no place on a phone, even for the example city      | A first visit read a warning for a city it never chose as its own                          | A second line names the places, most serious first                                      |
| "Add another to see its conditions here", though other places never show on the dashboard             | The prompt promised something the page doesn't do                                          | Copy that says what happens: the place joins Locations, its alerts show here            |
| Saving your first city left the example city on the dashboard, still badged Example                   | The first thing a visitor does didn't do what it looked like, and the prompt then vanished | While no home is chosen, the place you save becomes home, and its toast says so         |
| A place's hero took 790px of a phone's 844 and ended in an hour strip; its warning sat a screen below | Anything dangerous wasn't on the first screen, and the hours came before it                | The number beside the name, the buttons under it, the hours drawn once in Next 48 Hours |
| A forecast outage turned a place's page into the app's error screen (a storm cloud, a log reference)  | The place, its tabs and Save vanished, and the art read as a forecast                      | The page keeps the place's name, tabs and buttons, with a plain panel and Try Again     |
| A tablet's breadcrumb ran its last crumb into the search box, and "Forecast" showed twice             | The trail spelled out four levels in about 200px, the last one the tabs already said       | The view is not a crumb; below xl the trail folds to "… › _Place_"                      |
| Outlook and Climate opened with a sky banner ("Plan Ahead", the place, a sentence of purpose)         | It restated the tab and the card titles; a phone saw 4 of the 14 days                      | A plain title, the place's name and where it is, as on Alerts and Locations             |
| The 14-day list's temperature bars shrank to nothing on a phone and 30px on a large screen            | Fixed columns for day, rain and confidence took the whole row                              | The rain chance under the icon below 36rem; confidence as dots, keyed once above        |
| A forecast outage on Outlook was the app's error screen, as on Forecast before it                     | The tabs and the place's name vanished on one tab but not the other                        | The same in-place panel as Forecast, under the title and tabs                           |
| The tabs sat 24px lower on Outlook and Climate than on Forecast                                       | The row you had just tapped moved under your finger                                        | One page frame for all three views                                                      |

## Principles that shaped this

1. **One question per page.** If the heading can't be a single question, split it.
2. **Summaries link to the full thing** instead of duplicating it (dashboard alerts → `/alerts`,
   forecast teaser → outlook).
3. **State lives in the URL** where it changes what you see (`?show=warnings`, the place key, the tab),
   so views are linkable and the back button works.
4. **Say how a number was made** where it appears, and link to `/about` for the detail.
5. **Most important first, on a phone.** Each page reads now, then anything dangerous, then what
   happens next, then the instrument readings (see "Content order" in [`DESIGN.md`](../DESIGN.md)).
   The forecast page used to put four stat cards and eight full-width readings between the hero and
   the 48-hour chart, which left alerts two screens down and the chart eight.
