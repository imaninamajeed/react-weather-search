import { defineMessages } from "../define";

/** The alerts page, the alert rows and the notes about where alerts come from. */
export const alerts = defineMessages(
  {
    sources: {
      forecast: "Forecast signals",
      "met-malaysia": "MET Malaysia",
      nws: "US National Weather Service",
    },
    note: {
      checked: "Checked:",
      localTimes: "Times are local to each location.",
      howAlertsWork: "How Alerts Work",
      couldntReach: (sources: string) =>
        `Couldn't reach ${sources}, so official warnings may be missing.`,
      or: " or ",
    },
    badge: {
      oneWarning: "1 Warning",
      oneAdvisory: "1 Advisory",
      many: (count: number) => `${count} Alerts`,
    },
    list: {
      showMore: (count: number) => `Show ${count} more ${count === 1 ? "alert" : "alerts"}`,
    },
    filter: {
      label: "Filter Alerts",
      all: (count: number) => `All (${count})`,
      warnings: (count: number) => `Warnings (${count})`,
      advisories: (count: number) => `Advisories (${count})`,
      official: (count: number) => `Official (${count})`,
    },
    item: {
      official: (issuer: string) => `Official: ${issuer}`,
      forecastSignal: "Forecast Signal",
      fullNotice: "Full Notice",
      source: (issuer: string) => `Source: ${issuer}`,
    },
    place: {
      none: (name: string) => `No active alerts for ${name}.`,
    },
    summary: {
      label: "Weather Alerts",
      couldntCheck: "Couldn't check alerts",
      allClear: "All clear",
      noneFound: "No alerts found",
      unavailable: "Alerts are unavailable right now. Try again in a moment.",
      noActive: (where: string) => `No active alerts across ${where}.`,
      incomplete:
        "Nothing active in what we could reach, but some checks didn't finish. Details are below.",
      yourLocation: "your location",
      yourLocations: (count: number) => `your ${count} locations`,
      locationsChecked: "Locations checked",
    },
    next: {
      button: "Where to next?",
      title: "All clear. Where to next?",
      description: "Nothing needs your attention, so go and see the weather.",
      dashboard: "Home, right now, and the days ahead.",
      places: "Everywhere you follow, side by side.",
      map: "Radar and conditions on the map.",
    },
    reading: {
      title: "Reading Alerts",
      description: "What the labels on each alert mean.",
      warning: "Serious or damaging conditions.",
      advisory: "Worth planning around.",
      officialTerm: "Official",
      official: "Issued by a national weather service.",
      forecastSignal: "Our own check of the forecast against set thresholds.",
    },
    view: {
      empty: {
        warnings: { title: "No warnings right now.", detail: "Advisories are listed under All." },
        advisories: { title: "No advisories right now.", detail: "Warnings are listed under All." },
        official: {
          title: "No official warnings right now.",
          detail: "Forecast signals are listed under All.",
        },
      },
      allAlerts: "All Alerts",
      about: "About These Alerts",
      list: "By Location",
      collapse: (name: string) => `Collapse ${name}`,
      expand: (name: string) => `Expand ${name}`,
      count: (count: number) => `${count} ${count === 1 ? "alert" : "alerts"}`,
    },
  },
  {
    sources: {
      forecast: "Isyarat ramalan",
      "met-malaysia": "MET Malaysia",
      nws: "Perkhidmatan Cuaca Kebangsaan AS",
    },
    note: {
      checked: "Disemak:",
      localTimes: "Waktu adalah waktu tempatan setiap lokasi.",
      howAlertsWork: "Cara Makluman Berfungsi",
      couldntReach: (sources) =>
        `Tidak dapat menghubungi ${sources}, jadi amaran rasmi mungkin tiada.`,
      or: " atau ",
    },
    badge: {
      oneWarning: "1 Amaran",
      oneAdvisory: "1 Nasihat",
      many: (count) => `${count} Makluman`,
    },
    list: {
      showMore: (count) => `Tunjukkan ${count} makluman lagi`,
    },
    filter: {
      label: "Tapis Makluman",
      all: (count) => `Semua (${count})`,
      warnings: (count) => `Amaran (${count})`,
      advisories: (count) => `Nasihat (${count})`,
      official: (count) => `Rasmi (${count})`,
    },
    item: {
      official: (issuer) => `Rasmi: ${issuer}`,
      forecastSignal: "Isyarat Ramalan",
      fullNotice: "Notis Penuh",
      source: (issuer) => `Sumber: ${issuer}`,
    },
    place: {
      none: (name) => `Tiada makluman aktif untuk ${name}.`,
    },
    summary: {
      label: "Makluman Cuaca",
      couldntCheck: "Tidak dapat menyemak makluman",
      allClear: "Semuanya selamat",
      noneFound: "Tiada makluman ditemui",
      unavailable: "Makluman tidak tersedia buat masa ini. Cuba lagi sebentar nanti.",
      noActive: (where) => `Tiada makluman aktif di ${where}.`,
      incomplete:
        "Tiada yang aktif dalam apa yang dapat kami capai, tetapi sebahagian semakan tidak selesai. Butirannya di bawah.",
      yourLocation: "lokasi anda",
      yourLocations: (count) => `${count} lokasi anda`,
      locationsChecked: "Lokasi yang disemak",
    },
    next: {
      button: "Seterusnya ke mana?",
      title: "Semuanya selamat. Seterusnya ke mana?",
      description: "Tiada apa yang memerlukan perhatian anda, jadi pergilah melihat cuaca.",
      dashboard: "Rumah, sekarang, dan hari-hari mendatang.",
      places: "Semua tempat yang anda ikuti, bersebelahan.",
      map: "Radar dan keadaan di atas peta.",
    },
    reading: {
      title: "Membaca Makluman",
      description: "Maksud label pada setiap makluman.",
      warning: "Keadaan serius atau merosakkan.",
      advisory: "Wajar dirancang.",
      officialTerm: "Rasmi",
      official: "Dikeluarkan oleh perkhidmatan cuaca kebangsaan.",
      forecastSignal: "Semakan ramalan oleh kami sendiri berdasarkan ambang yang ditetapkan.",
    },
    view: {
      empty: {
        warnings: {
          title: "Tiada amaran buat masa ini.",
          detail: "Nasihat disenaraikan di bawah Semua.",
        },
        advisories: {
          title: "Tiada nasihat buat masa ini.",
          detail: "Amaran disenaraikan di bawah Semua.",
        },
        official: {
          title: "Tiada amaran rasmi buat masa ini.",
          detail: "Isyarat ramalan disenaraikan di bawah Semua.",
        },
      },
      allAlerts: "Semua Makluman",
      about: "Tentang Makluman Ini",
      list: "Mengikut Lokasi",
      collapse: (name) => `Kuncupkan ${name}`,
      expand: (name) => `Kembangkan ${name}`,
      count: (count) => `${count} makluman`,
    },
  },
);
