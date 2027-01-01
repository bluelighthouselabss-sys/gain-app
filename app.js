(function () {
  const KEY = "piggysmoke_v2";
  const SIM_PRESET_KEY = "piggysmoke_garden_sim_preset_v1";
  const VIDEO_LIMIT = 15;
  const MIN_PAY = 100;
  const ENERGY_MAX = 300;
  const APPLIANCES = [
    { id: "radio", ico: "📻", name: "Radio (Frequenze)", kwh: 0.01, potion: "radio" },
    { id: "gramo", ico: "🎵", name: "Grammofono", kwh: 0.02, potion: "walk" },
    { id: "neon", ico: "💡", name: "Lampada al neon bianca", kwh: 0.03, potion: null },
    { id: "fan", ico: "🌀", name: "Ventilatore", kwh: 0.05, potion: "care" },
    { id: "uv", ico: "🟣", name: "Lampada Fito-UV", kwh: 0.10, potion: "tv" },
    { id: "lampadario", ico: "🕯️", name: "Lampadario", kwh: 0.05, potion: null }
  ];
  const APPLIANCE_ENDKEY = { radio: "radioEnd", walk: "walkEnd", care: "sunEnd", tv: "tvEnd" };
  const MAX_FOOD_STASH = 5;
  const MAX_CUSTOM_HABITS = 6;
  const CAL_PER_OXY = 300;
  const BASE_GARDEN_APY = 0.12;
  const MAX_BOOST_APY = 0.16;
  const LIFECYCLE_SIM_DURATION_SEC = 600;
  const COMBO_SLIDER_KEYS = [
    "tempIndicatorSensitivity",
    "windPushFanC",
    "windPushMediumC",
    "windPushStrongC",
    "shutterTempPushC",
    "windowTempPushC"
  ];
  const ICONS = ["🐷", "👑", "🦁", "🐺", "💎", "⚡", "🌙", "🔥"];
  const CUSTOM_ICONS = ["🎯", "📱", "🎮", "☕", "🍬", "🛍️", "📺", "🎧", "💤", "🎲", "⚡", "🧠"];
  const CUSTOM_COLORS = [
    { hex: "#a3e635", name: "Lime" },
    { hex: "#ef4444", name: "Rosso" },
    { hex: "#fde047", name: "Limone" },
    { hex: "#a855f7", name: "Viola" },
    { hex: "#fda4af", name: "Rosa" },
    { hex: "#e2e8f0", name: "Ghiaccio" }
  ];
  const POTION_MAX_H = {
    waterEnd: 12, gumEnd: 12, walkEnd: 12,
    sunEnd: 12, memEnd: 12, radioEnd: 12, tvEnd: 12
  };
  const BOOST_DEF = {
    water: { endKey: "waterEnd", h: 1, label: "Elisir", unit: n => `${n}h`, info: "Blocca completamente il consumo normale d'acqua mentre è attivo." },
    gum: { endKey: "gumEnd", h: 1, label: "Integratori", unit: n => `x${n}`, info: "Aumenta la barra dell'acqua (+6% subito e +0,9%/h mentre è attivo) e riduce del 55% il consumo di concime." },
    walk: { endKey: "walkEnd", h: 1, label: "Grammofono", unit: n => `+${n} ${n === 1 ? "vinile" : "vinili"}`, info: "Richiede Energia: aumenta la resa finale in Z̸ della piantina (+10%). Non altera acqua o temperatura." },
    care: { endKey: "sunEnd", h: 1, label: "Ventilatore", unit: n => `${n}h`, info: "Richiede Energia: raffredda il microclima della pianta; se usato al fresco/sera può portarla al freddo o al gelo (<10°C)." },
    mem: { endKey: "memEnd", h: 1, label: "Rugiada", unit: n => `+${n} ${n === 1 ? "spruzzino" : "spruzzini"}`, info: "Raffresca in ombra/sera (ottima col Ventilatore per il gelo), ma col sole diretto fa effetto lente facendo salire la temperatura!" },
    radio: { endKey: "radioEnd", h: 1, label: "Frequenze", unit: n => `+${n} ${n === 1 ? "batteria" : "batterie"}`, info: "Richiede Energia: stabilizzano gradualmente acqua, concime e temperatura verso l'equilibrio ideale." },
    tv: { endKey: "tvEnd", h: 1, label: "Fito-UV", unit: n => `${n}h`, info: "Richiede Energia: stabilizza luce e temperatura; con serranda molto aperta di giorno può surriscaldare." }
  };
  const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const WEEKDAY_SHORT = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
  const WEEKDAY_FULL = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  const MONTHS_IT = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
  const MONTHS_ABBR = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Sett", "Ott", "Nov", "Dic"];
  const DEFAULT_DAY_POOL = [1, 3, 5, 2, 4, 6, 0];
  const STD_BAD_HABITS = ["smoke", "sober", "food", "bet"];
  const MAX_BAD_HABITS = 2;
  const WALLET_SAVED_MODES = ["smoke", "sober", "food", "bet", "custom"];
  const OBS_THRESHOLDS = [7, 14, 30, 90, 180, 365];
  const OBS_STAGE_LABELS = ["Inizio", "1 Settimana (7g)", "2 Settimane (14g)", "1 Mese (30g)", "3 Mesi (90g)", "6 Mesi (180g)", "1 Anno (365g)"];
  const RED_BOLT_SVG = `<svg width="11" height="13" viewBox="0 0 24 26" style="vertical-align:-0.14em;display:inline-block;filter:drop-shadow(0 0 4px rgba(255,45,85,0.85));"><polygon points="14,1 4,15 12,15 10,25 20,11 12,11" fill="#ff2d55" stroke="#fda4af" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const DAY_FREQ_MAP = {
    1: { freq: 396, idx: 0 }, 2: { freq: 417, idx: 1 }, 3: { freq: 528, idx: 2 },
    4: { freq: 639, idx: 3 }, 5: { freq: 741, idx: 4 }, 6: { freq: 852, idx: 5 }, 0: { freq: 963, idx: 6 }
  };
  const BINAURAL_BANDS = [
    { name: "Delta", hz: 2.5, desc: "Sonno profondo" },
    { name: "Theta", hz: 6, desc: "Meditazione" },
    { name: "Alpha", hz: 10, desc: "Calma vigile" },
    { name: "Beta", hz: 18, desc: "Focus attivo" },
    { name: "Gamma", hz: 40, desc: "Chiarezza" }
  ];
  const ZEN_SONGS = [
    { name: "Alba sul Tibet", ms: 1850, ratios: [1, 9/8, 5/4, 3/2, 5/3, 2, 5/4], pat: [0, 2, 3, 5, 4, 3, 1, 2] },
    { name: "Pioggia sui Ciliegi", ms: 1650, ratios: [1, 9/8, 5/4, 45/32, 3/2, 15/8, 2], pat: [0, 3, 4, 6, 5, 4, 2, 1] },
    { name: "Respiro Profondo", ms: 2150, ratios: [1, 9/8, 4/3, 3/2, 16/9, 2], pat: [0, 2, 3, 5, 3, 2, 1, 0] },
    { name: "Bosco di Bambù", ms: 1750, ratios: [1, 6/5, 4/3, 3/2, 9/5, 2], pat: [0, 1, 3, 4, 5, 3, 2, 1] },
    { name: "Campane d'Oro", ms: 2350, ratios: [0.5, 1, 3/2, 2, 9/4, 3], pat: [1, 2, 3, 5, 4, 2, 1, 0] },
    { name: "Onde dell'Oceano", ms: 1900, ratios: [1, 9/8, 6/5, 4/3, 3/2, 5/3, 2], pat: [0, 2, 4, 6, 5, 3, 2, 1] },
    { name: "Notte Stellata", ms: 2450, ratios: [0.5, 1, 5/4, 3/2, 2, 5/2], pat: [0, 1, 2, 3, 4, 5, 3, 2] }
  ];
  const FOOD_EMOJI_DICT = [
    { k: ["torta", "cake"], e: "🎂", l: "Torta" }, { k: ["crostata", "pie"], e: "🥧", l: "Crostata" },
    { k: ["fetta", "cheesecake", "tiramisu"], e: "🍰", l: "Dolce" }, { k: ["muffin", "cupcake"], e: "🧁", l: "Muffin" },
    { k: ["cioccolat", "nutella", "cacao"], e: "🍫", l: "Cioccolato" }, { k: ["biscott", "cookie"], e: "🍪", l: "Biscotti" },
    { k: ["gelato", "sorbetto"], e: "🍦", l: "Gelato" }, { k: ["ciambella", "donut"], e: "🍩", l: "Ciambella" },
    { k: ["brioche", "cornetto", "croissant"], e: "🥐", l: "Brioche" }, { k: ["pancake", "crepes"], e: "🥞", l: "Pancake" },
    { k: ["waffle"], e: "🧇", l: "Waffle" }, { k: ["caramell"], e: "🍬", l: "Caramelle" },
    { k: ["patatin", "chips", "fries"], e: "🍟", l: "Patatine" }, { k: ["patat"], e: "🥔", l: "Patate" },
    { k: ["pizza"], e: "🍕", l: "Pizza" }, { k: ["burger", "hamburger"], e: "🍔", l: "Hamburger" },
    { k: ["panino", "toast", "sandwich"], e: "🥪", l: "Panino" }, { k: ["hotdog", "wurstel"], e: "🌭", l: "Hot Dog" },
    { k: ["piadina", "kebab", "wrap", "burrito"], e: "🌯", l: "Piadina" }, { k: ["popcorn"], e: "🍿", l: "Popcorn" },
    { k: ["focaccia"], e: "🫓", l: "Focaccia" }, { k: ["pane"], e: "🍞", l: "Pane" },
    { k: ["latte", "milk", "cappuccino"], e: "🥛", l: "Latte" }, { k: ["yogurt", "avena", "cereali"], e: "🥣", l: "Yogurt" },
    { k: ["uov", "frittata"], e: "🥚", l: "Uovo" }, { k: ["carne", "bistecca", "manzo"], e: "🥩", l: "Carne" },
    { k: ["pollo", "tacchino"], e: "🍗", l: "Pollo" }, { k: ["bacon", "pancetta"], e: "🥓", l: "Bacon" },
    { k: ["pesce", "salmone", "tonno"], e: "🐟", l: "Pesce" }, { k: ["sushi"], e: "🍣", l: "Sushi" },
    { k: ["pasta", "spaghetti", "lasagna"], e: "🍝", l: "Pasta" }, { k: ["ris"], e: "🍚", l: "Riso" },
    { k: ["ramen", "noodle", "brodo"], e: "🍜", l: "Noodle" }, { k: ["zuppa", "minestrone"], e: "🍲", l: "Zuppa" },
    { k: ["formaggio", "mozzarella"], e: "🧀", l: "Formaggio" }, { k: ["insalata", "bowl", "poke"], e: "🥗", l: "Insalata" },
    { k: ["avocado"], e: "🥑", l: "Avocado" }, { k: ["banan"], e: "🍌", l: "Banana" },
    { k: ["mel"], e: "🍎", l: "Mela" }, { k: ["arancia"], e: "🍊", l: "Arancia" },
    { k: ["fragol"], e: "🍓", l: "Fragola" }, { k: ["noci", "mandorle", "arachidi", "pistacch"], e: "🥜", l: "Frutta secca" },
    { k: ["caffè", "espresso"], e: "☕", l: "Caffè" }, { k: ["tè", "tisana", "matcha"], e: "🍵", l: "Tè" },
    { k: ["succo", "spremuta"], e: "🧃", l: "Succo" }, { k: ["bibita", "cola", "energy"], e: "🥤", l: "Bibita" },
    { k: ["birra"], e: "🍺", l: "Birra" }, { k: ["vino", "spritz"], e: "🍷", l: "Vino" }
  ];
  const FOOD_GAIN_CHIPS = [
    { l: "🥛 Latte", n: "Latte", k: 150, i: "🥛" }, { l: "🥣 Yogurt", n: "Yogurt", k: 140, i: "🥣" },
    { l: "🥩 Carne", n: "Carne", k: 250, i: "🥩" }, { l: "🥚 Uovo", n: "Uovo", k: 80, i: "🥚" },
    { l: "🍌 Banana", n: "Banana", k: 110, i: "🍌" }, { l: "🥑 Avocado", n: "Avocado", k: 220, i: "🥑" },
    { l: "🥜 Noci", n: "Frutta secca", k: 180, i: "🥜" }, { l: "🍝 Pasta", n: "Pasta", k: 350, i: "🍝" }
  ];
  const FOOD_LOSE_CHIPS = [
    { l: "🍟 Patatine", n: "Patatine", k: 250, i: "🍟" }, { l: "🍕 Pizza", n: "Pizza", k: 300, i: "🍕" },
    { l: "🎂 Torta", n: "Torta", k: 320, i: "🎂" }, { l: "🍫 Cioccolato", n: "Cioccolato", k: 220, i: "🍫" },
    { l: "🍔 Panino", n: "Hamburger", k: 400, i: "🍔" }, { l: "🥐 Brioche", n: "Brioche", k: 240, i: "🥐" },
    { l: "🍦 Gelato", n: "Gelato", k: 210, i: "🍦" }, { l: "🥤 Bibita", n: "Bibita", k: 140, i: "🥤" }
  ];
  const MODE_META = {
    smoke: { title: "🐷 Smoke", brand: "🐷 PIGGY SMOKE", isTime: false, itemName: "sigarette" },
    sober: { title: "🍷 Sober", brand: "🍷 PIGGY SOBER", isTime: false, itemName: "drink" },
    food: { title: "🥐 Food", brand: "🥐 PIGGY FOOD", isTime: false, itemName: "kal" },
    porn: { title: "💓 Porn", brand: "💓 PIGGY PORN", isTime: false, itemName: "GB" },
    bet: { title: "🎰 Bet", brand: "🎰 PIGGY BET", isTime: false, itemName: "giocate" },
    custom: { title: "🌟 Good Habit", brand: "🌟 PIGGY GOOD HABIT", isTime: false, itemName: "Oxy" },
    fitness: { title: "⏳ Fitness", brand: "💪 PIGGY FITNESS", isTime: true, itemName: "min" },
    zen: { title: "⏳ Zen", brand: "🧘 PIGGY ZEN", isTime: true, itemName: "min" }
  };
  const MODE_COLORS = {
    smoke: { col: "#fbbf24" }, sober: { col: "#e879f9" }, food: { col: "#fb923c" },
    porn: { col: "#818cf8" }, bet: { col: "#2dd4bf" }, custom: { col: "#a3e635" },
    fitness: { col: "#fb7185" }, zen: { col: "#38bdf8" }
  };
  const LEVEL_CAPS = {
    currency: [10, 15, 25, 50, 100],
    time: [120, 120, 180, 180, 180],
    gb: [10, 15, 25, 50, 100],
    cal: [5000, 10000, 15000, 30000, 50000],
    oxy: [30, 75, 150, 300, 600]
  };

  const CICCA_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" style="vertical-align:-0.16em;display:inline-block;"><g transform="rotate(-22 12 12)"><rect x="3" y="8.8" width="10" height="6.4" rx="1.8" fill="#d97706" stroke="#92400e" stroke-width="0.9"/><rect x="13" y="8.8" width="5.5" height="6.4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/><path d="M18.5 8.8 L21 9.8 L20.2 12 L21.2 14.2 L18.5 15.2 Z" fill="#334155"/><circle cx="19.8" cy="11.2" r="0.9" fill="#94a3b8"/></g></svg>`;
  const BROKEN_CIG_SM_SVG = `<svg width="22" height="14" viewBox="0 0 26 16" style="vertical-align:-0.12em;display:inline-block;"><g transform="rotate(-14 6 8)"><rect x="1" y="5" width="6.5" height="5" rx="1.2" fill="#d97706" stroke="#92400e" stroke-width="0.7"/><rect x="7.5" y="5" width="4" height="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.7"/></g><g transform="rotate(16 19 8)"><rect x="14" y="5" width="8.5" height="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.7"/><rect x="21.5" y="5" width="2" height="5" fill="#334155"/></g></svg>`;
  const FLAT_PACK_SVG = `<svg width="20" height="13" viewBox="0 0 24 14" style="vertical-align:-0.12em;display:inline-block;"><rect x="1" y="2" width="22" height="10" rx="2" fill="#f1f5f9" stroke="#64748b" stroke-width="1.1"/><rect x="6" y="2" width="4" height="10" fill="#334155"/><line x1="16" y1="2" x2="16" y2="12" stroke="#94a3b8" stroke-width="1"/></svg>`;
  const SHARD_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><polygon points="3,20 14,3 23,17 11,23" fill="#581c87" stroke="#e9d5ff" stroke-width="1.0"/><polygon points="8,19 14,3 19,14" fill="#9333ea" opacity="0.88"/><line x1="9" y1="15" x2="14" y2="4" stroke="#f3e8ff" stroke-width="1.2" opacity="0.85"/></svg>`;
  const CAP_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><circle cx="13" cy="13" r="9.5" fill="#6b21a8" stroke="#f3e8ff" stroke-width="1.8" stroke-dasharray="2.6 1.8"/><circle cx="13" cy="13" r="6.2" fill="#3b0764" stroke="#d8b4fe" stroke-width="0.9"/><circle cx="13" cy="13" r="2.2" fill="#e9d5ff" opacity="0.65"/></svg>`;
  const CAP_SM_SVG = `<svg width="16" height="16" viewBox="0 0 26 26" style="vertical-align:-0.16em;display:inline-block;"><circle cx="13" cy="13" r="9.5" fill="#6b21a8" stroke="#f3e8ff" stroke-width="2" stroke-dasharray="2.6 1.8"/><circle cx="13" cy="13" r="5.5" fill="#3b0764"/></svg>`;
  const BLACK_CHIP_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;filter:drop-shadow(0 0 5px rgba(255,45,85,0.65));"><circle cx="13" cy="13" r="9.8" fill="#09090b" stroke="#ff2d55" stroke-width="2" stroke-dasharray="3 1.8"/><circle cx="13" cy="13" r="5.6" fill="#4c0519" stroke="#fda4af" stroke-width="0.9"/><circle cx="13" cy="13" r="2" fill="#ff2d55"/></svg>`;
  const BLACK_CHIP_SM_SVG = `<svg width="16" height="16" viewBox="0 0 26 26" style="vertical-align:-0.16em;display:inline-block;"><circle cx="13" cy="13" r="9.5" fill="#09090b" stroke="#ff2d55" stroke-width="2.2" stroke-dasharray="3 1.8"/><circle cx="13" cy="13" r="4.5" fill="#881337"/></svg>`;
  const BROKEN_BOTTLE_SM_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" style="vertical-align:-0.16em;display:inline-block;"><path d="M5 10 L7 8 L10 11 L13 7 L16 10 L19 8 L19 19 C19 20.5,17.5 21.5,16 21.5 L8 21.5 C6.5 21.5,5 20.5,5 19 Z" fill="#6b21a8" stroke="#e9d5ff" stroke-width="1.1"/></svg>`;
  const BOTTLE_BOTTOM_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" style="vertical-align:-0.16em;display:inline-block;"><circle cx="12" cy="12" r="9.5" fill="#581c87" stroke="#e9d5ff" stroke-width="1.4"/><circle cx="12" cy="12" r="6" fill="#2e1065" stroke="#a855f7" stroke-width="0.9"/><circle cx="12" cy="12" r="2.6" fill="#c084fc" opacity="0.7"/></svg>`;
  const BOTTLE_BOTTOM_BIG_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" style="vertical-align:-0.18em;display:inline-block;filter:drop-shadow(0 0 5px rgba(217,70,239,0.55));"><circle cx="12" cy="12" r="9.5" fill="#3b0764" stroke="#e9d5ff" stroke-width="1.6"/><circle cx="12" cy="12" r="6.2" fill="#1e0536" stroke="#c084fc" stroke-width="1"/><circle cx="12" cy="12" r="2.6" fill="#09020e" stroke="#a855f7" stroke-width="0.8"/></svg>`;
  const HEART_BEAT_SVG = `<span class="heart-pulse"><svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;filter:drop-shadow(0 0 7px rgba(129,140,248,0.8));"><path d="M13 22 C13 22,3.5 15.5,3.5 9.2 C3.5 6.0,6.0 3.8,9.0 3.8 C10.8 3.8,12.2 4.8,13 6.2 C13.8 4.8,15.2 3.8,17.0 3.8 C20.0 3.8,22.5 6.0,22.5 9.2 C22.5 15.5,13 22,13 22 Z" fill="#6366f1" stroke="#c7d2fe" stroke-width="1.2"/></svg></span>`;
  const BROKEN_HEART_SVG = `<svg width="28" height="26" viewBox="0 0 28 26" style="vertical-align:-0.18em;display:inline-block;filter:drop-shadow(0 0 6px rgba(255,45,85,0.65));"><g transform="translate(-1.2,0) rotate(-7 9 13)"><path d="M12.5 6.4 C11.6 4.8,10.2 3.8,8.5 3.8 C5.5 3.8,3.2 6.0,3.2 9.2 C3.2 15.4,12.5 22,12.5 22 L11.2 15.6 L13.4 11.4 Z" fill="#4f46e5" stroke="#c7d2fe" stroke-width="1.1"/></g><g transform="translate(1.2,0) rotate(7 19 13)"><path d="M15.5 6.4 C16.4 4.8,17.8 3.8,19.5 3.8 C22.5 3.8,24.8 6.0,24.8 9.2 C24.8 15.4,15.5 22,15.5 22 L16.2 15.2 L14.1 11.0 Z" fill="#6366f1" stroke="#c7d2fe" stroke-width="1.1"/></g></svg>`;
  const TISSUE_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M4 16 L8 6 L16 8 L22 5 L21 17 L14 21 L6 19 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 6 L12 14 L21 17 M16 8 L13 14" stroke="#cbd5e1" stroke-width="1" fill="none"/></svg>`;
  const TISSUE_SM_SVG = `<svg width="16" height="16" viewBox="0 0 26 26" style="vertical-align:-0.16em;display:inline-block;"><path d="M4 16 L8 6 L16 8 L22 5 L21 17 L14 21 L6 19 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  const PEBBLE_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><ellipse cx="13" cy="14" rx="10" ry="7" transform="rotate(-10 13 14)" fill="#b43c29" stroke="#7c2d12" stroke-width="1.1"/><path d="M6 12 Q13 16 20 12" stroke="rgba(254,226,226,0.75)" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>`;
  const HALF_PEBBLE_LEFT_SVG = `<svg width="15" height="26" viewBox="1 0 14 26" style="vertical-align:-0.18em;display:inline-block;"><defs><clipPath id="hpl_clip"><rect x="1" y="0" width="11.5" height="26"/></clipPath></defs><g clip-path="url(#hpl_clip)"><ellipse cx="13" cy="14" rx="10" ry="7" transform="rotate(-10 13 14)" fill="#b43c29" stroke="#7c2d12" stroke-width="1.1"/></g><path d="M12.5 7 L11.5 11 L13 15 L12 20.5" stroke="#fca5a5" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>`;
  const HALF_PEBBLE_SVG = `<svg width="15" height="26" viewBox="11 0 14 26" style="vertical-align:-0.18em;display:inline-block;"><defs><clipPath id="hpr_clip"><rect x="13.5" y="0" width="12.5" height="26"/></clipPath></defs><g clip-path="url(#hpr_clip)"><ellipse cx="13" cy="14" rx="10" ry="7" transform="rotate(-10 13 14)" fill="#b43c29" stroke="#7c2d12" stroke-width="1.1"/></g><path d="M13.5 6.8 L14.5 11 L13 15.2 L13.8 21" stroke="#fca5a5" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>`;
  const SHELL_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M3 13 C3 6.5,8 4.2,13 4.2 C18 4.2,23 6.5,23 13 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.1"/><path d="M3 13 C3 19.5,8 21.8,13 21.8 C18 21.8,23 19.5,23 13 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.1"/><path d="M3 13 Q6.5 11.4 9.5 13 T16.5 13 T23 13" fill="none" stroke="#64748b" stroke-width="1.2" stroke-linecap="round"/></svg>`;
  const HALF_SHELL_SVG = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M4 14 C4 20.5,8 22.8,13 22.8 C18 22.8,22 20.5,22 14 C22 10.5,17.5 10.5,13 10.5 C8.5 10.5,4 10.5,4 14 Z" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/><ellipse cx="13" cy="14" rx="7.5" ry="3.2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/></svg>`;
  const SPLIT_GREEN_CHIP_SVG = `<svg width="28" height="26" viewBox="0 0 28 26" style="vertical-align:-0.18em;display:inline-block;filter:drop-shadow(0 0 5px rgba(45,212,191,0.55));"><g transform="translate(-1.3,0) rotate(-9 9 13)"><path d="M13 3.2 A9.8 9.8 0 0 0 13 22.8 L12 16 L14 10 Z" fill="#14b8a6" stroke="#f0fdfa" stroke-width="1.6"/></g><g transform="translate(1.3,0) rotate(9 19 13)"><path d="M15 3.2 A9.8 9.8 0 0 1 15 22.8 L14 16 L16 10 Z" fill="#14b8a6" stroke="#f0fdfa" stroke-width="1.6"/></g></svg>`;

  function getSmokeCounterSvg(curVal, dispTg, extraOver = 0) {
    if (curVal > dispTg) {
      return `${CICCA_SVG}${extraOver > 0 ? `<span style="font-size:1.05rem;font-weight:900;color:var(--red);">+${extraOver}</span>` : ""}`;
    }
    const ratio = dispTg > 0 ? Math.max(0, Math.min(1, curVal / dispTg)) : 0;
    const paperW = Math.max(3.5, Math.round((27 * (1 - 0.85 * ratio)) * 10) / 10);
    return `<svg width="44" height="24" viewBox="0 0 44 24" style="vertical-align:-0.14em;display:inline-block;"><g transform="rotate(-14 22 12)"><rect x="2" y="8.8" width="10" height="6.4" rx="1.6" fill="#d97706" stroke="#92400e" stroke-width="0.8"/><rect x="12" y="8.8" width="${paperW}" height="6.4" rx="0.6" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8"/><rect x="${12 + paperW - 1.6}" y="8.8" width="2.2" height="6.4" rx="0.5" fill="${ratio > 0 ? "#fb923c" : "#e2e8f0"}"/></g></svg>`;
  }

  function getBetCounterSvg(curWeek, wLim, extraOver = 0) {
    if (curWeek > wLim && wLim >= 0) {
      return BLACK_CHIP_SVG + (extraOver > 0 ? `<span style="font-size:1.05rem;font-weight:900;color:var(--red);">+${extraOver}</span>` : "");
    }
    if (curWeek === wLim && wLim > 0) return SPLIT_GREEN_CHIP_SVG;
    const remRatio = wLim > 0 ? Math.max(0, 1 - curWeek / wLim) : 1;
    const stackN = Math.max(1, Math.min(5, Math.ceil(remRatio * 5)));
    let chips = "";
    for (let i = 0; i < stackN; i++) {
      chips += `<ellipse cx="13" cy="${20 - i * 3.4}" rx="9.5" ry="3.2" fill="#14b8a6" stroke="#f0fdfa" stroke-width="0.9" stroke-dasharray="3 2"/>`;
    }
    return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;">${chips}</svg>`;
  }

  function getFoodLoseCounterSvg(curVal, targetVal, extraPeels = 0) {
    const r = targetVal > 0 ? (curVal / targetVal) : (curVal > 0 ? 1.2 : 0);
    const intactPaperOnly = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;">
      <ellipse cx="13" cy="14" rx="10" ry="2.2" fill="#fde68a" stroke="#d97706" stroke-width="0.9"/>
      <path d="M3 14 L23 14 L20 21 L6 21 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.1" stroke-linejoin="round"/>
      <line x1="8.5" y1="15.5" x2="9.3" y2="20" stroke="#f59e0b" stroke-width="0.8" opacity="0.7"/>
      <line x1="13" y1="15.5" x2="13" y2="20" stroke="#f59e0b" stroke-width="0.8" opacity="0.7"/>
      <line x1="17.5" y1="15.5" x2="16.7" y2="20" stroke="#f59e0b" stroke-width="0.8" opacity="0.7"/>
    </svg>`;
    const wrapPeel = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M4 17 L8 10 L14 14 L22 11 L20 20 L12 22 Z" fill="#fde68a" stroke="#b45309" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 10 L12 18 L20 20" stroke="#d97706" stroke-width="0.9" fill="none"/></svg>`;
    if (curVal > targetVal && targetVal > 0) return wrapPeel + (extraPeels > 0 ? `<span style="font-size:1.05rem;font-weight:900;color:var(--red);">+${extraPeels}</span>` : "");
    if (r >= 1.0) return intactPaperOnly;
    if (r <= 0) return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M3 14 L6 8 L20 8 L23 14 L20 20 L6 20 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.1"/><line x1="13" y1="8" x2="13" y2="20" stroke="#f59e0b" stroke-width="1.4"/></svg>`;
    if (r < 0.35) return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M4 14 C4 8,8 5,13 5 C18 5,22 8,22 14 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.1"/><path d="M3 14 L23 14 L20 21 L6 21 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.1"/></svg>`;
    if (r < 0.70) return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M4 15 C4 9,8 6,13 6 C15 6,17 7,18 8.5 A3 3 0 0 0 21 12.5 C21.6 13.4,22 14.4,22 15 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.1"/><path d="M3 15 L23 15 L20 21 L6 21 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.1"/></svg>`;
    return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M5 15 C5 10,8 8,11 8 A3.2 3.2 0 0 0 15.5 11.5 A2.8 2.8 0 0 0 19 15 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.1"/><path d="M3 15 L23 15 L20 21 L6 21 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.1"/></svg>`;
  }

  function getFoodGainCounterSvg(curVal, targetVal, extraBananas = 0) {
    const r = targetVal > 0 ? (curVal / targetVal) : (curVal > 0 ? 1.0 : 0);
    if (r <= 0) return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M4 17 C8 23,19 21,22 7 L20 5 C17 15,9 17,4 15 Z" fill="#eab308" stroke="#854d0e" stroke-width="1.1" stroke-linejoin="round"/><rect x="19.5" y="4" width="2.8" height="2.6" rx="0.8" fill="#78350f"/></svg>`;
    if (r < 0.50) return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M16 11 C19 9,21 6,20 4 C16 8,13 11,11 13 Z" fill="#fef9c3" stroke="#eab308" stroke-width="0.9"/><path d="M4 17 C8 23,18 20,21 11 C17 15,9 17,4 15 Z" fill="#eab308" stroke="#854d0e" stroke-width="1.1"/><path d="M15 12 C18 14,22 15,23 18" stroke="#ca8a04" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
    if (r < 1.0) return `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M6 16 C10 20,18 17,21 6 C18 10,11 14,6 14 Z" fill="#fef9c3" stroke="#eab308" stroke-width="0.9"/><path d="M5 18 C9 22,16 20,18 14 C13 16,8 17,5 15 Z" fill="#eab308" stroke="#854d0e" stroke-width="1"/><path d="M14 14 Q20 17 22 21 M11 17 Q14 21 13 24" stroke="#ca8a04" stroke-width="2.1" fill="none" stroke-linecap="round"/></svg>`;
    const peeledPulp = `<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;filter:drop-shadow(0 0 6px rgba(254,249,195,0.75));"><path d="M4 16 C8 22,19 20,22 7 L20 5 C16 14,9 16,4 14 Z" fill="#fef9c3" stroke="#fde047" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
    return peeledPulp + (extraBananas > 0 ? `<span style="font-size:1.05rem;font-weight:900;color:var(--gold2);">+${extraBananas}</span>` : "");
  }

  const GARAGE_DEF = [
    {
      id: "bike", name: "Bici Corsa", ico: "🚲", cost: 500, desc: "Obiettivi Ads (15 video/gg)",
      objs: [
        { label: "15/15 Ads per 7 gg", req: 7, bonus: 100 },
        { label: "15/15 Ads per 14 gg", req: 14, bonus: 200 },
        { label: "15/15 Ads per 30 gg", req: 30, bonus: 450 }
      ]
    },
    {
      id: "moto", name: "Moto Sportiva", ico: "🏍️", cost: 2000, desc: "Obiettivi Play to Earn",
      objs: [
        { label: "5 obiettivi entro 1 sett.", req: 5, bonus: 350 },
        { label: "15 obiettivi entro 2 sett.", req: 15, bonus: 700 },
        { label: "35 obiettivi entro 1 mese", req: 35, bonus: 1500 }
      ]
    },
    {
      id: "car", name: "Auto Lusso", ico: "🏎️", cost: 5000, desc: "Obiettivi Sondaggi",
      objs: [
        { label: "5 sondaggi entro 1 sett.", req: 5, bonus: 800 },
        { label: "15 sondaggi entro 2 sett.", req: 15, bonus: 1600 },
        { label: "35 sondaggi entro 1 mese", req: 35, bonus: 3500 }
      ]
    }
  ];

  const rD4 = n => Math.round((Number(n) + Number.EPSILON) * 10000) / 10000;
  const rD2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fE = n => {
    const v = rD4(n), a = Math.abs(v);
    const d = (Math.round(a * 10000) % 10 !== 0) ? 4 : ((Math.round(a * 1000) % 10 !== 0) ? 3 : 2);
    return v.toFixed(d).replace(".", ",") + " €";
  };
  const fZNum = n => {
    const v = rD2(n);
    return (Math.round(v * 100) % 100 === 0) ? v.toFixed(0) : v.toFixed(2).replace(".", ",");
  };
  const fZ = n => `${fZNum(n)} <span class="sl-z">Z</span>`;
  const fZPlain = n => `${fZNum(n)} Z̸`;
  const fEG = n => `${fE(n).replace(" €", "")} €g`;
  const fEL = n => `${fE(n).replace(" €", "")} €<span class="sl-l">L</span>`;
  const fECal = n => `${fE(n).replace(" €", "")} €kal`;
  const fCal = n => `${Math.round(Number(n) || 0).toLocaleString("it-IT")} Cal`;
  const fEB = n => `${fE(n).replace(" €", "")} €B`;
  const fEBet = n => `${fE(n).replace(" €", "")} €bet`;
  const fmtMin = n => Number.isInteger(Number(n)) ? String(Number(n)) : Number(n).toFixed(1).replace(".", ",");
  const fGB = n => `${fmtMin(Number(n) || 0)} GB`;
  const fOxy = n => `${fmtMin(rD2(Number(n) || 0))} Tal`;
  const fMin = n => `${fmtMin(Math.max(0, Number(n) || 0))} min`;

  const openM = id => document.getElementById(id)?.classList.add("open");
  const closeM = id => document.getElementById(id)?.classList.remove("open");

  const getCustomBuiltin = bType => ensureCustomHabits().find(c => c.builtin === bType) || null;
  const isCustomBuiltinEnabled = bType => Boolean(getCustomBuiltin(bType)?.enabled !== false && getCustomBuiltin(bType));
  const getGoodFoodGoal = () => {
    const gf = getCustomBuiltin("food");
    return gf && gf.goal === "gain" ? "gain" : "stable";
  };
  const isFoodGain = () => false;
  const isFoodStable = () => false;
  const isPornPaid = () => false;

  function defCustomDiary() { return { folders: [{ id: "f1", name: "Generale", notes: [], photos: [] }], activeFolderId: "f1" }; }
  function normalizeDiaryObj(dRaw) {
    if (dRaw && Array.isArray(dRaw.folders) && dRaw.folders.length) {
      return {
        folders: dRaw.folders.map(f => ({
          id: f.id || ("f" + Math.random()),
          name: f.name || "Cartella",
          notes: Array.isArray(f.notes) ? f.notes : [],
          photos: Array.isArray(f.photos) ? f.photos : []
        })),
        activeFolderId: dRaw.activeFolderId || dRaw.folders[0].id
      };
    }
    return defCustomDiary();
  }

  function buildCustomCheckWeeks(ch, totalMonths = 2) {
    const mCount = Math.max(1, Number(totalMonths) || 2);
    const totalW = mCount * 4;
    const freq = ch?.freq || "daily";
    const baseDays = Array.isArray(ch?.scheduledDays) && ch.scheduledDays.length ? ch.scheduledDays.map(Number) : [...WEEKDAY_ORDER];
    const out = [];
    if (freq === "daily") {
      const days = normalizeDays(baseDays, 7);
      for (let w = 0; w < totalW; w++) out.push({ days: [...days] });
    } else if (freq === "weekly") {
      const perW = clamp(Math.round(Number(ch?.avgAmount) || 3), 1, 7);
      const days = DEFAULT_DAY_POOL.slice(0, perW);
      for (let w = 0; w < totalW; w++) out.push({ days: [...days] });
    } else {
      const mDays = clamp(Math.round(Number(ch?.avgAmount) || 12), 1, 28);
      for (let m = 0; m < mCount; m++) {
        const base = Math.floor(mDays / 4), rem = mDays % 4;
        for (let w = 0; w < 4; w++) {
          const cnt = clamp(base + (w < rem ? 1 : 0), 0, 7);
          out.push({ days: DEFAULT_DAY_POOL.slice(0, cnt) });
        }
      }
    }
    return out;
  }
  function normalizeCheckWeeks(arr, ch) {
    if (!Array.isArray(arr) || !arr.length) return buildCustomCheckWeeks(ch, 2);
    const cleaned = arr.map(row => ({
      days: Array.isArray(row?.days)
        ? [...new Set(row.days.map(Number).filter(x => x >= 0 && x <= 6))]
        : [...WEEKDAY_ORDER]
    }));
    return padToMultipleOf4(cleaned, a => ({ days: [...(a[a.length - 1]?.days || WEEKDAY_ORDER)] }));
  }
  function ensureCustomCheckWeeks(ch) {
    if (!ch) return [];
    ch.checkWeeks = normalizeCheckWeeks(ch.checkWeeks, ch);
    return ch.checkWeeks;
  }

  function defGoodFoodHabit() {
    return {
      id: "gh_food", builtin: "food", enabled: true,
      title: "Food", icon: "🍌", color: "#fb923c",
      goal: "stable", inputType: "counter", countUnit: "times", minsPerSess: 20, checkState: null, freq: "daily",
      reminderTime: "", scheduledDays: [...WEEKDAY_ORDER], spendsMoney: false, avgAmount: 2000, unitPrice: 1,
      balance: 0, waterSpent: 0, diary: defCustomDiary(), diaryOpen: false,
      today: 0, foodStepLog: [], halfOpen: false, halfDoneToday: false, validatedToday: false,
      weekValidated: false, weekCredited: 0, weekCounts: 0, weekCleanDays: 0,
      planWeeks: buildFoodProgram(2000, 2000, "stable", 2).map(x => x.kcal),
      checkWeeks: Array.from({ length: 8 }, () => ({ days: [...WEEKDAY_ORDER] })),
      foodMeals: defMeals(), targetKcal: 2500
    };
  }
  function defGoodPornHabit() {
    return {
      id: "gh_porn", builtin: "porn", enabled: true,
      title: "Porn", icon: "💓", color: "#818cf8",
      goal: "lose", inputType: "counter", countUnit: "times", minsPerSess: 20, checkState: null, freq: "weekly",
      reminderTime: "", scheduledDays: [...WEEKDAY_ORDER], spendsMoney: false, avgAmount: 12, unitPrice: 1,
      balance: 0, waterSpent: 0, diary: defCustomDiary(), diaryOpen: false,
      today: 0, halfOpen: false, halfDoneToday: false, validatedToday: false,
      weekValidated: false, weekCredited: 0, weekCounts: 0, weekCleanDays: 0,
      planWeeks: [3, 3, 3, 3, 2, 2, 1, 1],
      checkWeeks: Array.from({ length: 8 }, () => ({ days: [...WEEKDAY_ORDER] }))
    };
  }

  function ensureCustomHabits() {
    if (!Array.isArray(st.customHabits)) st.customHabits = [];
    const cleaned = [];
    let hasFood = false, hasPorn = false;
    let userCount = 0;

    st.customHabits.forEach((raw, idx) => {
      const ch = { ...raw };
      const tLow = String(ch.title || "").trim().toLowerCase();
      if (ch.builtin === "food" || ch.id === "gh_food" || (!ch.builtin && tLow === "food")) {
        if (hasFood) return;
        hasFood = true;
        ch.builtin = "food";
        ch.id = "gh_food";
        ch.title = "Food";
        ch.icon = "🍌";
        ch.color = "#fb923c";
        ch.goal = ch.goal === "gain" ? "gain" : "stable";
        ch.inputType = "counter";
        ch.freq = "daily";
        ch.reminderTime = "";
        if (!Array.isArray(ch.foodMeals) || !ch.foodMeals.length) ch.foodMeals = defMeals();
        ch.targetKcal = Math.max(500, Number(ch.targetKcal || 2500));
        if (!Array.isArray(ch.foodStepLog)) ch.foodStepLog = [];
      } else if (ch.builtin === "porn" || ch.id === "gh_porn" || (!ch.builtin && tLow === "porn")) {
        if (hasPorn) return;
        hasPorn = true;
        ch.builtin = "porn";
        ch.id = "gh_porn";
        ch.title = "Porn";
        ch.icon = "💓";
        ch.color = "#818cf8";
        ch.goal = "lose";
        ch.inputType = "counter";
        if (ch.freq !== "daily" && ch.freq !== "weekly" && ch.freq !== "monthly") ch.freq = "weekly";
        ch.reminderTime = "";
      } else {
        if (userCount >= MAX_CUSTOM_HABITS) return;
        userCount++;
        ch.builtin = null;
        ch.id = ch.id || ("c" + (idx + 1));
        ch.title = (ch.title || `Habit ${userCount}`).trim() || `Habit ${userCount}`;
        if (!ch.icon) ch.icon = CUSTOM_ICONS[(userCount - 1) % CUSTOM_ICONS.length];
        if (!ch.color) ch.color = CUSTOM_COLORS[(userCount - 1) % CUSTOM_COLORS.length].hex;
        ch.inputType = ch.inputType === "check" ? "check" : "counter";
        ch.countUnit = ch.countUnit === "minutes" ? "minutes" : "times";
        ch.minsPerSess = Math.max(5, Number(ch.minsPerSess || 20));
        ch.reminderTime = typeof ch.reminderTime === "string" ? ch.reminderTime : "";
      }
      ch.enabled = ch.enabled !== false;
      ch.spendsMoney = false;
      ch.unitPrice = 1;
      ch.checkState = ch.checkState === "yes" || ch.checkState === "no" ? ch.checkState : null;
      ch.scheduledDays = Array.isArray(ch.scheduledDays) && ch.scheduledDays.length ? ch.scheduledDays.map(Number) : [...WEEKDAY_ORDER];
      ch.balance = Math.max(0, Number(ch.balance ?? 0));
      ch.waterSpent = Math.max(0, Number(ch.waterSpent ?? 0));
      ch.diary = normalizeDiaryObj(ch.diary);
      ch.diaryOpen = Boolean(ch.diaryOpen);
      ch.today = Math.max(0, Number(ch.today) || 0);
      ch.planWeeks = padToMultipleOf4(Array.isArray(ch.planWeeks) && ch.planWeeks.length ? ch.planWeeks : buildGradualSmokeWeeks(ch.avgAmount || 3, 2), a => a[a.length - 1] ?? 1);
      ch.checkWeeks = normalizeCheckWeeks(ch.checkWeeks, ch);
      cleaned.push(ch);
    });

    if (!hasFood) cleaned.push(defGoodFoodHabit());
    if (!hasPorn) cleaned.push(defGoodPornHabit());
    st.customHabits = cleaned;

    const enabledList = st.customHabits.filter(x => x.enabled !== false);
    if (!st.activeCustomEditId || !enabledList.some(x => x.id === st.activeCustomEditId)) {
      st.activeCustomEditId = enabledList[0]?.id || st.customHabits[0].id;
    }
    const diaryEligible = enabledList.filter(x => x.builtin !== "food" && x.builtin !== "porn");
    if (!st.activeDiaryHabitId || !diaryEligible.some(x => x.id === st.activeDiaryHabitId)) {
      st.activeDiaryHabitId = diaryEligible[0]?.id || enabledList[0]?.id || st.customHabits[0].id;
    }
    return st.customHabits;
  }
  function getEnabledCustomHabits() {
    return ensureCustomHabits().filter(c => c.enabled !== false);
  }
  function getUserCustomHabits() {
    return ensureCustomHabits().filter(c => !c.builtin);
  }
  function getActiveCustomHabit() {
    const list = getEnabledCustomHabits();
    return list.find(x => x.id === st.activeCustomEditId) || list[0] || ensureCustomHabits()[0];
  }
  function getActiveDiaryCustomHabit() {
    const list = getEnabledCustomHabits().filter(x => !x.builtin);
    const fb = list.length ? list : getEnabledCustomHabits();
    return fb.find(x => x.id === st.activeDiaryHabitId) || fb[0] || ensureCustomHabits()[0];
  }
  function isCustomHabitScheduledToday(ch, dk = st.currentDayKey) {
    if (!ch || ch.enabled === false) return false;
    if (ch?.startDate && dk < ch.startDate) return false;
    if (ch?.endDate && dk > ch.endDate) return false;
    if (ch?.schedMode === "monthly" && Array.isArray(ch.monthlyDays) && ch.monthlyDays.length) {
      return ch.monthlyDays.includes(Number(String(dk).slice(8, 10)));
    }
    if (ch?.schedMode === "repeat" && Number(ch.repeatEveryDays) > 1) {
      const s0 = ch.startDate || st.config?.startDate || st.currentDayKey;
      const diffD = Math.round((new Date(dk) - new Date(s0)) / 86400000);
      return diffD >= 0 && (diffD % Number(ch.repeatEveryDays)) === 0;
    }
    if (ch?.inputType === "check") {
      const cw = ensureCustomCheckWeeks(ch);
      const idx = weekProgramIndex(dk);
      const row = cw[Math.min(idx, Math.max(0, cw.length - 1))];
      const days = Array.isArray(row?.days) ? row.days : WEEKDAY_ORDER;
      return days.includes(weekdayOf(dk));
    }
    const days = Array.isArray(ch?.scheduledDays) && ch.scheduledDays.length ? ch.scheduledDays : WEEKDAY_ORDER;
    return days.includes(weekdayOf(dk));
  }
  function sortGoodHabitsForHome(list) {
    return list.slice().sort((a, b) => {
      const aBottom = a.builtin === "food" ? 1 : (a.builtin === "porn" ? 2 : 0);
      const bBottom = b.builtin === "food" ? 1 : (b.builtin === "porn" ? 2 : 0);
      if (aBottom !== bBottom) return aBottom - bBottom;
      const aTime = (a.reminderTime || "").trim();
      const bTime = (b.reminderTime || "").trim();
      if (aTime && bTime) return aTime.localeCompare(bTime);
      if (aTime && !bTime) return -1;
      if (!aTime && bTime) return 1;
      return 0;
    });
  }

  let selectedViewDayKey = null;
  let diaryModalSource = "master";
  let stashModalTarget = null;
  let quickFoodTargetHabitId = null;

  function getHomeViewDayKey() {
    if (selectedViewDayKey && weekKey(selectedViewDayKey) === weekKey(st.currentDayKey)) return selectedViewDayKey;
    return st.currentDayKey;
  }
  function getDayLogObj(dk, create = false) {
    if (!st.weekDayLogs || typeof st.weekDayLogs !== "object") st.weekDayLogs = {};
    if (!st.weekDayLogs[dk] && create) {
      st.weekDayLogs[dk] = { modeToday: {}, custom: {}, validated: {} };
    }
    return st.weekDayLogs[dk] || null;
  }
  function getModeValForDay(m, dk = getHomeViewDayKey()) {
    if (dk === st.currentDayKey) return Number(st.modeToday?.[m] || 0);
    const log = getDayLogObj(dk, false);
    if (log && log.modeToday && log.modeToday[m] !== undefined) return Number(log.modeToday[m] || 0);
    if (dk < st.currentDayKey) {
      const hist = (st.dailyHistory || []).find(x => x.date === dk);
      if (hist) {
        if (m === "smoke") return Number(hist.smoked || 0);
        return Number(hist[m] || 0);
      }
    }
    return 0;
  }
  function setModeValForDay(m, dk, val) {
    if (dk === st.currentDayKey) { st.modeToday[m] = val; return; }
    const log = getDayLogObj(dk, true);
    if (!log.modeToday) log.modeToday = {};
    log.modeToday[m] = val;
    if (dk < st.currentDayKey) {
      const hist = (st.dailyHistory || []).find(x => x.date === dk);
      if (hist) {
        if (m === "smoke") hist.smoked = val;
        else hist[m] = val;
      }
    }
  }
  function getCustomDayState(ch, dk = getHomeViewDayKey()) {
    if (dk === st.currentDayKey) {
      return {
        today: Number(ch.today || 0),
        checkState: ch.checkState || null,
        validatedToday: Boolean(ch.validatedToday),
        foodStepLog: Array.isArray(ch.foodStepLog) ? ch.foodStepLog : []
      };
    }
    const log = getDayLogObj(dk, false);
    const entry = log?.custom?.[ch.id];
    if (entry) {
      return {
        today: Number(entry.today || 0),
        checkState: entry.checkState || null,
        validatedToday: Boolean(entry.validatedToday),
        foodStepLog: Array.isArray(entry.foodStepLog) ? entry.foodStepLog : []
      };
    }
    return { today: 0, checkState: null, validatedToday: false, foodStepLog: [] };
  }
  function setCustomDayState(ch, dk, patch) {
    if (dk === st.currentDayKey) {
      Object.assign(ch, patch);
      return;
    }
    const log = getDayLogObj(dk, true);
    if (!log.custom) log.custom = {};
    const prev = log.custom[ch.id] || { today: 0, checkState: null, validatedToday: false, foodStepLog: [] };
    log.custom[ch.id] = { ...prev, ...patch };
  }
  function getTimeValidatedForDay(m, dk = getHomeViewDayKey()) {
    if (dk === st.currentDayKey) return Boolean(st.sessionValidatedToday?.[m]);
    const log = getDayLogObj(dk, false);
    return Boolean(log?.validated?.[m]);
  }
  function setTimeValidatedForDay(m, dk, val) {
    if (dk === st.currentDayKey) { st.sessionValidatedToday[m] = Boolean(val); return; }
    const log = getDayLogObj(dk, true);
    if (!log.validated) log.validated = {};
    log.validated[m] = Boolean(val);
  }
  function syncPrimaryCustomMirror() {
    const list = getEnabledCustomHabits(), first = list[0] || ensureCustomHabits()[0];
    if (!first) return;
    st.config.custom = {
      title: first.title, icon: first.icon, color: first.color,
      freq: first.freq, goal: first.goal, spendsMoney: false,
      avgAmount: first.avgAmount, unitPrice: 1
    };
    st.weekPrograms.custom = (first.planWeeks || [3]).map(l => ({ limit: l }));
    st.modeToday.custom = rD2(list.reduce((a, ch) => a + Math.max(0, Number(ch.today) || 0), 0));
    let oxySum = 0, oxyWater = 0;
    ensureCustomHabits().forEach(ch => {
      oxySum = rD2(oxySum + (Number(ch.balance) || 0));
      oxyWater = rD2(oxyWater + (Number(ch.waterSpent) || 0));
    });
    st.balances.custom = 0;
    st.balances.customFree = oxySum;
    st.waterSpentByMode.custom = 0;
    st.waterSpentByMode.customFree = oxyWater;
  }

  const isCustomPaid = () => false;
  const isCustomDaily = (ch = getActiveCustomHabit()) => (ch?.freq || "daily") === "daily";
  const getCustomGoal = (ch = getActiveCustomHabit()) => ch?.goal || "lose";
  const getModeColor = m => (m === "custom" ? (getActiveCustomHabit()?.color || st.config?.custom?.color || "#a3e635") : (MODE_COLORS[m]?.col || "#fbbf24"));
  const usesHourglass = m => (m === "fitness" || m === "zen") || m === "custom";
  const roundMode = (m, n) => usesHourglass(m) ? rD2(n) : rD4(n);
  const fmtModeVal = (n, mode = st.activeMode, html = true, chObj = null) => {
    if (mode === "smoke") return fEG(n);
    if (mode === "sober") return html ? fEL(n) : `${fE(n).replace(" €", "")} €L̸`;
    if (mode === "food") return fECal(n);
    if (mode === "porn") return chObj ? fOxy(n) : fGB(n);
    if (mode === "bet") return fEBet(n);
    if (mode === "custom") return fOxy(n);
    return fMin(n);
  };
  const isEuroMode = m => m === "smoke" || m === "sober" || m === "food" || m === "bet";
  const isOxygenMode = m => m === "custom";

  const dKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addD = (k, n) => { const dt = new Date(k + "T12:00:00"); dt.setDate(dt.getDate() + n); return dKey(dt); };
  const dShort = k => { const p = k.split("-"); return p.length === 3 ? `${p[2]}/${p[1]}` : k; };
  const dBet = (a, b) => Math.max(0, Math.floor((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000));
  const weekdayOf = k => new Date(k + "T12:00:00").getDay();
  const monthKey = k => String(k || dKey()).slice(0, 7);
  const weekKey = k => { const dt = new Date((k || dKey()) + "T12:00:00"); return addD(k || dKey(), -((dt.getDay() + 6) % 7)); };
  const daysInMonth = k => { const d = new Date(k + "T12:00:00"); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };

  function getWarmupInfo(k = st.currentDayKey) {
    const start = st.config?.startDate || k || dKey();
    const wd = weekdayOf(start);
    if (wd === 1) return { hasWarmup: false, inWarmup: false, firstMonday: start, remainingDays: 7, start };
    const firstMonday = addD(weekKey(start), 7);
    const remainingDays = Math.max(1, Math.min(6, dBet(start, firstMonday)));
    return { hasWarmup: true, inWarmup: (k || dKey()) < firstMonday, firstMonday, remainingDays, start };
  }
  const weekProgramIndex = k => {
    const wu = getWarmupInfo(k);
    return wu.inWarmup ? 0 : Math.max(0, Math.floor(dBet(wu.firstMonday, k || st.currentDayKey) / 7));
  };

  function buildGradualSmokeWeeks(startVal, totalMonths = 1, exponent = 0.78) {
    const s = Math.max(1, Math.round(Number(startVal) || 1));
    const totalWeeks = Math.max(4, totalMonths * 4), out = [];
    for (let w = 0; w < totalWeeks; w++) {
      out.push(Math.max(1, Math.round(s - (s - 1) * Math.pow(w / Math.max(1, totalWeeks - 1), exponent))));
    }
    for (let i = 1; i < out.length; i++) if (out[i] > out[i - 1]) out[i] = out[i - 1];
    return out;
  }
  function buildGradualWeeklyLimits(monthlyAvg, totalMonths = 2) {
    const wStart = Math.max(0, Math.round((Number(monthlyAvg) || 0) / 4));
    const totalWeeks = Math.max(4, totalMonths * 4), out = [];
    for (let w = 0; w < totalWeeks; w++) {
      if (w < 4) out.push({ limit: wStart });
      else out.push({ limit: Math.max(0, Math.round(wStart * Math.max(0.25, 1 - ((w - 3) / Math.max(1, totalWeeks - 3)) * 0.7))) });
    }
    return out;
  }
  function buildFoodProgram(avgKcal, targetKcal, goal, totalMonths = 2) {
    const a = Math.max(500, Math.round(Number(avgKcal) || 2000));
    const weeks = Math.max(4, totalMonths * 4);
    if (goal === "stable") return Array.from({ length: weeks }, () => ({ kcal: Math.round(a / 50) * 50 }));
    let t = Math.max(500, Math.round(Number(targetKcal) || (goal === "gain" ? a + 600 : Math.max(1000, a - 400))));
    if (goal === "lose" && t >= a) t = Math.max(800, a - 400);
    if (goal === "gain" && t <= a) t = a + 600;
    const out = [];
    for (let w = 0; w < weeks; w++) {
      out.push({ kcal: Math.max(500, Math.round((a + (t - a) * (w / Math.max(1, weeks - 1))) / 50) * 50) });
    }
    return out;
  }
  function defMeals() {
    return [
      { id: "m1", name: "Colazione", enabled: true, kcal: 350 },
      { id: "m2", name: "Pranzo", enabled: true, kcal: 700 },
      { id: "m3", name: "Spuntino", enabled: true, kcal: 250 },
      { id: "m4", name: "Cena", enabled: true, kcal: 700 }
    ];
  }
  const getActiveFoodMeals = (ch = null) => {
    const src = ch && Array.isArray(ch.foodMeals) ? ch.foodMeals : (st.config?.food?.meals || defMeals());
    return src.filter(x => x.enabled);
  };
  const getFoodMealsSum = (ch = null) => getActiveFoodMeals(ch).reduce((a, m) => a + Math.max(50, Number(m.kcal) || 0), 0);
  const getFoodFinalGoal = () => Number(st.config?.food?.targetKcalLose ?? st.config?.food?.targetKcal ?? 1800);
  const getGoodFoodTarget = (ch = getCustomBuiltin("food"), k = st.currentDayKey) => {
    if (!ch) return 2000;
    if (ch.goal !== "gain") return getFoodMealsSum(ch);
    const arr = Array.isArray(ch.planWeeks) && ch.planWeeks.length ? ch.planWeeks : [Number(ch.targetKcal || 2500)];
    return Math.max(500, Number(arr[Math.min(weekProgramIndex(k), arr.length - 1)] || ch.targetKcal || 2500));
  };
  const computeGoodFoodOxy = (ch, curVal) => {
    if (!ch) return 0;
    const baseSum = getFoodMealsSum(ch);
    if (ch.goal === "gain") {
      const surplus = Math.max(0, Math.round((Number(curVal) || 0) - baseSum));
      return rD2(surplus / CAL_PER_OXY);
    }
    if ((Number(curVal) || 0) <= 0) return 0;
    return Math.abs((Number(curVal) || 0) - baseSum) <= 150 ? 1 : 0;
  };

  function normalizeDays(days, fb = 3) {
    if (Array.isArray(days) && days.length) {
      const c = [...new Set(days.map(Number).filter(x => x >= 0 && x <= 6))];
      if (c.length) return c;
    }
    return DEFAULT_DAY_POOL.slice(0, Math.max(1, Math.min(7, Math.round(Number(fb) || 3))));
  }
  function getWeekProgram(mode, k = st.currentDayKey) {
    const wu = getWarmupInfo(k), idx = weekProgramIndex(k), arr = st.weekPrograms?.[mode];
    if (Array.isArray(arr) && arr.length) {
      const row = arr[Math.min(idx, arr.length - 1)] || arr[arr.length - 1];
      if (mode === "sober" || mode === "porn" || mode === "bet" || mode === "custom") {
        const baseLim = Math.max(0, Number(row?.limit ?? 2));
        if (wu.inWarmup && (mode !== "custom" || !isCustomDaily())) {
          return { limit: baseLim > 0 ? Math.max(1, Math.round(baseLim * (wu.remainingDays / 7))) : 0 };
        }
        return { limit: baseLim };
      }
      if (mode === "food") return { kcal: Math.max(500, Number(row?.kcal ?? 2000)) };
      const days = normalizeDays(row?.days, row?.sessions ?? st.sessionPlan?.[mode]?.perWeek ?? 3);
      let sessCount = days.length;
      if (wu.inWarmup) {
        sessCount = 0;
        const endW = addD(wu.firstMonday, -1);
        for (let d = wu.start; d <= endW; d = addD(d, 1)) if (isScheduledDay(mode, d)) sessCount++;
      }
      return {
        minutes: Math.max(5, Math.round(Number(row?.minutes ?? st.sessionPlan?.[mode]?.minutes ?? (mode === "fitness" ? 45 : 20)))),
        sessions: Math.max(0, sessCount),
        days
      };
    }
    if (mode === "sober" || mode === "porn" || mode === "bet" || mode === "custom") return { limit: 2 };
    if (mode === "food") return { kcal: 2000 };
    const days = normalizeDays(null, st.sessionPlan?.[mode]?.perWeek ?? 3);
    return { minutes: Math.max(5, Number(st.sessionPlan?.[mode]?.minutes) || (mode === "fitness" ? 45 : 20)), sessions: days.length, days };
  }
  function isScheduledDay(mode, k = st.currentDayKey) {
    if (mode === "custom") return getEnabledCustomHabits().some(ch => isCustomHabitScheduledToday(ch, k));
    if (mode !== "fitness" && mode !== "zen") return true;
    const ov = st.scheduleOverrides?.[mode];
    if (ov?.skipped?.includes(k)) return false;
    if (ov?.added?.includes(k)) return true;
    const idx = weekProgramIndex(k), arr = st.weekPrograms?.[mode];
    const row = Array.isArray(arr) && arr.length ? (arr[Math.min(idx, arr.length - 1)] || arr[arr.length - 1]) : null;
    return normalizeDays(row?.days, row?.sessions ?? st.sessionPlan?.[mode]?.perWeek ?? 3).includes(weekdayOf(k));
  }
  function nextScheduledLabel(mode, k = st.currentDayKey) {
    for (let i = 1; i <= 7; i++) {
      const nk = addD(k, i);
      if (isScheduledDay(mode, nk)) return `${WEEKDAY_FULL[weekdayOf(nk)]} (${dShort(nk)})`;
    }
    return "Prossima settimana";
  }
  const monthlySessionGoal = (mode, k = st.currentDayKey) => {
    const ms = `${monthKey(k)}-01`;
    const startD = st.config?.startDate && monthKey(st.config.startDate) === monthKey(k) ? st.config.startDate : ms;
    const td = daysInMonth(k);
    let c = 0;
    for (let d = 0; d < td; d++) {
      const dk = addD(ms, d);
      if (dk >= startD && isScheduledDay(mode, dk)) c++;
    }
    return c;
  };
  const monthlyDailyTarget = (mode, k = st.currentDayKey) => {
    if (mode === "sober" || mode === "porn" || mode === "bet" || (mode === "custom" && !isCustomDaily())) {
      const mIdx = Math.floor(weekProgramIndex(k) / 4), arr = st.weekPrograms?.[mode] || [{ limit: 2 }];
      let s = 0;
      for (let i = 0; i < 4; i++) s += Number(arr[Math.min(mIdx * 4 + i, arr.length - 1)]?.limit || 0);
      return Math.round(s * 10) / 10;
    }
    if (mode === "food") return getWeekProgram("food", k).kcal * daysInMonth(k);
    const ms = `${monthKey(k)}-01`, td = daysInMonth(k);
    let e = 0;
    for (let d = 0; d < td; d++) e += tgtFor(addD(ms, d), mode);
    return Math.round(e * 10) / 10;
  };
  function getWeeklyBadTotal(mode, k = st.currentDayKey) {
    const wk = weekKey(k), end = addD(wk, 6), hm = new Map();
    (st.dailyHistory || []).forEach(x => { if (x.date >= wk && x.date <= end && !x.frozen) hm.set(x.date, Number(x[mode] || 0)); });
    if (!isFrozenDay(st.currentDayKey) && st.currentDayKey >= wk && st.currentDayKey <= end) {
      hm.set(st.currentDayKey, Number(st.modeToday[mode] || 0));
    }
    let tot = 0; hm.forEach(v => tot += v);
    return rD2(tot);
  }
  function getCustomHabitWeekTotal(ch, k = st.currentDayKey) {
    const wk = weekKey(k), end = addD(wk, 6);
    let tot = 0;
    for (let d = wk; d <= end; d = addD(d, 1)) {
      if (isFrozenDay(d)) continue;
      tot += Number(getCustomDayState(ch, d).today || 0);
    }
    return rD2(tot);
  }
  const getSoberWeekTotal = k => getWeeklyBadTotal("sober", k);
  const getPornWeekTotal = k => {
    const pornCh = getCustomBuiltin("porn");
    if (pornCh && pornCh.enabled !== false) return getCustomHabitWeekTotal(pornCh, k);
    return getWeeklyBadTotal("porn", k);
  };
  const getBetWeekTotal = k => getWeeklyBadTotal("bet", k);

  function ensurePeriods(k = st.currentDayKey) {
    const mk = monthKey(k), wk = weekKey(k);
    if (st.monthKey !== mk) {
      st.monthKey = mk;
      st.monthTotals = { sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 };
      st.monthSessionCounts = { fitness: 0, zen: 0 };
    }
    if (st.weekKey !== wk) {
      st.weekKey = wk;
      st.soberWeekCredited = 0; st.soberWeekValidated = false;
      st.pornWeekCredited = 0; st.pornWeekValidated = false;
      st.betWeekCredited = 0; st.betWeekValidated = false;
      st.customWeekCredited = 0; st.customWeekValidated = false;
      st.weekCounts = { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 };
      st.weekCleanDays = { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 };
      ensureCustomHabits().forEach(ch => { ch.weekCredited = 0; ch.weekValidated = false; ch.weekCounts = 0; ch.weekCleanDays = 0; });
      ["fitness", "zen"].forEach(m => {
        st.sessionWeek[m] = { count: 0, earned: 0, bonusPaid: false, weekKey: wk };
        st.weekSessions[m] = 0;
      });
    }
    if (st.iceberg.month !== mk) st.iceberg = { month: mk, used: 0, dates: [] };
    if (!st.quick15 || st.quick15.month !== mk) st.quick15 = { month: mk, fitness: 0, zen: 0 };
  }

  const isFrozenDay = k => Array.isArray(st.iceberg?.dates) && st.iceberg.dates.includes(k);
  const onClick = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
  const setHtml = (id, h) => { const el = document.getElementById(id); if (el) el.innerHTML = h; };
  const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  const setV = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };
  function padToMultipleOf4(arr, fillFn) {
    const out = Array.isArray(arr) ? arr.slice() : [];
    while (out.length === 0 || out.length % 4 !== 0) out.push(fillFn(out));
    return out;
  }
  function defGarage() {
    return {
      bike: { owned: false, progress: 0, daysActive: 0, selling: false, sellTargetTs: 0, sellPrice: 500 },
      moto: { owned: false, progress: 0, daysActive: 0, selling: false, sellTargetTs: 0, sellPrice: 2000 },
      car: { owned: false, progress: 0, daysActive: 0, selling: false, sellTargetTs: 0, sellPrice: 5000 }
    };
  }
  function defFitnessProgression() {
    return [
      ...[0, 1, 2, 3].map(() => ({ minutes: 45, sessions: 3, days: [1, 3, 5] })),
      ...[0, 1, 2, 3].map(() => ({ minutes: 50, sessions: 3, days: [1, 3, 5] }))
    ];
  }
  function defZenProgression() {
    return [
      ...[0, 1, 2, 3].map(() => ({ minutes: 20, sessions: 3, days: [1, 3, 5] })),
      ...[0, 1, 2, 3].map(() => ({ minutes: 25, sessions: 3, days: [1, 3, 5] }))
    ];
  }
  function defSoilAddedToday() {
    return { butts: 0, caps: 0, wrappers: 0, bananas: 0, tissues: 0, chips: 0, custom: 0, pebbles: 0, shells: 0 };
  }
  function capStandardBadHabits(list) {
    const clean = Array.isArray(list) ? list.filter(x => STD_BAD_HABITS.includes(x)) : ["smoke", "sober"];
    const out = [...new Set(clean)].slice(0, MAX_BAD_HABITS);
    return out.length ? out : ["smoke", "sober"];
  }
  function defState() {
    const t = dKey();
    const defaultCfg = window.GardenEngine ? window.GardenEngine.cloneConfig() : {};
    return {
      zScaled: true, activeMode: "smoke", activeTab: "view-home",
      enabledBadHabits: ["smoke", "sober"], allBadDefaulted: true,
      roomLightsOn: true,
      balances: {
        smoke: 0, sober: 0, food: 0, foodGain: 0, porn: 0,
        pornMoney: 0, bet: 0, custom: 0, customFree: 0, fitness: 0, zen: 0
      },
      waterSpentByMode: {
        smoke: 0, sober: 0, food: 0, foodGain: 0, porn: 0,
        pornMoney: 0, bet: 0, custom: 0, customFree: 0
      },
      lv5Breaks: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 },
      stash: { smoke: 0, sober: 0, food: 0, goodFood: 0, porn: 0, bet: 0, custom: 0 },
      foodStashItems: [],
      goodFoodStashItems: [],
      stashOpen: { smoke: false, sober: false, food: false, goodFood: false, porn: false, bet: false, custom: false },
      customDiary: defCustomDiary(),
      activeCustomEditId: "gh_food",
      activeDiaryHabitId: "gh_food",
      customHabits: [defGoodFoodHabit(), defGoodPornHabit()],
      weekDayLogs: {},
      stashSavedToday: { smoke: 0, sober: 0, food: 0, goodFood: 0, porn: 0, bet: 0, custom: 0 },
      stashTilt: 0, pornCinemaIdx: 0, warehouse: { water: 0, fert: 0 },
      soilAddedToday: defSoilAddedToday(),
      sessionValidatedToday: { fitness: false, zen: false },
      sessionCreditedMinToday: { fitness: 0, zen: 0 },
      euroSubOpen: false, oxygenSubOpen: false,
      hgVisualDrop: { fitness: 0, zen: 0, lastTickTs: Date.now() },
      scheduleOverrides: { fitness: { added: [], skipped: [] }, zen: { added: [], skipped: [] } },
      sessionsToday: { fitness: 0, zen: 0 },
      modeToday: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 },
      foodStepLog: [], foodGainBananasToday: 0, foodLoseWrappersToday: 0,
      modeExtraFiveCount: { fitness: 0, zen: 0 },
      modeQuick15Today: { fitness: 0, zen: 0 },
      quick15: { month: t.slice(0, 7), fitness: 0, zen: 0 },
      stepsToday: 0, stepsCreditedMinToday: 0,
      healthConnect: { connected: false, lastSyncTs: 0 },
      zenAudioSecToday: 0, zenAudioCreditedMinToday: 0,
      zenAudioMode: "binaural", zenBinauralIdx: 1, zenSongIdx: 0,
      soberValidatedToday: false, soberWeekValidated: false, soberWeekCredited: 0,
      pornValidatedToday: false, pornWeekValidated: false, pornWeekCredited: 0,
      betValidatedToday: false, betWeekValidated: false, betWeekCredited: 0,
      customValidatedToday: false, customWeekValidated: false, customWeekCredited: 0,
      modeTargets: { smoke: 7, sober: 2, food: 2000, porn: 3, bet: 2, custom: 5, fitness: 30, zen: 20 },
      weekCleanDays: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 },
      sessionPlan: { fitness: { minutes: 45, perWeek: 3 }, zen: { minutes: 20, perWeek: 3 } },
      weekPrograms: {
        sober: [{ limit: 2 }, { limit: 2 }, { limit: 2 }, { limit: 2 }, { limit: 2 }, { limit: 1 }, { limit: 1 }, { limit: 1 }],
        food: buildFoodProgram(2000, 1800, "lose", 2),
        porn: [{ limit: 3 }, { limit: 3 }, { limit: 3 }, { limit: 3 }, { limit: 2 }, { limit: 2 }, { limit: 1 }, { limit: 1 }],
        bet: [{ limit: 2 }, { limit: 2 }, { limit: 2 }, { limit: 2 }, { limit: 1 }, { limit: 1 }, { limit: 1 }, { limit: 1 }],
        custom: [{ limit: 5 }, { limit: 5 }, { limit: 4 }, { limit: 4 }, { limit: 3 }, { limit: 3 }, { limit: 2 }, { limit: 1 }],
        fitness: defFitnessProgression(),
        zen: defZenProgression()
      },
      difficultySliders: { smoke: {}, sober: {}, food: {}, porn: {}, bet: {}, custom: {}, fitness: {}, zen: {} },
      collapsedMonths: {},
      sessionWeek: {
        fitness: { count: 0, earned: 0, bonusPaid: false, weekKey: "" },
        zen: { count: 0, earned: 0, bonusPaid: false, weekKey: "" }
      },
      monthSessionCounts: { fitness: 0, zen: 0 },
      weekSessions: { fitness: 0, zen: 0 },
      weekCounts: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 },
      weekKey: weekKey(t),
      monthTotals: { sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 },
      monthKey: t.slice(0, 7),
      planWeekOffset: { fitness: 0, zen: 0 },
      iceberg: { month: t.slice(0, 7), used: 0, dates: [] },
      walletSavedFilters: { smoke: true, sober: false, food: false, bet: false, custom: false },
      walletDedicatedFilters: { fitness: true, zen: false },
      gardenWaterCurrency: "euro",
      hourglass: {
        fitness: { flips: 0, lastTickTs: Date.now(), bonus50: false, bonus200: false },
        zen: { flips: 0, lastTickTs: Date.now(), bonus50: false, bonus200: false },
        food: { flips: 0, lastTickTs: Date.now(), bonus50: false, bonus200: false },
        porn: { flips: 0, lastTickTs: Date.now(), bonus50: false, bonus200: false },
        custom: { flips: 0, lastTickTs: Date.now(), bonus50: false, bonus200: false }
      },
      piggyBreaks: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0 },
      gadgetsUnlocked: false,
      gadgets: { zenTrataka: 0, fitnessPhotos: [], soberReactions: [], soberStroop: [], smokeBpms: [] },
      halfCigOpen: false, halfCigDoneToday: false, halfCigMark: null,
      halfSoberOpen: false, halfSoberDoneToday: false, halfSoberMark: null,
      halfFoodOpen: false, halfFoodDoneToday: false, halfFoodMark: null,
      halfPornOpen: false, halfPornDoneToday: false, halfPornMark: null,
      halfBetOpen: false, halfBetDoneToday: false, halfBetMark: null,
      halfCustomOpen: false, halfCustomDoneToday: false, halfCustomMark: null,
      config: {
        mode: "pouch", avgDailyCigs: 12, smokeYears: 10, smokeQuitDate: "",
        smokeClinical: { age: 32, fev1Pct: null, fvcPct: null, spo2Pct: null, cough: "none", breath: "none" },
        gramsPerCig: 0.75, packPrice: 6, packGrams: 30, packCigs: 20, startDate: t,
        alcohol: { avgMonthlyDrinks: 8, avgDailyDrinks: 0.27, drinkPrice: 3.5, years: 5, binge: "none", sleep: "good" },
        food: {
          goal: "lose", avgDailyKcal: 2000, targetKcal: 1800, targetKcalLose: 1800, targetKcalGain: 3000,
          pricePer100Kcal: 0.50, meals: defMeals(), heightCm: 175, weightKg: 72, age: 30, sex: "M", waistCm: null, activity: "mod"
        },
        porn: { avgMonthlyEpisodes: 12, spendsMoney: false, pricePerEpisode: 5, anatomy: "male", years: 5, duration: "med" },
        bet: { avgMonthlyBets: 8, betPrice: 10, years: 3, stress: "none" },
        fitnessBio: { restBpm: null },
        zenBio: { stress: 5 },
        custom: { title: "Good Habit", icon: "🌟", color: "#a3e635", freq: "daily", goal: "lose", spendsMoney: false, avgAmount: 3, unitPrice: 1 }
      },
      gardenAccessUntil: 0,
      gainCreditedMin: { sport: 0, zen: 0 },
      gardenCollapsed: { dedicate: false, nutri: false, boost: false },
      gardenEngineConfig: defaultCfg,
      sandboxComboProfiles: {},
      comboDefaultsVersion: 3,
      sandboxCheckedKeys: [],
      lifecyclePresets: [],
      activeLifecyclePresetId: null,
      planTargets: buildGradualSmokeWeeks(12, 2),
      currentDayKey: t, lastRealDateKey: t,
      todaySmoked: 0, todayVideosWatched: 0, todayVideoEarnings: 0,
      piggyTotal: 0, vaultEarningsTotal: 0, totalVideosEver: 0,
      waterPurchased: 0, fertPurchased: 0, withdrawnTotal: 0,
      smokeHours: new Array(24).fill(0), soberHours: new Array(24).fill(0),
      foodHours: new Array(24).fill(0), pornHours: new Array(24).fill(0),
      betHours: new Array(24).fill(0), customHours: new Array(24).fill(0),
      challengeTimers: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 },
      challengeCloversUsedByMode: { smoke: [], sober: [], food: [], porn: [], bet: [], custom: [], fitness: [], zen: [] },
      challengeCloverSavedCampsByMode: { smoke: [], sober: [], food: [], porn: [], bet: [], custom: [], fitness: [], zen: [] },
      challengeSessions: { fitness: 0, zen: 0 },
      bunker: { base: 0, daysAged: 0, totalDeposited: 0, unlockedCamps: [] },
      lighthouseClaimed: [],
      garage: defGarage(), aiKey: "", simAmount: 100,
      aiChats: { smoke: [{ role: "bot", text: "Ciao! 👋 Sono Piggy Smoke AI, Personal Trainer e Maestro Zen! Dimmi pure come ti senti oggi!" }] },
      dailyHistory: [], tokenHistory: [], payoutHistory: [],
      activeStatsPanel: null, statsRange: 7, historyFilter: "all", selectedCampIdx: 0,
      payMethod: "PayPal", tutorialDone: false,
      profile: { name: "Ospite", email: "", password: "", avatarIcon: "🐷" },
      dailySanctuary: {
        streak: 0, sealedDates: [], lastSealedDate: "",
        branchSteps: { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 }
      },
      simWeather: {
        todayRain: false, tomorrowRain: false, cataniaTemp: 20,
        windSpeedKmh: 8, cloudCover: 15, humidity: 55, solarIntensity: null
      },
      plant: {
        seedPurchased: false, cycleDay: 1, energyLevel: 0, waterLevel: 0, sunLevel: 50,
        internalTempC: 20.0, darkHours: 0, lightHours: 0,
        lastAirExchange: 0.02, lastNetWaterH: 0, lastStatusLabel: "Vaso Vuoto",
        lastReasons: [],
        shutterLevel: 0, windowLevel: 0, shutterChangedTs: 0, windowChangedTs: 0,
        shutter34StartTs: 0, lastFullSunTs: Date.now(), windExposure: 0, heatExposure: 0,
        stressLevel: 0, fertLevel: 0, lastEnergyTs: Date.now(), lastDecayTs: Date.now(),
        lastFertTs: 0, lastWaterTs: 0, waterTrend: "none", fertInvested: 0,
        liveEarnedZ: 0, lastYieldTs: Date.now(), customStage: null,
        energyZeroSinceTs: null, energyZeroHours: 0,
        soil: { butts: 0, caps: 0, wrappers: 0, bananas: 0, tissues: 0, chips: 0, custom: 0, pebbles: 0, shells: 0 },
        boostInventory: { water: 0, gum: 0, walk: 0, care: 0, mem: 0, radio: 0, tv: 0 },
        potions: { waterEnd: 0, gumEnd: 0, walkEnd: 0, sunEnd: 0, memEnd: 0, radioEnd: 0, tvEnd: 0 },
        potionCapMs: { waterEnd: 3600000, gumEnd: 3600000, walkEnd: 3600000, sunEnd: 3600000, memEnd: 3600000, radioEnd: 3600000, tvEnd: 3600000 },
        usedToday: { water: false, gum: false, walk: false, care: false, mem: false, radio: false, tv: false },
        activeAppliances: []
      },
      sandbox: {
        timeMode: "auto", skyHourOffset: 0, piggyTime: null, jarTime: null,
        piggyLvls: {}, jarCap: null, plantSad: false, plantHot: false, plantCold: false,
        windOverride: null, windAuto: false
      }
    };
  }

  let st = load();
  ensureCustomHabits();
  function load() {
    try {
      const r = localStorage.getItem(KEY);
      if (!r) return defState();
      const p = JSON.parse(r), d = defState();
      const normW = (arr, m) => (!Array.isArray(arr) || !arr.length)
        ? d.weekPrograms[m]
        : arr.map(row => {
            const days = normalizeDays(row?.days, row?.sessions ?? d.sessionPlan[m].perWeek);
            return { minutes: Math.max(5, Math.round(Number(row?.minutes ?? d.sessionPlan[m].minutes))), sessions: days.length, days };
          });
      const badHabits = capStandardBadHabits(p.enabledBadHabits);
      const mealsArr = Array.isArray(p.config?.food?.meals) && p.config.food.meals.length ? p.config.food.meals : d.config.food.meals;
      const zMode = (p.zenAudioMode === "solfeggio" || p.zenAudioMode === "music") ? "music" : "binaural";
      const soilLoaded = { ...d.plant.soil, ...(p.plant?.soil || {}) };
      delete soilLoaded.shards;
      delete soilLoaded.beats;
      const tLose = Number(p.config?.food?.targetKcalLose ?? p.config?.food?.targetKcal ?? 1800);
      const tGain = Number(p.config?.food?.targetKcalGain ?? 3000);
      const gwCur = (p.gardenWaterCurrency === "oxygen" || p.gardenWaterCurrency === "euro") ? p.gardenWaterCurrency : "euro";
      const diaryLoaded = normalizeDiaryObj(p.customDiary);
      const seedPurchased = Boolean(p.plant?.seedPurchased);
      const loadedWater = (!seedPurchased && (p.plant?.lastWaterTs || 0) === 0 && (p.waterPurchased || 0) === 0)
        ? 0
        : Number(p.plant?.waterLevel ?? 0);

      const customHabitsLoaded = Array.isArray(p.customHabits) && p.customHabits.length
        ? p.customHabits.map((ch, idx) => ({
            ...ch,
            id: ch.id || ("c" + (idx + 1)),
            title: ch.title || "Custom",
            icon: ch.icon || "🎯",
            color: ch.color || "#a3e635",
            goal: ch.goal || "lose",
            inputType: ch.inputType === "check" ? "check" : "counter",
            countUnit: ch.countUnit === "minutes" ? "minutes" : "times",
            minsPerSess: Math.max(5, Number(ch.minsPerSess || 20)),
            reminderTime: typeof ch.reminderTime === "string" ? ch.reminderTime : "",
            enabled: ch.enabled !== false,
            checkState: ch.checkState === "yes" || ch.checkState === "no" ? ch.checkState : null,
            freq: ch.freq || "daily",
            scheduledDays: Array.isArray(ch.scheduledDays) && ch.scheduledDays.length ? ch.scheduledDays.map(Number) : [...WEEKDAY_ORDER],
            spendsMoney: false,
            avgAmount: Math.max(1, Number(ch.avgAmount) || 3),
            unitPrice: 1,
            balance: Number(ch.balance ?? 0),
            waterSpent: Number(ch.waterSpent ?? 0),
            diary: normalizeDiaryObj(ch.diary || (idx === 0 ? diaryLoaded : null)),
            diaryOpen: Boolean(ch.diaryOpen),
            today: Math.max(0, Number(ch.today) || 0),
            foodStepLog: Array.isArray(ch.foodStepLog) ? ch.foodStepLog : [],
            foodMeals: Array.isArray(ch.foodMeals) && ch.foodMeals.length ? ch.foodMeals : undefined,
            targetKcal: ch.targetKcal ? Math.max(500, Number(ch.targetKcal)) : 2500,
            halfOpen: Boolean(ch.halfOpen),
            halfDoneToday: Boolean(ch.halfDoneToday),
            validatedToday: Boolean(ch.validatedToday),
            weekValidated: Boolean(ch.weekValidated),
            weekCredited: Number(ch.weekCredited || 0),
            weekCounts: Number(ch.weekCounts || 0),
            weekCleanDays: Number(ch.weekCleanDays || 0),
            planWeeks: padToMultipleOf4(Array.isArray(ch.planWeeks) && ch.planWeeks.length ? ch.planWeeks : buildGradualSmokeWeeks(ch.avgAmount || 3, 2), a => a[a.length - 1] ?? 1),
            checkWeeks: normalizeCheckWeeks(ch.checkWeeks, ch)
          }))
        : null;

      let loadedComboProfiles = (p.sandboxComboProfiles && typeof p.sandboxComboProfiles === "object") ? p.sandboxComboProfiles : {};
      if (Number(p.comboDefaultsVersion || 0) < 3) {
        const migrated = {};
        Object.keys(loadedComboProfiles).forEach(ck => {
          const prof = { ...loadedComboProfiles[ck] };
          delete prof.shutterTempPushC;
          delete prof.windowTempPushC;
          delete prof.windPushFanC;
          delete prof.windPushMediumC;
          delete prof.windPushStrongC;
          if (Object.keys(prof).length) migrated[ck] = prof;
        });
        loadedComboProfiles = migrated;
      }

      let loadedTimeMode = p.sandbox?.timeMode || "auto";
      if (loadedTimeMode === "sunset" || loadedTimeMode === "morning" || loadedTimeMode === "night") loadedTimeMode = "auto";
      else if (loadedTimeMode === "rain-day" || loadedTimeMode === "rain-night") loadedTimeMode = "rain";
      else if (loadedTimeMode === "thunder-day" || loadedTimeMode === "thunder-night") loadedTimeMode = "thunder";
      else if (loadedTimeMode === "snow-day" || loadedTimeMode === "snow-night") loadedTimeMode = "snow";
      else if (loadedTimeMode === "snowfall-day" || loadedTimeMode === "snowfall-night") loadedTimeMode = "snowfall";

      return {
        ...d, ...p, enabledBadHabits: badHabits, allBadDefaulted: true,
        roomLightsOn: p.roomLightsOn !== undefined ? Boolean(p.roomLightsOn) : true,
        gardenWaterCurrency: gwCur, customDiary: diaryLoaded,
        customHabits: customHabitsLoaded || d.customHabits,
        activeCustomEditId: p.activeCustomEditId || (customHabitsLoaded?.[0]?.id || "gh_food"),
        activeDiaryHabitId: p.activeDiaryHabitId || (customHabitsLoaded?.[0]?.id || "gh_food"),
        gardenEngineConfig: window.GardenEngine ? window.GardenEngine.cloneConfig(p.gardenEngineConfig) : (p.gardenEngineConfig || d.gardenEngineConfig),
        sandboxComboProfiles: loadedComboProfiles,
        comboDefaultsVersion: 3,
        sandboxCheckedKeys: Array.isArray(p.sandboxCheckedKeys) ? p.sandboxCheckedKeys : [],
        weekDayLogs: (p.weekDayLogs && typeof p.weekDayLogs === "object") ? p.weekDayLogs : {},
        lifecyclePresets: Array.isArray(p.lifecyclePresets) ? p.lifecyclePresets : [],
        activeLifecyclePresetId: p.activeLifecyclePresetId || null,
        lighthouseClaimed: Array.isArray(p.lighthouseClaimed) ? p.lighthouseClaimed : [],
        balances: { ...d.balances, ...(p.balances || {}) },
        waterSpentByMode: { ...d.waterSpentByMode, ...(p.waterSpentByMode || {}) },
        lv5Breaks: { ...d.lv5Breaks, ...(p.lv5Breaks || {}) },
        stash: { ...d.stash, ...(p.stash || {}) },
        foodStashItems: Array.isArray(p.foodStashItems) ? p.foodStashItems.slice(0, MAX_FOOD_STASH) : [],
        goodFoodStashItems: Array.isArray(p.goodFoodStashItems) ? p.goodFoodStashItems.slice(0, MAX_FOOD_STASH) : [],
        stashOpen: { ...d.stashOpen, ...(p.stashOpen || {}) },
        stashSavedToday: { ...d.stashSavedToday, ...(p.stashSavedToday || {}) },
        warehouse: { ...d.warehouse, ...(p.warehouse || {}) },
        soilAddedToday: { ...d.soilAddedToday, ...(p.soilAddedToday || {}) },
        sessionValidatedToday: { ...d.sessionValidatedToday, ...(p.sessionValidatedToday || {}) },
        sessionCreditedMinToday: { ...d.sessionCreditedMinToday, ...(p.sessionCreditedMinToday || {}) },
        foodStepLog: Array.isArray(p.foodStepLog) ? p.foodStepLog : [],
        foodGainBananasToday: Number(p.foodGainBananasToday || 0),
        foodLoseWrappersToday: Number(p.foodLoseWrappersToday || 0),
        hgVisualDrop: { ...d.hgVisualDrop, ...(p.hgVisualDrop || {}) },
        scheduleOverrides: {
          fitness: { added: p.scheduleOverrides?.fitness?.added || [], skipped: p.scheduleOverrides?.fitness?.skipped || [] },
          zen: { added: p.scheduleOverrides?.zen?.added || [], skipped: p.scheduleOverrides?.zen?.skipped || [] }
        },
        sessionsToday: { ...d.sessionsToday, ...(p.sessionsToday || {}) },
        modeToday: { ...d.modeToday, ...(p.modeToday || {}) },
        modeExtraFiveCount: { ...d.modeExtraFiveCount, ...(p.modeExtraFiveCount || {}) },
        modeQuick15Today: { ...d.modeQuick15Today, ...(p.modeQuick15Today || {}) },
        quick15: { ...d.quick15, ...(p.quick15 || {}) },
        zenAudioMode: zMode,
        zenBinauralIdx: clamp(Number(p.zenBinauralIdx ?? 1), 0, 4),
        zenSongIdx: clamp(Number(p.zenSongIdx ?? 0), 0, 6),
        healthConnect: { ...d.healthConnect, ...(p.healthConnect || {}) },
        gardenCollapsed: { ...d.gardenCollapsed, ...(p.gardenCollapsed || {}) },
        collapsedMonths: { ...(p.collapsedMonths || {}) },
        planWeekOffset: { ...d.planWeekOffset, ...(p.planWeekOffset || {}) },
        difficultySliders: { ...d.difficultySliders, ...(p.difficultySliders || {}) },
        challengeTimers: { ...d.challengeTimers, ...(p.challengeTimers || {}) },
        challengeCloversUsedByMode: { ...d.challengeCloversUsedByMode, ...(p.challengeCloversUsedByMode || {}) },
        challengeCloverSavedCampsByMode: { ...d.challengeCloverSavedCampsByMode, ...(p.challengeCloverSavedCampsByMode || {}) },
        challengeSessions: { ...d.challengeSessions, ...(p.challengeSessions || {}) },
        weekPrograms: {
          sober: padToMultipleOf4(
            Array.isArray(p.weekPrograms?.sober) && p.weekPrograms.sober.length
              ? p.weekPrograms.sober.map(x => ({ limit: Math.max(0, Number(x?.limit ?? 2)) }))
              : d.weekPrograms.sober,
            arr => ({ limit: arr[arr.length - 1]?.limit ?? 2 })
          ),
          food: padToMultipleOf4(
            Array.isArray(p.weekPrograms?.food) && p.weekPrograms.food.length
              ? p.weekPrograms.food.map(x => ({ kcal: Math.max(500, Number(x?.kcal ?? 2000)) }))
              : d.weekPrograms.food,
            arr => ({ kcal: arr[arr.length - 1]?.kcal ?? 2000 })
          ),
          porn: padToMultipleOf4(
            Array.isArray(p.weekPrograms?.porn) && p.weekPrograms.porn.length
              ? p.weekPrograms.porn.map(x => ({ limit: Math.max(0, Number(x?.limit ?? 3)) }))
              : d.weekPrograms.porn,
            arr => ({ limit: arr[arr.length - 1]?.limit ?? 3 })
          ),
          bet: padToMultipleOf4(
            Array.isArray(p.weekPrograms?.bet) && p.weekPrograms.bet.length
              ? p.weekPrograms.bet.map(x => ({ limit: Math.max(0, Number(x?.limit ?? 2)) }))
              : d.weekPrograms.bet,
            arr => ({ limit: arr[arr.length - 1]?.limit ?? 2 })
          ),
          custom: padToMultipleOf4(
            Array.isArray(p.weekPrograms?.custom) && p.weekPrograms.custom.length
              ? p.weekPrograms.custom.map(x => ({ limit: Math.max(0, Number(x?.limit ?? 5)) }))
              : d.weekPrograms.custom,
            arr => ({ limit: arr[arr.length - 1]?.limit ?? 5 })
          ),
          fitness: padToMultipleOf4(normW(p.weekPrograms?.fitness, "fitness"), arr => ({ ...arr[arr.length - 1], days: [...(arr[arr.length - 1]?.days || [1, 3, 5])] })),
          zen: padToMultipleOf4(normW(p.weekPrograms?.zen, "zen"), arr => ({ ...arr[arr.length - 1], days: [...(arr[arr.length - 1]?.days || [1, 3, 5])] }))
        },
        modeTargets: { ...d.modeTargets, ...(p.modeTargets || {}) },
        weekCleanDays: { ...d.weekCleanDays, ...(p.weekCleanDays || {}) },
        sessionPlan: { fitness: { ...d.sessionPlan.fitness, ...(p.sessionPlan?.fitness || {}) }, zen: { ...d.sessionPlan.zen, ...(p.sessionPlan?.zen || {}) } },
        sessionWeek: { fitness: { ...d.sessionWeek.fitness, ...(p.sessionWeek?.fitness || {}) }, zen: { ...d.sessionWeek.zen, ...(p.sessionWeek?.zen || {}) } },
        weekSessions: { ...d.weekSessions, ...(p.weekSessions || {}) },
        weekCounts: { ...d.weekCounts, ...(p.weekCounts || {}) },
        monthTotals: { ...d.monthTotals, ...(p.monthTotals || {}) },
        monthSessionCounts: { ...d.monthSessionCounts, ...(p.monthSessionCounts || {}) },
        iceberg: { ...d.iceberg, ...(p.iceberg || {}), dates: Array.isArray(p.iceberg?.dates) ? p.iceberg.dates : [] },
        walletSavedFilters: { ...d.walletSavedFilters, ...(p.walletSavedFilters || {}) },
        walletDedicatedFilters: p.walletDedicatedFilters ? { fitness: !!p.walletDedicatedFilters.fitness, zen: !!p.walletDedicatedFilters.zen } : { fitness: true, zen: false },
        hourglass: { ...d.hourglass, ...(p.hourglass || {}) },
        piggyBreaks: { ...d.piggyBreaks, ...(p.piggyBreaks || {}) },
        gadgets: {
          ...d.gadgets, ...(p.gadgets || {}),
          fitnessPhotos: p.gadgets?.fitnessPhotos || [],
          soberReactions: p.gadgets?.soberReactions || [],
          soberStroop: p.gadgets?.soberStroop || [],
          smokeBpms: p.gadgets?.smokeBpms || []
        },
        aiChats: { smoke: Array.isArray(p.aiChats?.smoke) && p.aiChats.smoke.length ? p.aiChats.smoke : d.aiChats.smoke },
        config: {
          ...d.config, ...(p.config || {}),
          smokeQuitDate: String(p.config?.smokeQuitDate || ""),
          smokeClinical: { ...d.config.smokeClinical, ...(p.config?.smokeClinical || {}) },
          alcohol: { ...d.config.alcohol, ...(p.config?.alcohol || {}) },
          food: {
            ...d.config.food, ...(p.config?.food || {}),
            goal: "lose",
            targetKcalLose: tLose, targetKcalGain: tGain,
            targetKcal: tLose, meals: mealsArr
          },
          porn: { ...d.config.porn, ...(p.config?.porn || {}), spendsMoney: false },
          bet: { ...d.config.bet, ...(p.config?.bet || {}) },
          fitnessBio: { ...d.config.fitnessBio, ...(p.config?.fitnessBio || {}) },
          zenBio: { ...d.config.zenBio, ...(p.config?.zenBio || {}) },
          custom: { ...d.config.custom, ...(p.config?.custom || {}), spendsMoney: false }
        },
        gardenAccessUntil: Number(p.gardenAccessUntil || 0),
        profile: { ...d.profile, ...(p.profile || {}) },
        dailySanctuary: { ...d.dailySanctuary, ...(p.dailySanctuary || {}), branchSteps: { ...d.dailySanctuary.branchSteps, ...(p.dailySanctuary?.branchSteps || {}) } },
        simWeather: { ...d.simWeather, ...(p.simWeather || {}) },
        bunker: { ...d.bunker, ...(p.bunker || {}), unlockedCamps: p.bunker?.unlockedCamps || [] },
        garage: {
          bike: { ...d.garage.bike, ...(p.garage?.bike || {}) },
          moto: { ...d.garage.moto, ...(p.garage?.moto || {}) },
          car: { ...d.garage.car, ...(p.garage?.car || {}) }
        },
        plant: {
          ...d.plant, ...(p.plant || {}),
          waterLevel: loadedWater,
          sunLevel: Number(p.plant?.sunLevel ?? 50),
          internalTempC: Number(p.plant?.internalTempC ?? 20),
          darkHours: Number(p.plant?.darkHours ?? 0),
          lightHours: Number(p.plant?.lightHours ?? 0),
          shutterLevel: Number(p.plant?.shutterLevel ?? 0),
          windowLevel: Number(p.plant?.windowLevel ?? 0),
          shutterChangedTs: Number(p.plant?.shutterChangedTs ?? 0),
          windowChangedTs: Number(p.plant?.windowChangedTs ?? 0),
          shutter34StartTs: Number(p.plant?.shutter34StartTs ?? 0),
          lastFullSunTs: Number(p.plant?.lastFullSunTs ?? Date.now()),
          windExposure: Number(p.plant?.windExposure ?? 0),
          heatExposure: Number(p.plant?.heatExposure ?? 0),
          stressLevel: Number(p.plant?.stressLevel ?? 0),
          lastWaterTs: Number(p.plant?.lastWaterTs ?? 0),
          soil: soilLoaded,
          boostInventory: { ...d.plant.boostInventory, ...(p.plant?.boostInventory || {}) },
          potions: { ...d.plant.potions, ...(p.plant?.potions || {}) },
          potionCapMs: { ...d.plant.potionCapMs, ...(p.plant?.potionCapMs || {}) },
          usedToday: { ...d.plant.usedToday, ...(p.plant?.usedToday || {}) },
          activeAppliances: Array.isArray(p.plant?.activeAppliances) ? p.plant.activeAppliances : []
        },
        sandbox: {
          ...d.sandbox, ...(p.sandbox || {}),
          timeMode: loadedTimeMode,
          plantHot: Boolean(p.sandbox?.plantHot),
          plantCold: Boolean(p.sandbox?.plantCold),
          piggyLvls: { ...(p.sandbox?.piggyLvls || {}) }
        },
        smokeHours: Array.isArray(p.smokeHours) && p.smokeHours.length === 24 ? p.smokeHours : d.smokeHours,
        soberHours: Array.isArray(p.soberHours) && p.soberHours.length === 24 ? p.soberHours : d.soberHours,
        foodHours: Array.isArray(p.foodHours) && p.foodHours.length === 24 ? p.foodHours : d.foodHours,
        pornHours: Array.isArray(p.pornHours) && p.pornHours.length === 24 ? p.pornHours : d.pornHours,
        betHours: Array.isArray(p.betHours) && p.betHours.length === 24 ? p.betHours : d.betHours,
        customHours: Array.isArray(p.customHours) && p.customHours.length === 24 ? p.customHours : d.customHours,
        planTargets: padToMultipleOf4(
          Array.isArray(p.planTargets) && p.planTargets.length ? p.planTargets : d.planTargets,
          arr => Math.max(1, (arr[arr.length - 1] ?? 2) - 1)
        ),
        dailyHistory: Array.isArray(p.dailyHistory) ? p.dailyHistory : [],
        tokenHistory: Array.isArray(p.tokenHistory) ? p.tokenHistory : [],
        payoutHistory: Array.isArray(p.payoutHistory) ? p.payoutHistory : []
      };
    } catch (e) { return defState(); }
  }
  function save() {
    syncPrimaryCustomMirror();
    st.piggyTotal = st.balances.smoke;
    st.todaySmoked = st.modeToday.smoke;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  const getBadHabits = () => capStandardBadHabits(st.enabledBadHabits);
  const isBadHabitActive = m => getBadHabits().includes(m);
  const getBalKey = m => (m === "custom" ? "customFree" : m);
  const getSpendableBalance = m => {
    if (m === "custom") return rD2(ensureCustomHabits().reduce((a, ch) => a + (Number(ch.balance) || 0), 0));
    return Number(st.balances?.[getBalKey(m)] || 0);
  };
  const getModeBalance = m => {
    if (m === "custom") return rD2(ensureCustomHabits().reduce((a, ch) => a + (Number(ch.balance) || 0) + (Number(ch.waterSpent) || 0), 0));
    return getSpendableBalance(m) + Number(st.waterSpentByMode?.[getBalKey(m)] || 0);
  };
  function getTotalEuroSpendable() {
    let sum = 0;
    getBadHabits().forEach(bh => {
      if (isEuroMode(bh)) sum += getSpendableBalance(bh);
    });
    return rD4(sum);
  }
  function getOxygenBreakdown() {
    const fCh = getCustomBuiltin("food"), pCh = getCustomBuiltin("porn");
    const foodOxy = (fCh && fCh.enabled !== false) ? Number(fCh.balance || 0) : 0;
    const pornOxy = (pCh && pCh.enabled !== false) ? Number(pCh.balance || 0) : 0;
    const otherOxy = getUserCustomHabits().reduce((a, c) => a + (Number(c.balance) || 0), 0);
    return { foodOxy, pornOxy, otherOxy, totalOxy: rD2(foodOxy + pornOxy + otherOxy) };
  }
  const getChalStart = (m = st.activeMode || "smoke") => Number(st.challengeTimers?.[m] || 0);
  const setChalStart = (m, ts) => { if (!st.challengeTimers) st.challengeTimers = {}; st.challengeTimers[m] = ts; };
  const getChalClovers = (m = st.activeMode || "smoke") => {
    if (!st.challengeCloversUsedByMode) st.challengeCloversUsedByMode = {};
    if (!Array.isArray(st.challengeCloversUsedByMode[m])) st.challengeCloversUsedByMode[m] = [];
    return st.challengeCloversUsedByMode[m];
  };
  const getChalSavedCamps = (m = st.activeMode || "smoke") => {
    if (!st.challengeCloverSavedCampsByMode) st.challengeCloverSavedCampsByMode = {};
    if (!Array.isArray(st.challengeCloverSavedCampsByMode[m])) st.challengeCloverSavedCampsByMode[m] = [];
    return st.challengeCloverSavedCampsByMode[m];
  };

  let confirmCb = null;
  function askConfirm(title, htmlMsg, onYes, icon = "⚠️") {
    setTxt("confirmIcon", icon);
    setTxt("confirmTitle", title);
    setHtml("confirmMsg", htmlMsg);
    confirmCb = onYes;
    document.getElementById("modalConfirm")?.classList.add("open");
  }
  onClick("btnConfirmNo", () => { confirmCb = null; document.getElementById("modalConfirm")?.classList.remove("open"); });
  onClick("btnConfirmYes", () => { const fn = confirmCb; confirmCb = null; document.getElementById("modalConfirm")?.classList.remove("open"); if (fn) fn(); });

  const unitP = () => {
    const c = st.config;
    return c.mode === "pouch"
      ? ((Math.max(0, +c.packPrice || 0) / Math.max(0.1, +c.packGrams || 30)) * Math.max(0.05, +c.gramsPerCig || 0.75))
      : (Math.max(0, +c.packPrice || 0) / Math.max(1, +c.packCigs || 20));
  };
  const soberDrinkValue = () => Math.max(0, Number(st.config?.alcohol?.drinkPrice) || 3.5);
  const foodUnitPrice = () => Math.max(0.01, Number(st.config?.food?.pricePer100Kcal) || 0.50);
  const pornUnitPrice = () => 1;
  const betUnitPrice = () => Math.max(0.1, Number(st.config?.bet?.betPrice) || 10);
  const customUnitPrice = () => 1;

  const wkIdx = k => Math.min(weekProgramIndex(k), Math.max(0, st.planTargets.length - 1));
  const tgtFor = (k, mode = "smoke") => mode === "smoke"
    ? Math.max(1, +st.planTargets[wkIdx(k)] || 1)
    : Math.max(1, Number((st.weekPrograms?.[mode] || [{ limit: 5 }])[Math.min(weekProgramIndex(k), (st.weekPrograms?.[mode]?.length || 1) - 1)]?.limit || 1));

  function getCustomHabitTarget(ch, k = st.currentDayKey) {
    if (!ch) return 1;
    if (ch.builtin === "food") return getGoodFoodTarget(ch, k);
    if (ch.inputType === "check") return 1;
    if (ch.countUnit === "minutes") return Math.max(5, Number(ch.minsPerSess || 20));
    const arr = Array.isArray(ch?.planWeeks) && ch.planWeeks.length ? ch.planWeeks : [Number(ch?.avgAmount || 3)];
    const raw = Math.max(0, Number(arr[Math.min(weekProgramIndex(k), arr.length - 1)] ?? ch.avgAmount ?? 3));
    if (ch.freq === "daily") return (ch.halfDoneToday && raw > 1 && ch.goal !== "gain") ? raw - 1 : raw;
    const wu = getWarmupInfo(k);
    return (wu.inWarmup && raw > 0) ? Math.max(1, Math.round(raw * (wu.remainingDays / 7))) : raw;
  }
  function getCustomHabitFirstLimit(ch) {
    if (!ch) return 1;
    if (ch.builtin === "food") return getFoodMealsSum(ch);
    if (ch.inputType === "check") return 1;
    if (ch.countUnit === "minutes") return Math.max(5, Number(ch.minsPerSess || 20));
    const raw = Math.max(0, Number(ch?.planWeeks?.[0] ?? ch?.avgAmount ?? 3)), wu = getWarmupInfo();
    return (ch.freq !== "daily" && wu.inWarmup && raw > 0) ? Math.max(1, Math.round(raw * (wu.remainingDays / 7))) : raw;
  }
  function getCustomHabitTodayPending(ch, dk = st.currentDayKey) {
    if (!isCustomHabitScheduledToday(ch, dk)) return 0;
    const ds = getCustomDayState(ch, dk);
    if (ch.builtin === "food") return computeGoodFoodOxy(ch, ds.today);
    if (ch.builtin === "porn") {
      const firstLim = getCustomHabitFirstLimit(ch);
      const wTot = getCustomHabitWeekTotal(ch, dk);
      return rD2(firstLim - wTot);
    }
    if (ch?.inputType === "check") {
      return ds.checkState === "yes" ? 1 : 0;
    }
    if (ch?.countUnit === "minutes") {
      const tgtMin = Math.max(5, Number(ch.minsPerSess || 20));
      return Number(ds.today || 0) >= tgtMin ? 1 : 0;
    }
    const firstLim = getCustomHabitFirstLimit(ch), curVal = Number(ds.today || 0);
    return rD2(ch.goal === "gain" ? curVal : (firstLim - curVal));
  }
  const getDispTarget = (m = st.activeMode, dk = st.currentDayKey) => {
    if (m === "smoke") return (dk === st.currentDayKey && st.halfCigDoneToday && tgtFor(dk) > 1) ? tgtFor(dk) - 1 : tgtFor(dk);
    if (m === "sober") return rD2(Number(getWeekProgram("sober", dk).limit ?? 2) / (getWarmupInfo(dk).inWarmup ? getWarmupInfo(dk).remainingDays : 7));
    if (m === "food") return Number(getWeekProgram("food", dk).kcal ?? getFoodMealsSum() ?? 2000);
    if (m === "porn") return rD2(Number(getWeekProgram("porn", dk).limit ?? 3) / (getWarmupInfo(dk).inWarmup ? getWarmupInfo(dk).remainingDays : 7));
    if (m === "bet") return rD2(Number(getWeekProgram("bet", dk).limit ?? 2) / (getWarmupInfo(dk).inWarmup ? getWarmupInfo(dk).remainingDays : 7));
    if (m === "custom") return getCustomHabitTarget(getActiveCustomHabit(), dk);
    return getWeekProgram(m, dk).minutes || 30;
  };
  const getSavingBaseTarget = (m = st.activeMode) => {
    if (m === "smoke") return Math.max(1, +st.planTargets[0] || 1);
    if (m === "sober") return Number(st.weekPrograms?.sober?.[0]?.limit ?? 2) / 7;
    if (m === "food") return Number(st.config?.food?.avgDailyKcal || getFoodMealsSum() || 2000);
    if (m === "porn") return Number(st.weekPrograms?.porn?.[0]?.limit ?? 3) / 7;
    if (m === "bet") return Number(st.weekPrograms?.bet?.[0]?.limit ?? 2) / 7;
    if (m === "custom") {
      const ch = getActiveCustomHabit();
      if (ch.inputType === "check") return 1;
      return ch.freq === "daily" ? Math.max(1, Number(ch.planWeeks?.[0] || ch.avgAmount || 3)) : Number(ch.planWeeks?.[0] ?? ch.avgAmount ?? 3) / 7;
    }
    return Number(getWeekProgram(m, st.currentDayKey).minutes ?? 30);
  };
  const getSoberFirstWeekLimit = () => {
    const raw = Math.max(0, Number(st.weekPrograms?.sober?.[0]?.limit ?? 2)), wu = getWarmupInfo();
    return wu.inWarmup && raw > 0 ? Math.max(1, Math.round(raw * (wu.remainingDays / 7))) : raw;
  };
  const getPornFirstWeekLimit = () => {
    const pornCh = getCustomBuiltin("porn");
    if (pornCh) return getCustomHabitFirstLimit(pornCh);
    const raw = Math.max(0, Number(st.weekPrograms?.porn?.[0]?.limit ?? 3)), wu = getWarmupInfo();
    return wu.inWarmup && raw > 0 ? Math.max(1, Math.round(raw * (wu.remainingDays / 7))) : raw;
  };
  const getBetFirstWeekLimit = () => {
    const raw = Math.max(0, Number(st.weekPrograms?.bet?.[0]?.limit ?? 2)), wu = getWarmupInfo();
    return wu.inWarmup && raw > 0 ? Math.max(1, Math.round(raw * (wu.remainingDays / 7))) : raw;
  };

  function computeFoodLoseValue(todayKcal) {
    return rD4((((Number(st.config?.food?.avgDailyKcal || getFoodMealsSum() || 2000)) - todayKcal) / 100) * foodUnitPrice());
  }

  function getPiggyLevel(m, balance = getModeBalance(m)) {
    const isTime = MODE_META[m]?.isTime;
    const isOxyMode = m === "custom";
    const thresholds = isTime ? [120, 240, 420, 600] : (isOxyMode ? [30, 75, 150, 300] : [10, 25, 50, 100]);
    const capArr = isTime ? LEVEL_CAPS.time : (isOxyMode ? LEVEL_CAPS.oxy : LEVEL_CAPS.currency);
    const v = Math.max(0, Number(balance) || 0);
    let idx = v >= thresholds[3] ? 5 : (v >= thresholds[2] ? 4 : (v >= thresholds[1] ? 3 : (v >= thresholds[0] ? 2 : 1)));
    const forced = st.sandbox?.piggyLvls?.[m];
    if (forced) idx = forced;
    const cap = capArr[idx - 1], prevThresh = idx <= 1 ? 0 : thresholds[idx - 2];
    const vesselFill = idx < 5
      ? Math.max(0, Math.min(cap, roundMode(m, v - prevThresh)))
      : Math.max(0, Math.min(cap, roundMode(m, v - (thresholds[3] + (st.lv5Breaks?.[m] || 0) * cap))));
    return { idx, cap, vesselFill, next: idx >= 5 ? (thresholds[3] + ((st.lv5Breaks?.[m] || 0) + 1) * cap) : thresholds[idx - 1], thresholds };
  }
  function getJarCapInfo() {
    const b = Math.max(0, st.vaultEarningsTotal);
    const levels = [
      { name: "Tappo Rosso", next: 100, boost: 0 },
      { name: "Tappo Arancione", next: 500, boost: 0.05 },
      { name: "Tappo Giallo", next: 1500, boost: 0.10 },
      { name: "Tappo Verde", next: 3000, boost: 0.15 },
      { name: "Tappo Azzurro", next: 5000, boost: 0.20 },
      { name: "Tappo Blu", next: 8000, boost: 0.25 },
      { name: "Tappo Viola", next: 15000, boost: 0.35 },
      { name: "Tappo Bianco", next: 30000, boost: 0.50 }
    ];
    let idx = b >= 15000 ? 7 : b >= 8000 ? 6 : b >= 5000 ? 5 : b >= 3000 ? 4 : b >= 1500 ? 3 : b >= 500 ? 2 : b >= 100 ? 1 : 0;
    if (st.sandbox.jarCap !== null && st.sandbox.jarCap !== undefined) idx = st.sandbox.jarCap;
    return { idx, ...levels[idx] };
  }
  function getCounterColor(val, limit) {
    const ratio = limit > 0 ? (val / limit) : (val > 0 ? 1.5 : 0);
    if (val > limit) return { col: "#9f1239", glow: "none" };
    if (val === limit && limit > 0) return { col: "#ff2d55", glow: "0 0 16px #ff2d55" };
    if (ratio >= 0.70) return { col: "#f97316", glow: "0 0 12px rgba(249,115,22,0.55)" };
    if (ratio >= 0.40) return { col: "#eab308", glow: "0 0 12px rgba(234,179,8,0.55)" };
    return { col: "#22c55e", glow: "0 0 12px rgba(34,197,94,0.55)" };
  }
  function getTimeCounterColor(done, target, keepGreenAtGoal = false) {
    if (done <= 0) return { col: "#9f1239", glow: "none" };
    const ratio = target > 0 ? (done / target) : 0;
    if (ratio > 1 && !keepGreenAtGoal) return { col: "#38bdf8", glow: "0 0 14px rgba(56,189,248,0.65)" };
    if (ratio >= 1) return { col: "#22c55e", glow: "0 0 14px rgba(34,197,94,0.55)" };
    if (ratio >= 0.70) return { col: "#eab308", glow: "0 0 12px rgba(234,179,8,0.55)" };
    if (ratio >= 0.45) return { col: "#f97316", glow: "0 0 12px rgba(249,115,22,0.55)" };
    return { col: "#ff2d55", glow: "0 0 14px rgba(255,45,85,0.6)" };
  }

  function computePeakInsight(mode = st.activeMode) {
    const mk = monthKey(st.currentDayKey);
    if (mode === "smoke" || mode === "porn" || mode === "food" || mode === "bet" || mode === "custom") {
      const hMap = { smoke: st.smokeHours, porn: st.pornHours, food: st.foodHours, bet: st.betHours, custom: st.customHours }[mode] || new Array(24).fill(0);
      const tot = hMap.reduce((a, b) => a + (Number(b) || 0), 0);
      if (tot <= 0) return { short: "Nessun dato ancora", title: `⏰ Ora di Punta • ${mode.toUpperCase()}`, sub: "Analisi AI", body: "Registra qualche voce con <strong>+</strong>." };
      let bestH = 0, bestV = -1;
      hMap.forEach((v, h) => { if (v > bestV) { bestV = v; bestH = h; } });
      const pct = Math.round((bestV / tot) * 100), pad = n => String(n).padStart(2, "0");
      return { short: `Picco ${pad(bestH)}:00 (${pct}%)`, title: `⏰ Ora di Punta • ${mode.toUpperCase()}`, sub: `Su ${tot} eventi`, body: `🔥 <strong>Ora critica:</strong> ${pad(bestH)}:00–${pad((bestH + 1) % 24)}:00 (${pct}%).` };
    }
    if (mode === "sober") {
      const byD = new Map();
      (st.dailyHistory || []).filter(x => monthKey(x.date) === mk && !x.frozen).forEach(x => byD.set(x.date, Number(x.sober || 0)));
      if (!isFrozenDay(st.currentDayKey)) byD.set(st.currentDayKey, Number(st.modeToday.sober || 0));
      const entries = [...byD.entries()].filter(([, v]) => v > 0);
      if (!entries.length) return { short: "0 drink questo mese", title: "⏰ Giorni di Punta • Sober", sub: mk, body: "Ottimo! Nessun drink registrato." };
      const maxD = Math.max(...entries.map(([, v]) => v));
      const top = entries.filter(([, v]) => v === maxD).map(([d]) => `${WEEKDAY_SHORT[weekdayOf(d)]} ${dShort(d)}`);
      return { short: `Picco: ${top[0]} (${fmtMin(maxD)})`, title: "⏰ Giorni di Punta • Sober", sub: mk, body: `🍷 <strong>Picco:</strong> ${top.join(", ")} (${fmtMin(maxD)} drink).` };
    }
    const ms = `${mk}-01`;
    const firstDay = st.config?.startDate && monthKey(st.config.startDate) === mk && st.config.startDate > ms ? st.config.startDate : ms;
    const hm = new Map();
    (st.dailyHistory || []).filter(x => monthKey(x.date) === mk).forEach(x => hm.set(x.date, x));
    const skipped = [];
    let totP = 0, comp = 0;
    for (let d = firstDay; d <= st.currentDayKey; d = addD(d, 1)) {
      if (isFrozenDay(d) || !isScheduledDay(mode, d)) continue;
      const isT = d === st.currentDayKey;
      const mins = isT ? Number(st.modeToday[mode] || 0) : Number(hm.get(d)?.[mode] || 0);
      if (!isT || mins > 0) { totP++; if (mins <= 0) skipped.push(`${WEEKDAY_SHORT[weekdayOf(d)]} ${dShort(d)}`); else comp++; }
    }
    if (!totP) return { short: "In attesa di sessioni", title: `⏰ Analisi AI • ${mode.toUpperCase()}`, sub: "Costanza", body: "Completa qualche sessione." };
    const cons = Math.round((comp / totP) * 100);
    return { short: skipped.length ? `Saltati ${skipped.length} gg` : `Costanza ${cons}%`, title: `⏰ Analisi AI • ${mode.toUpperCase()}`, sub: `Costanza ${cons}%`, body: skipped.length ? `🚨 <strong>Saltati:</strong> ${skipped.join(", ")}` : `🏆 Costanza 100% (${comp}/${totP})!` };
  }

  function getEuroUnitSaving(m) {
    return ({ smoke: unitP(), sober: soberDrinkValue(), food: foodUnitPrice(), bet: betUnitPrice() }[m]) || 0.15;
  }
  function getWaterCostAndDelta(curMode = st.gardenWaterCurrency || "euro") {
    const active = getBadHabits();
    if (curMode === "oxygen") return { cost: rD2(0.5 * Math.max(1, getEnabledCustomHabits().length)), delta: 30, unit: "Oxy" };
    const ratio = 0.25 / 0.15;
    let totalCost = 0;
    active.filter(isEuroMode).forEach(m => totalCost += Math.max(0.25, rD2(getEuroUnitSaving(m) * ratio)));
    return { cost: Math.max(0.25, rD2(totalCost)), delta: 30, unit: "€" };
  }

  const getVehicleValue = (vDef, gState) => {
    let val = vDef.cost;
    vDef.objs.forEach(o => { if ((gState.progress || 0) >= o.req) val += o.bonus; });
    return val;
  };
  function advanceGarageDay() {
    GARAGE_DEF.forEach(v => {
      const g = st.garage[v.id];
      if (!g.owned || g.selling) return;
      g.daysActive = (g.daysActive || 0) + 1;
      const p = g.progress || 0;
      if ((g.daysActive > 7 && p < v.objs[0].req) || (g.daysActive > 14 && p < v.objs[1].req) || (g.daysActive > 30 && p < v.objs[2].req)) {
        g.daysActive = 0; g.progress = 0;
        toast(`⚠️ Tempo scaduto su ${v.name}: Giorno 0!`);
      }
    });
  }
  function checkGarageSales(msAdvance = 0) {
    let changed = false;
    const now = Date.now();
    GARAGE_DEF.forEach(v => {
      const g = st.garage[v.id];
      if (g.owned && g.selling) {
        if (msAdvance > 0) g.sellTargetTs -= msAdvance;
        if (now >= g.sellTargetTs) {
          const soldP = g.sellPrice || getVehicleValue(v, g);
          st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + soldP);
          st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "🤝", label: `Venduto ${v.name}`, amountText: `+${fZPlain(soldP)}` });
          g.owned = false; g.selling = false; g.progress = 0; g.daysActive = 0; g.sellTargetTs = 0;
          toast(`🎉 ${v.name} venduto a ${fZPlain(soldP)}!`);
          changed = true;
        }
      }
    });
    return changed;
  }

  function getSoilStats() {
    const soil = st.plant?.soil || {};
    const butts = Math.max(0, Number(soil.butts) || 0), caps = Math.max(0, Number(soil.caps) || 0);
    const wrappers = Math.max(0, Number(soil.wrappers) || 0), bananas = Math.max(0, Number(soil.bananas) || 0);
    const tissues = Math.max(0, Number(soil.tissues) || 0), chips = Math.max(0, Number(soil.chips) || 0);
    const custom = Math.max(0, Number(soil.custom) || 0), pebbles = Math.max(0, Number(soil.pebbles) || 0);
    const shells = Math.max(0, Number(soil.shells) || 0);
    const total = butts + caps + wrappers + bananas + tissues + chips + custom + pebbles + shells;
    const harm = butts * 0.45 + caps * 1.55 + wrappers * 0.45 + tissues * 0.85 + chips * 1.15 + custom * 0.65;
    const heal = pebbles * 2.20 + shells * 1.80 + bananas * 0.65;
    const healthScore = (harm === 0 && heal === 0) ? 7.0 : Math.max(0.5, Math.min(10.0, Math.round((6.0 + 4.0 * Math.tanh((heal - harm) / Math.max(6, (heal + harm) * 0.55))) * 10) / 10));
    const mult = Math.max(0.60, Math.min(1.65, rD2(1.0 + (6.0 - healthScore) * 0.11)));
    const yieldMult = Math.max(0.70, Math.min(1.25, rD2(1.0 + (healthScore - 6.0) * 0.05)));
    return {
      butts, caps, wrappers, bananas, tissues, chips, custom, pebbles, shells, total, healthScore, mult, yieldMult,
      pebblesPct: total > 0 ? Math.round((pebbles / total) * 100) : 0,
      shellsPct: total > 0 ? Math.round((shells / total) * 100) : 0
    };
  }
  function getHealthScoreColor(score) {
    return score < 3.5 ? "#ff2d55" : (score < 5.2 ? "#f97316" : (score < 6.8 ? "#facc15" : (score < 8.4 ? "#84cc16" : "#22c55e")));
  }
  function addSoilObject(mode, delta, explicitKey = null) {
    if (!st.plant.soil) st.plant.soil = defSoilAddedToday();
    const k = explicitKey || { smoke: "butts", sober: "caps", bet: "chips", custom: "custom", fitness: "pebbles", zen: "shells" }[mode];
    if (k && k !== "beats") st.plant.soil[k] = Math.max(0, rD2((Number(st.plant.soil[k]) || 0) + delta));
  }
  function syncTodaySoil(key, targetTodayAmt) {
    if (!st.soilAddedToday) st.soilAddedToday = defSoilAddedToday();
    const prev = Math.max(0, Number(st.soilAddedToday[key] || 0));
    const next = Math.max(0, rD2(targetTodayAmt));
    const delta = rD2(next - prev);
    if (delta !== 0) { addSoilObject(null, delta, key); st.soilAddedToday[key] = next; }
  }

  let soilReasonTimers = [];
  function clearSoilReasonTimers() { soilReasonTimers.forEach(t => clearTimeout(t)); soilReasonTimers = []; }
  window.openGardenSoilInfo = function () {
    clearSoilReasonTimers();
    const s = getSoilStats(), finalScore = s.healthScore, col = getHealthScoreColor(finalScore);
    const effWaterPct = Math.round((s.mult - 1) * 100), effYieldPct = Math.round((s.yieldMult - 1) * 100);
    const waterTxt = effWaterPct > 0 ? `<strong style="color:var(--red);">+${effWaterPct}% consumo</strong>` : (effWaterPct < 0 ? `<strong style="color:var(--green);">${effWaterPct}% consumo</strong>` : `<strong>Normale (0%)</strong>`);
    const yieldTxt = effYieldPct > 0 ? `<strong style="color:var(--green);">+${effYieldPct}% resa</strong>` : (effYieldPct < 0 ? `<strong style="color:var(--red);">${effYieldPct}% resa</strong>` : `<strong>Standard (0%)</strong>`);
    setHtml("gardenSoilBody", `
      <div class="soil-layout">
        <div class="soil-list">
          <div>🚬 <strong>Cicche:</strong> ${s.butts}</div>
          <div>${CAP_SM_SVG} <strong>Tappi:</strong> ${s.caps}</div>
          ${s.wrappers > 0 ? `<div>🥐 <strong>Bucce brioche:</strong> ${s.wrappers}</div>` : ""}
          ${s.bananas > 0 ? `<div>🍌 <strong>Polpa banana:</strong> ${s.bananas}</div>` : ""}
          ${s.tissues > 0 ? `<div>${TISSUE_SM_SVG} <strong>Carta:</strong> ${s.tissues}</div>` : ""}
          ${s.chips > 0 ? `<div>${BLACK_CHIP_SM_SVG} <strong>Fiches:</strong> ${s.chips}</div>` : ""}
          ${s.custom > 0 ? `<div>🌟 <strong>Good Habit:</strong> ${s.custom}</div>` : ""}
          <div>🪨 <strong>Ciottoli:</strong> ${s.pebbles} (${s.pebblesPct}%)</div>
          <div>🐚 <strong>Conchiglie:</strong> ${s.shells} (${s.shellsPct}%)</div>
          <div style="font-size:.69rem;color:var(--dim);margin-top:3px;">Totale nel vaso: <strong>${s.total}</strong></div>
        </div>
        <div class="soil-score-card" id="soilScoreCard">
          <div class="soil-score-lbl">Salute Pianta</div>
          <div class="soil-score-num" id="soilScoreNum" style="color:#38bdf8;">--</div>
          <div class="soil-score-max">/ 10</div>
        </div>
      </div>
      <div class="soil-thinking" id="soilThinkingBox"><span>🧠</span><span id="soilThinkingText">Analisi impatto biologico...</span></div>
      <div class="soil-effects" id="soilEffectsBox" style="opacity:.38;transition:opacity .35s ease;">
        <div class="soil-eff-box">💧 Acqua<br/><span id="soilWaterEffTxt">Calcolo...</span></div>
        <div class="soil-eff-box">📈 Resa Pianta<br/><span id="soilYieldEffTxt">Calcolo...</span></div>
      </div>`);
    document.getElementById("modalGardenSoil")?.classList.add("open");
    const numEl = document.getElementById("soilScoreNum"), cardEl = document.getElementById("soilScoreCard");
    const thTxt = document.getElementById("soilThinkingText"), thBox = document.getElementById("soilThinkingBox"), effBox = document.getElementById("soilEffectsBox");
    const rollInt = setInterval(() => { if (numEl) numEl.textContent = (2 + Math.random() * 7.5).toFixed(1); }, 95);
    soilReasonTimers.push(rollInt);
    soilReasonTimers.push(setTimeout(() => { if (thTxt) thTxt.textContent = "💪 Valutazione recupero corporeo..."; }, 750));
    soilReasonTimers.push(setTimeout(() => { if (thTxt) thTxt.textContent = "⚖️ Calcolo consumo idrico e rendimento..."; }, 1500));
    soilReasonTimers.push(setTimeout(() => {
      clearInterval(rollInt);
      if (numEl) { numEl.textContent = finalScore.toFixed(1); numEl.style.color = col; numEl.style.textShadow = `0 0 14px ${col}66`; }
      if (cardEl) { cardEl.style.borderColor = col; cardEl.style.boxShadow = `0 0 16px ${col}33`; }
      if (thBox) { thBox.style.borderColor = `${col}66`; thBox.style.background = `${col}15`; }
      if (thTxt) thTxt.innerHTML = `✅ Media ponderata reale: <strong>${finalScore.toFixed(1)} / 10</strong>`;
      if (effBox) effBox.style.opacity = "1";
      setHtml("soilWaterEffTxt", waterTxt);
      setHtml("soilYieldEffTxt", yieldTxt);
    }, 2250));
  };
  onClick("closeGardenSoil", () => { clearSoilReasonTimers(); document.getElementById("modalGardenSoil")?.classList.remove("open"); });
  onClick("closeGardenSoilBtn", () => { clearSoilReasonTimers(); document.getElementById("modalGardenSoil")?.classList.remove("open"); });

  function getEnergyConsumptionInfo() {
    const now = Date.now(), energyMin = Math.max(0, Math.min(ENERGY_MAX, Number(st.plant?.energyLevel ?? 0)));
    if (!st.plant?.seedPurchased || energyMin <= 0) return { rate: 0, electricCount: 0, gramoOn: false, radioOn: false, uvOn: false, fanOn: false };
    const p = st.plant.potions || {}, gramoOn = (p.walkEnd || 0) > now, radioOn = (p.radioEnd || 0) > now, uvOn = (p.tvEnd || 0) > now, fanOn = (p.sunEnd || 0) > now;
    const electricCount = (gramoOn ? 1 : 0) + (radioOn ? 1 : 0) + (uvOn ? 1 : 0) + (fanOn ? 1 : 0);
    return { rate: Math.min(3, 1 + electricCount), electricCount, gramoOn, radioOn, uvOn, fanOn };
  }
  function applianceActive(id) {
    const ap = APPLIANCES.find(a => a.id === id);
    if (!ap) return false;
    if (ap.potion) {
      const ek = APPLIANCE_ENDKEY[ap.potion];
      const end = Number((st.plant.potions || {})[ek]) || 0;
      return end > Date.now();
    }
    return (st.plant.activeAppliances || []).indexOf(id) !== -1;
  }
  function applianceConsumptionKwh() {
    let t = 0;
    APPLIANCES.forEach(ap => { if (applianceActive(ap.id)) t += ap.kwh; });
    return Math.round(t * 1000) / 1000;
  }
  function toggleAppliance(id) {
    const ap = APPLIANCES.find(a => a.id === id);
    if (!ap) return;
    if (ap.potion) {
      const now = Date.now();
      const p = st.plant.potions || (st.plant.potions = {});
      const ek = APPLIANCE_ENDKEY[ap.potion];
      if ((Number(p[ek]) || 0) > now) p[ek] = 0;
      else p[ek] = now + 3600000;
    } else {
      if (!Array.isArray(st.plant.activeAppliances)) st.plant.activeAppliances = [];
      const idx = st.plant.activeAppliances.indexOf(id);
      if (idx === -1) st.plant.activeAppliances.push(id);
      else st.plant.activeAppliances.splice(idx, 1);
    }
    save(); renderAll();
  }
  function getActiveBoostCount() {
    const now = Date.now(), p = st.plant?.potions || {}, energyMin = Math.max(0, Math.min(ENERGY_MAX, Number(st.plant?.energyLevel ?? 0)));
    let c = ((p.waterEnd || 0) > now ? 1 : 0) + ((p.gumEnd || 0) > now ? 1 : 0) + ((p.memEnd || 0) > now ? 1 : 0);
    if (energyMin > 0) c += ((p.walkEnd || 0) > now ? 1 : 0) + ((p.radioEnd || 0) > now ? 1 : 0) + ((p.tvEnd || 0) > now ? 1 : 0) + ((p.sunEnd || 0) > now ? 1 : 0);
    return c;
  }

  let lifecycleSim = {
    previewActive: false,
    playing: false,
    recording: false,
    timeSec: 0,
    selectedPresetId: null
  };

  function getEffectiveCycleDay() {
    if (!st.plant?.seedPurchased) return 1;
    if (lifecycleSim.previewActive) {
      return clamp(Math.round(1 + (lifecycleSim.timeSec / LIFECYCLE_SIM_DURATION_SEC) * 209), 1, 210);
    }
    return Math.min(210, Math.max(1, Number(st.plant.cycleDay) || 1));
  }
  function getGardenStageIdx() {
    if (!st.plant?.seedPurchased) return -1;
    if (lifecycleSim.previewActive) {
      return Math.min(3, Math.floor((getEffectiveCycleDay() - 1) / 53));
    }
    if (st.plant.customStage !== null && st.plant.customStage !== undefined) return st.plant.customStage;
    return Math.min(3, Math.floor((Math.max(1, st.plant.cycleDay || 1) - 1) / 53));
  }

  function getComboKey(winPct, shutPct, isNight) {
    const ge = window.GardenEngine;
    const w = ge ? ge.snapOpenPct5(winPct) : Math.round((Number(winPct) || 0) / 25) * 25;
    const s = ge ? ge.snapOpenPct5(shutPct) : Math.round((Number(shutPct) || 0) / 25) * 25;
    return `${w}_${s}_${isNight ? "night" : "day"}`;
  }
  function getLiveComboMeta() {
    const ge = window.GardenEngine;
    const winPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(st.plant?.windowLevel)) : Math.round((1 - (Number(st.plant?.windowLevel) || 0)) * 100);
    const shutPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(st.plant?.shutterLevel)) : Math.round((1 - (Number(st.plant?.shutterLevel) || 0)) * 100);
    const atmo = getAtmoMode();
    const isNight = atmo.includes("night");
    const comboKey = getComboKey(winPct, shutPct, isNight);
    return { winPct, shutPct, isNight, slot: isNight ? "night" : "day", comboKey };
  }
  function getEffectiveEngineConfig(winPct, shutPct, isNight) {
    const ge = window.GardenEngine;
    const def = ge ? ge.DEFAULT_CONFIG : {};
    const base = ge ? ge.cloneConfig(st.gardenEngineConfig) : { ...(st.gardenEngineConfig || {}) };
    COMBO_SLIDER_KEYS.forEach(k => {
      if (def[k] !== undefined) base[k] = def[k];
    });
    if (ge && typeof ge.getDefaultComboProfile === "function") {
      const defCombo = ge.getDefaultComboProfile(winPct, shutPct, isNight);
      if (defCombo) {
        if (defCombo.shutterTempPushC !== undefined) base.shutterTempPushC = Number(defCombo.shutterTempPushC);
        if (defCombo.windowTempPushC !== undefined) base.windowTempPushC = Number(defCombo.windowTempPushC);
      }
    }
    const comboKey = getComboKey(winPct, shutPct, isNight);
    const prof = st.sandboxComboProfiles?.[comboKey];
    if (prof && typeof prof === "object") {
      COMBO_SLIDER_KEYS.forEach(k => {
        if (prof[k] !== undefined && prof[k] !== null && !Number.isNaN(Number(prof[k]))) {
          base[k] = Number(prof[k]);
        }
      });
    }
    return base;
  }
  function getEffectiveEngineConfigForLive() {
    const meta = getLiveComboMeta();
    return getEffectiveEngineConfig(meta.winPct, meta.shutPct, meta.isNight);
  }
  function saveComboSliderValue(comboKey, param, val) {
    if (!st.sandboxComboProfiles || typeof st.sandboxComboProfiles !== "object") st.sandboxComboProfiles = {};
    if (!st.sandboxComboProfiles[comboKey]) st.sandboxComboProfiles[comboKey] = {};
    st.sandboxComboProfiles[comboKey][param] = Number(val);
  }

  function buildGardenLiveContext(now = Date.now()) {
    const ge = window.GardenEngine;
    const p = st.plant.potions || {};
    const simH = getSimHour();
    const atmo = getAtmoMode();
    const wOv = st.sandbox?.windOverride;
    let windKmh = Number(st.simWeather?.windSpeedKmh ?? (st.sandbox?.windAuto ? 24 : 6));
    let windType = null;
    if (wOv === false) { windKmh = 0; windType = "none"; }
    else if (wOv === "fan") { windKmh = 4; windType = "fan"; }
    else if (wOv === "medium") { windKmh = 20; windType = "medium"; }
    else if (wOv === "strong") { windKmh = 42; windType = "strong"; }
    else if (wOv === true) { windKmh = 26; windType = "medium"; }
    else if (st.sandbox?.windAuto && windKmh < 12) { windKmh = 24; }

    const isNight = atmo.includes("night");
    const weather = atmo.includes("snowfall") ? "snowfall" : (atmo.includes("snow") ? "snow" : (atmo.includes("thunder") ? "thunder" : (atmo.includes("rain") ? "rain" : "clear")));
    const cloudCover = Number(st.simWeather?.cloudCover ?? (weather === "thunder" || weather === "snowfall" ? 88 : (weather === "rain" || weather === "snow" ? 72 : 12)));
    const humidity = Number(st.simWeather?.humidity ?? (weather !== "clear" ? 78 : 50));
    const externalTempC = Number(st.simWeather?.cataniaTemp ?? (isNight ? 14 : 22));
    const windowOpenPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(st.plant.windowLevel)) : Math.round((1 - (Number(st.plant.windowLevel) || 0)) * 100);
    const shutterOpenPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(st.plant.shutterLevel)) : Math.round((1 - (Number(st.plant.shutterLevel) || 0)) * 100);

    const remH = {
      elisir: Math.max(0, ((p.waterEnd || 0) - now) / 3600000),
      integratori: Math.max(0, ((p.gumEnd || 0) - now) / 3600000),
      gramo: Math.max(0, ((p.walkEnd || 0) - now) / 3600000),
      fan: Math.max(0, ((p.sunEnd || 0) - now) / 3600000),
      dew: Math.max(0, ((p.memEnd || 0) - now) / 3600000),
      radio: Math.max(0, ((p.radioEnd || 0) - now) / 3600000),
      uv: Math.max(0, ((p.tvEnd || 0) - now) / 3600000)
    };
    const boosts = {
      elisir: remH.elisir > 0,
      integratori: remH.integratori > 0,
      gramo: remH.gramo > 0,
      fan: remH.fan > 0,
      dew: remH.dew > 0,
      radio: remH.radio > 0,
      uv: remH.uv > 0,
      remH
    };
    const env = {
      externalTempC, windSpeedKmh: windKmh, windType,
      solarIntensity: st.simWeather?.solarIntensity ?? null,
      cloudCover, humidity, hour: simH, isNight, weather
    };
    const controls = { windowOpenPct, shutterOpenPct };
    return { env, controls, boosts };
  }

  function previewCentralGardenMetrics() {
    const ge = window.GardenEngine;
    if (!ge) return null;
    const now = Date.now(), { env, controls, boosts } = buildGardenLiveContext(now);
    const effCfg = getEffectiveEngineConfig(controls.windowOpenPct, controls.shutterOpenPct, env.isNight);
    const plantInput = {
      waterLevel: Number(st.plant.waterLevel || 0),
      fertLevel: Number(st.plant.fertLevel || 0),
      sunLevel: Number(st.plant.sunLevel ?? 50),
      energyLevel: Number(st.plant.energyLevel ?? 0),
      internalTempC: Number(st.plant.internalTempC ?? 20),
      darkHours: Number(st.plant.darkHours ?? 0),
      lightHours: Number(st.plant.lightHours ?? 0),
      windExposure: Number(st.plant.windExposure || 0),
      heatExposure: Number(st.plant.heatExposure || 0),
      stressLevel: Number(st.plant.stressLevel || 0),
      stageIdx: Math.max(0, getGardenStageIdx()),
      soilMult: getSoilStats().mult,
      fertRecentlyApplied: ((now - (st.plant.lastFertTs || 0)) < 86400000) && (st.plant.fertLevel || 0) > 0
    };
    return ge.stepGardenSimulation(plantInput, env, controls, boosts, 0, effCfg);
  }

  function nudgeTempTowardEquilibrium(blendFactor = 0.25) {
    if (st.sandbox?.plantHot || st.sandbox?.plantCold) return;
    const res = previewCentralGardenMetrics();
    if (!res) return;
    const cur = Number(st.plant.internalTempC ?? 20);
    st.plant.internalTempC = rD2(cur + (res.metrics.tempEq - cur) * clamp(blendFactor, 0, 1));
    st.plant.sunLevel = res.state.sunLevel;
  }

  function runCentralGardenStep(elapsedHours) {
    const ge = window.GardenEngine;
    if (!ge || !st.plant?.seedPurchased) return null;
    const now = Date.now(), { env, controls, boosts } = buildGardenLiveContext(now);
    const effCfg = getEffectiveEngineConfig(controls.windowOpenPct, controls.shutterOpenPct, env.isNight);
    const plantInput = {
      waterLevel: Number(st.plant.waterLevel || 0),
      fertLevel: Number(st.plant.fertLevel || 0),
      sunLevel: Number(st.plant.sunLevel ?? 50),
      energyLevel: Number(st.plant.energyLevel ?? 0),
      internalTempC: Number(st.plant.internalTempC ?? 20),
      darkHours: Number(st.plant.darkHours ?? 0),
      lightHours: Number(st.plant.lightHours ?? 0),
      windExposure: Number(st.plant.windExposure || 0),
      heatExposure: Number(st.plant.heatExposure || 0),
      stressLevel: Number(st.plant.stressLevel || 0),
      stageIdx: Math.max(0, getGardenStageIdx()),
      soilMult: getSoilStats().mult,
      fertRecentlyApplied: ((now - (st.plant.lastFertTs || 0)) < 86400000) && (st.plant.fertLevel || 0) > 0
    };
    const oldE = plantInput.energyLevel;
    const res = ge.stepGardenSimulation(plantInput, env, controls, boosts, elapsedHours, effCfg);
    st.plant.waterLevel = res.state.waterLevel;
    st.plant.fertLevel = res.state.fertLevel;
    st.plant.sunLevel = res.state.sunLevel;
    if (!st.sandbox?.plantHot && !st.sandbox?.plantCold) {
      st.plant.internalTempC = res.state.internalTempC;
    }
    st.plant.darkHours = res.state.darkHours;
    st.plant.lightHours = res.state.lightHours;
    st.plant.windExposure = res.state.windExposure;
    st.plant.heatExposure = res.state.heatExposure;
    st.plant.stressLevel = res.state.stressLevel;
    st.plant.energyLevel = res.state.energyLevel;
    st.plant.lastAirExchange = res.metrics.airExchangeRate;
    st.plant.lastNetWaterH = res.metrics.netWaterPerHour;
    st.plant.lastStatusLabel = res.status.label;
    st.plant.lastReasons = res.reasons;

    const deltaE = Math.max(0, oldE - res.state.energyLevel);
    if (deltaE > 0) st.balances.fitness = Math.max(0, rD2((Number(st.balances.fitness) || 0) - deltaE));
    if (res.state.energyLevel <= 0) {
      if (oldE > 0 && res.metrics.energyDrainPerHour > 0) {
        const usedH = oldE / res.metrics.energyDrainPerHour;
        st.plant.energyZeroHours = (st.plant.energyZeroHours || 0) + Math.max(0, elapsedHours - usedH);
      } else if (elapsedHours > 0) {
        st.plant.energyZeroHours = (st.plant.energyZeroHours || 0) + elapsedHours;
      }
      if (!st.plant.energyZeroSinceTs) st.plant.energyZeroSinceTs = now;
    } else {
      st.plant.energyZeroHours = 0;
      st.plant.energyZeroSinceTs = null;
    }
    st.plant.lastDecayTs = now;
    st.plant.lastEnergyTs = now;
    return res;
  }

  const isGardenControlsEditable = () => !isGardenIndoorDark() && (Number(st.gardenAccessUntil || 0) > Date.now());
  function cycle5StepLevel(curLvl) {
    const ge = window.GardenEngine;
    const openPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(curLvl)) : Math.round((1 - (Number(curLvl) || 0)) * 100);
    const seq = [100, 75, 50, 25, 0];
    const idx = seq.indexOf(openPct);
    const nextOpen = seq[(idx + 1) % seq.length];
    return { nextOpen, nextLvl: ge ? ge.openPctToLevel(nextOpen) : (1 - nextOpen / 100) };
  }
  window.cycleGardenShutter = function () {
    if (!st.plant || isGardenIndoorDark()) return;
    if (!isGardenControlsEditable()) { toast("🔒 Attiva Dedica 10 Minuti per regolare la Serranda!"); return; }
    const { nextOpen, nextLvl } = cycle5StepLevel(st.plant.shutterLevel);
    const now = Date.now();
    st.plant.shutterLevel = nextLvl; st.plant.shutterChangedTs = now;
    if (nextOpen === 25) st.plant.shutter34StartTs = now;
    if (nextOpen === 100 && getAtmoMode() === "morning") st.plant.lastFullSunTs = now;
    nudgeTempTowardEquilibrium(0.32);
    save(); rGarden(); syncSandboxBtns();
    toast(`🎚️ Serranda: ${nextOpen === 0 ? "Chiusa (0%)" : `${nextOpen}% aperta`}`);
  };
  window.cycleGardenWindow = function () {
    if (!st.plant || isGardenIndoorDark()) return;
    if (!isGardenControlsEditable()) { toast("🔒 Attiva Dedica 10 Minuti per spostare la finestra!"); return; }
    const { nextOpen, nextLvl } = cycle5StepLevel(st.plant.windowLevel);
    st.plant.windowLevel = nextLvl; st.plant.windowChangedTs = Date.now();
    nudgeTempTowardEquilibrium(0.32);
    save(); rGarden(); syncSandboxBtns(); updateGardenWindAndStorm();
    toast(`🪟 Finestra: ${nextOpen === 0 ? "Chiusa (0%)" : `${nextOpen}% aperta`}`);
  };
  onClick("btnHudCycleWindow", window.cycleGardenWindow);
  onClick("btnHudCycleShutter", window.cycleGardenShutter);

  function initGardenWindowDrag() {
    const svg = document.getElementById("gardenSceneSvg");
    if (!svg || svg.dataset.dragBound) return;
    svg.dataset.dragBound = "1";
    let dragging = false, startY = 0, startSvgY = 0, startLvl = 0, moved = false;
    const toSvgY = (clientX, clientY) => {
      try {
        const ctm = svg.getScreenCTM();
        if (ctm) { const pt = svg.createSVGPoint(); pt.x = clientX; pt.y = clientY; return pt.matrixTransform(ctm.inverse()).y; }
      } catch (e) {}
      const r = svg.getBoundingClientRect();
      return r.height > 0 ? ((clientY - r.top) / r.height) * 380 : 120;
    };
    svg.addEventListener("pointerdown", e => {
      if (e.target.closest("#gardenShutterCordTarget")) return;
      if (!e.target.closest("#gardenWindowHandleTarget") || isGardenIndoorDark()) return;
      if (!isGardenControlsEditable()) { toast("🔒 Attiva Dedica 10 Minuti per spostare la Finestra!"); return; }
      e.preventDefault(); dragging = true; startY = e.clientY; startSvgY = toSvgY(e.clientX, e.clientY);
      startLvl = Number(st.plant?.windowLevel) || 0; moved = false;
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    });
    svg.addEventListener("pointermove", e => {
      if (!dragging) return;
      if (Math.abs(e.clientY - startY) > 6) moved = true;
      if (!moved) return;
      const curSvgY = toSvgY(e.clientX, e.clientY);
      st.plant.windowLevel = Math.round(clamp(startLvl + (curSvgY - startSvgY) / 230, 0, 1) * 4) / 4;
      rGarden(); updateGardenWindAndStorm();
    });
    const endDrag = e => {
      if (!dragging) return;
      dragging = false;
      try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!moved) window.cycleGardenWindow();
      else {
        const ge = window.GardenEngine;
        const openPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(st.plant.windowLevel)) : Math.round((1 - (st.plant.windowLevel || 0)) * 100);
        st.plant.windowLevel = ge ? ge.openPctToLevel(openPct) : st.plant.windowLevel;
        st.plant.windowChangedTs = Date.now();
        nudgeTempTowardEquilibrium(0.32);
        save(); rGarden(); syncSandboxBtns(); updateGardenWindAndStorm();
        toast(openPct === 0 ? "🪟 Finestra chiusa (0%)" : `🪟 Finestra: ${openPct}% aperta`);
      }
    };
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", () => { dragging = false; });
  }

  function getPlantMood() {
    const hasSeed = Boolean(st.plant?.seedPurchased), rawWater = Math.round(st.plant?.waterLevel || 0);
    const tempC = Number(st.plant?.internalTempC ?? 20);
    const cfg = getEffectiveEngineConfigForLive();
    const freezeThr = Number(cfg.freezeThresholdC ?? 10.0);
    const coldThr = Number(cfg.coldThresholdC ?? 16.0);
    const warmThr = Number(cfg.warmThresholdC ?? 25.0);
    const heatThr = Number(cfg.heatThresholdC ?? 30.0);
    const maxDarkH = Number(cfg.maxDarkHoursBeforeStress ?? 16.0);

    const isDead = hasSeed && (rawWater <= 0 || Boolean(st.sandbox?.plantSad));
    const isFreezing = hasSeed && !isDead && (Boolean(st.sandbox?.plantCold) || tempC < freezeThr);
    const isCold = hasSeed && !isDead && !isFreezing && (tempC < coldThr || (st.plant.windExposure || 0) >= 55);
    const isFire = hasSeed && !isDead && (Boolean(st.sandbox?.plantHot) || tempC > heatThr || (st.plant.heatExposure || 0) >= 55);
    const isWarm = hasSeed && !isDead && !isFire && tempC >= warmThr;
    const isHot = isFire || isWarm;
    const isLowLight = hasSeed && !isDead && Number(st.plant.darkHours || 0) >= maxDarkH;
    const isDying = hasSeed && !isDead && (isLowLight || (st.plant.stressLevel || 0) >= 65 || rawWater < 15 || rawWater > 115 || tempC > 37 || tempC < 0);
    const isThriving = hasSeed && !isDead && !isDying && !isCold && !isFreezing && !isHot && rawWater >= 35 && rawWater <= 100 && tempC >= coldThr && tempC < warmThr;

    return { isDead, isDying, isLowLight, isCold, isFreezing, isWarm, isFire, isHot, isThriving };
  }

  let nextAmbientWaveTs = Date.now() + 3000;
  function triggerGardenPlantWave(kind = "green", intensity = 1) {
    if (st.activeTab !== "view-garden" || !st.plant?.seedPurchased) return;
    const fx = document.getElementById("gardenPlantFx"), pt = document.getElementById("gardenPlantTapTarget");
    if (kind === "green" && pt) {
      pt.classList.remove("plant-green-vibrate"); void pt.offsetWidth;
      pt.classList.add("plant-green-vibrate");
      setTimeout(() => pt.classList.remove("plant-green-vibrate"), 560);
    }
    if (!fx) return;
    let ringCls = "", moteCls = "plant-green-mote", rings = 1, motes = 5;
    if (kind === "purple") {
      ringCls = intensity <= 2 ? "purple-faint" : "purple"; moteCls = "plant-purple-mote";
      rings = intensity >= 5 ? 3 : (intensity >= 3 ? 2 : 1); motes = intensity >= 5 ? 14 : (intensity >= 3 ? 7 : 3);
    } else if (kind === "red") { ringCls = "red-soft"; moteCls = "plant-red-mote"; }
    else if (kind === "cold") { ringCls = "cold-blue"; moteCls = "plant-cold-mote"; }
    else if (kind === "hot") { ringCls = "heat-orange"; moteCls = "plant-hot-mote"; }
    else { rings = intensity >= 2 ? 2 : 1; motes = intensity >= 2 ? 10 : 5; }
    for (let i = 0; i < rings; i++) {
      const r = document.createElement("div");
      r.className = "plant-vib-ring" + (ringCls ? " " + ringCls : "");
      r.style.animationDelay = `${i * 0.16}s`;
      fx.appendChild(r);
      setTimeout(() => r.remove(), 1400);
    }
    for (let i = 0; i < motes; i++) {
      const m = document.createElement("div"), ang = (Math.PI * 2 / motes) * i + Math.random() * 0.4, dist = 24 + Math.random() * 34;
      m.className = moteCls;
      m.style.setProperty("--tx", `${Math.round(Math.cos(ang) * dist)}px`);
      m.style.setProperty("--ty", `${Math.round(Math.sin(ang) * dist - 14)}px`);
      m.style.setProperty("--rot", "0deg");
      fx.appendChild(m);
      setTimeout(() => m.remove(), 1100);
    }
  }
  function getGardenZeroHours() {
    const e = Math.max(0, Math.min(ENERGY_MAX, Number(st.plant?.energyLevel ?? 0)));
    return e > 0 ? 0 : Number(st.plant?.energyZeroHours || 0) + (st.plant?.energyZeroSinceTs ? Math.max(0, (Date.now() - st.plant.energyZeroSinceTs) / 3600000) : 0);
  }
  function getGardenLiveApy() {
    const rawWater = Math.round(st.plant.waterLevel || 0), rawSun = Math.round(st.plant.sunLevel ?? 50);
    const energyMin = Math.max(0, Math.min(ENERGY_MAX, Number(st.plant?.energyLevel ?? 0))), now = Date.now(), p = st.plant.potions;
    const waterEff = Math.max(0, Math.min(1, rawWater / 100)), sunEff = rawSun <= 10 ? 0.65 : (rawSun > 85 ? 0.75 : 1.0);
    if (!st.plant.seedPurchased || rawWater <= 0) return { baseApy: 0, boostApy: 0, totalApy: 0, isTicking: false };
    let boostRaw = ((p.waterEnd || 0) > now ? 0.02 : 0) + ((p.gumEnd || 0) > now ? 0.025 : 0) + ((p.memEnd || 0) > now ? 0.025 : 0);
    if (energyMin > 0) boostRaw += ((p.sunEnd || 0) > now ? 0.02 : 0) + ((p.walkEnd || 0) > now ? 0.035 : 0) + ((p.radioEnd || 0) > now ? 0.02 : 0) + ((p.tvEnd || 0) > now ? 0.03 : 0);
    const gramoBonus = (energyMin > 0 && (p.walkEnd || 0) > now) ? (1 + (st.gardenEngineConfig?.gramoYieldBonus ?? 0.10)) : 1.0;
    const soilYield = getSoilStats().yieldMult * gramoBonus;
    const baseApy = energyMin > 0 ? (BASE_GARDEN_APY * waterEff * sunEff * soilYield) : 0;
    const boostApy = Math.min(MAX_BOOST_APY + 0.02, boostRaw) * waterEff * sunEff * soilYield;
    return { baseApy, boostApy, totalApy: baseApy + boostApy, isTicking: (st.plant.fertInvested || 0) > 0 && (baseApy + boostApy) > 0 };
  }
  function updateGardenYield() {
    const now = Date.now();
    if (!st.plant.lastYieldTs) { st.plant.lastYieldTs = now; return; }
    const elapsedSec = Math.max(0, (now - st.plant.lastYieldTs) / 1000);
    st.plant.lastYieldTs = now;
    const inv = Math.max(0, Number(st.plant.fertInvested) || 0);
    if (!st.plant.seedPurchased || inv <= 0 || elapsedSec <= 0) return;
    const { totalApy } = getGardenLiveApy();
    if (totalApy > 0) st.plant.liveEarnedZ = Number(st.plant.liveEarnedZ || 0) + (inv * totalApy * elapsedSec) / (365 * 86400);
  }
  function advanceGardenClocksByHours(hours) {
    const ms = Math.max(0, hours * 3600000);
    if (ms <= 0) return;
    runCentralGardenStep(hours);
    if ((st.gardenAccessUntil || 0) > 0) st.gardenAccessUntil = Math.max(0, st.gardenAccessUntil - ms);
    if ((st.plant.lastFertTs || 0) > 0) st.plant.lastFertTs -= ms;
    if ((st.plant.shutterChangedTs || 0) > 0) st.plant.shutterChangedTs -= ms;
    if ((st.plant.shutter34StartTs || 0) > 0) st.plant.shutter34StartTs -= ms;
    if ((st.plant.lastFullSunTs || 0) > 0 && (Number(st.plant.shutterLevel) || 0) >= 0.4) st.plant.lastFullSunTs -= ms;
    Object.keys(POTION_MAX_H).forEach(k => { if ((st.plant.potions?.[k] || 0) > 0) st.plant.potions[k] = Math.max(0, st.plant.potions[k] - ms); });
  }
  function applyFullDayPlantUpdate() {
    const inv = Math.max(0, Number(st.plant.fertInvested) || 0);
    if (st.plant.seedPurchased && inv > 0) {
      const { totalApy } = getGardenLiveApy();
      if (totalApy > 0) st.plant.liveEarnedZ = Number(st.plant.liveEarnedZ || 0) + (inv * totalApy) / 365;
    }
    st.plant.lastYieldTs = Date.now();
    advanceGardenClocksByHours(24);
    if (st.plant.seedPurchased) {
      const oldS = Math.min(3, Math.floor((st.plant.cycleDay - 1) / 53));
      st.plant.cycleDay = Math.min(210, (st.plant.cycleDay || 1) + 1);
      if (Math.min(3, Math.floor((st.plant.cycleDay - 1) / 53)) > oldS) toast("🎉 Piantina cresciuta!");
      checkRealPlantLifecyclePreset();
    }
  }
  function expireFoodStashForDay(newDayKey) {
    let removed = 0;
    if (Array.isArray(st.foodStashItems) && st.foodStashItems.length) {
      const before = st.foodStashItems.length;
      st.foodStashItems = st.foodStashItems.filter(it => !it.expiresDay || newDayKey < it.expiresDay);
      const r1 = before - st.foodStashItems.length;
      if (r1 > 0) { st.stash.food = rD2(st.foodStashItems.reduce((a, x) => a + (x.half ? 0.5 : 1), 0)); removed += r1; }
    }
    if (Array.isArray(st.goodFoodStashItems) && st.goodFoodStashItems.length) {
      const before = st.goodFoodStashItems.length;
      st.goodFoodStashItems = st.goodFoodStashItems.filter(it => !it.expiresDay || newDayKey < it.expiresDay);
      const r2 = before - st.goodFoodStashItems.length;
      if (r2 > 0) { st.stash.goodFood = rD2(st.goodFoodStashItems.reduce((a, x) => a + (x.half ? 0.5 : 1), 0)); removed += r2; }
    }
    return removed;
  }

  let hgFlipFlag = { fitness: false, zen: false, food: false, porn: false, custom: false }, piggySmashFlag = false;
  function triggerHourglassFlip(m) {
    hgFlipFlag[m] = true;
    setTimeout(() => { hgFlipFlag[m] = false; if (st.activeMode === m) rHome(); }, 720);
  }
  function isCustomHabitOkForDay(ch, dk = st.currentDayKey) {
    if (!isCustomHabitScheduledToday(ch, dk)) return true;
    const ds = getCustomDayState(ch, dk);
    if (ch.builtin === "food") {
      const val = Number(ds.today || 0), tg = getGoodFoodTarget(ch, dk);
      return ch.goal === "gain" ? val >= tg : val <= tg + 150;
    }
    if (ch.builtin === "porn") {
      const lim = getCustomHabitTarget(ch, dk);
      return getCustomHabitWeekTotal(ch, dk) <= lim;
    }
    if (ch?.inputType === "check") return ds.checkState === "yes";
    if (ch?.countUnit === "minutes") return Number(ds.today || 0) >= Math.max(5, Number(ch.minsPerSess || 20));
    const tg = getCustomHabitTarget(ch, dk), val = Number(ds.today || 0);
    return ch.goal === "gain" ? val >= tg : val <= tg;
  }
  function isHabitOkForDay(mode, dk = st.currentDayKey) {
    if (mode === "smoke") return (st.modeToday.smoke || 0) <= getDispTarget("smoke", dk);
    if (mode === "sober") return getSoberWeekTotal(dk) <= Number(getWeekProgram("sober", dk).limit ?? 2);
    if (mode === "food") return Number(st.modeToday.food || 0) <= getDispTarget("food", dk);
    if (mode === "porn") return getPornWeekTotal(dk) <= Number(getWeekProgram("porn", dk).limit ?? 3);
    if (mode === "bet") return getBetWeekTotal(dk) <= Number(getWeekProgram("bet", dk).limit ?? 2);
    if (mode === "custom") return getEnabledCustomHabits().every(ch => isCustomHabitOkForDay(ch, dk));
    if (mode === "fitness" || mode === "zen") {
      if (!isScheduledDay(mode, dk)) return true;
      const mins = Number(st.modeToday[mode] || 0), req = Number(getWeekProgram(mode, dk).minutes || 20);
      return mins >= req || (st.sessionsToday?.[mode] || 0) > 0 || (st.modeQuick15Today?.[mode] || 0) > 0;
    }
    return true;
  }

  function finalizeDay(dk, showModal, expiredCount = 0) {
    ensurePeriods(dk);
    const frozen = isFrozenDay(dk), isSunday = weekdayOf(dk) === 0;
    const smokeOn = isBadHabitActive("smoke"), soberOn = isBadHabitActive("sober"), foodOn = isBadHabitActive("food");
    const betOn = isBadHabitActive("bet");
    const oldFitLvl = getPiggyLevel("fitness").idx, oldZenLvl = getPiggyLevel("zen").idx;
    const smkBase = getSavingBaseTarget("smoke"), smkVal = Math.max(0, +st.modeToday.smoke || 0);
    const dfSmk = rD4(smkBase - smkVal), ttSmk = (frozen || !smokeOn) ? 0 : rD4(dfSmk * unitP());
    if (smokeOn && !frozen && ttSmk !== 0) {
      st.balances.smoke = rD4(Math.max(0, st.balances.smoke + ttSmk));
      st.tokenHistory.unshift({ type: "tobacco", date: dk, savedCigs: dfSmk, amount: ttSmk, unitPrice: rD4(unitP()) });
    }
    if (smokeOn && !frozen && smkVal <= getDispTarget("smoke")) { st.weekCounts.smoke++; st.weekCleanDays.smoke++; }
    else if (!frozen) st.weekCleanDays.smoke = 0;

    const sobFirstLim = getSoberFirstWeekLimit(), sobSubLim = Number(getWeekProgram("sober", dk).limit ?? 2);
    const sobVal = Math.max(0, +st.modeToday.sober || 0), wDrank = getSoberWeekTotal(dk);
    let ttSob = 0;
    if (soberOn && !frozen) {
      st.monthTotals.sober = (st.monthTotals.sober || 0) + sobVal;
      if (isSunday && (st.soberValidatedToday || st.soberWeekValidated)) {
        ttSob = rD4(rD4((sobFirstLim - wDrank) * soberDrinkValue()) - (st.soberWeekCredited || 0));
        st.soberWeekCredited = rD4((st.soberWeekCredited || 0) + ttSob);
        if (ttSob !== 0) {
          st.balances.sober = rD4(Math.max(0, st.balances.sober + ttSob));
          st.tokenHistory.unshift({ type: "purchase", date: dk, icon: "🍷", label: `Sober Settimana (${fmtMin(wDrank)}/${fmtMin(sobSubLim)})`, amountText: `${ttSob >= 0 ? "+" : ""}${fE(ttSob).replace(" €", "")} €L̸` });
        }
      }
      if (st.soberValidatedToday && wDrank <= sobSubLim) { st.weekCounts.sober++; st.weekCleanDays.sober++; }
      else if (wDrank > sobSubLim) st.weekCleanDays.sober = 0;
    }

    const foodVal = Math.max(0, Number(st.modeToday.food || 0));
    let ttFood = 0;
    if (foodOn && !frozen) {
      st.monthTotals.food = (st.monthTotals.food || 0) + foodVal;
      ttFood = computeFoodLoseValue(foodVal);
      if (ttFood !== 0) {
        st.balances.food = rD4(Math.max(0, (st.balances.food || 0) + ttFood));
        st.tokenHistory.unshift({ type: "purchase", date: dk, icon: "🥐", label: `Food (${foodVal} kal)`, amountText: `${ttFood >= 0 ? "+" : ""}${fECal(ttFood)}` });
      }
      if (isHabitOkForDay("food", dk)) { st.weekCounts.food++; st.weekCleanDays.food++; }
      else st.weekCleanDays.food = 0;
    }

    const betFirstLim = getBetFirstWeekLimit(), betSubLim = Number(getWeekProgram("bet", dk).limit ?? 2);
    const betVal = Math.max(0, Number(st.modeToday.bet || 0)), wBet = getBetWeekTotal(dk);
    let ttBet = 0;
    if (betOn && !frozen) {
      st.monthTotals.bet = (st.monthTotals.bet || 0) + betVal;
      if (isSunday && (st.betValidatedToday || st.betWeekValidated)) {
        ttBet = rD4(rD4((betFirstLim - wBet) * betUnitPrice()) - (st.betWeekCredited || 0));
        st.betWeekCredited = rD4((st.betWeekCredited || 0) + ttBet);
        if (ttBet !== 0) {
          st.balances.bet = rD4(Math.max(0, (st.balances.bet || 0) + ttBet));
          st.tokenHistory.unshift({ type: "purchase", date: dk, icon: "🎰", label: `Bet Settimana (${fmtMin(wBet)}/${fmtMin(betSubLim)})`, amountText: `${ttBet >= 0 ? "+" : ""}${fEBet(ttBet)}` });
        }
      }
      if (st.betValidatedToday && wBet <= betSubLim) { st.weekCounts.bet++; st.weekCleanDays.bet++; }
      else if (wBet > betSubLim) st.weekCleanDays.bet = 0;
    }

    let ttCustomOxy = 0;
    if (!frozen) {
      let allCustomOk = true;
      getEnabledCustomHabits().forEach(ch => {
        const ds = getCustomDayState(ch, dk);
        const val = Math.max(0, Number(ds.today || 0));
        st.monthTotals.custom = (st.monthTotals.custom || 0) + val;
        const isWeeklyCalc = ch.builtin === "porn" || (ch.freq !== "daily" && ch.inputType !== "check" && !ch.builtin);
        const delta = !isWeeklyCalc
          ? getCustomHabitTodayPending(ch, dk)
          : (isSunday && (ds.validatedToday || ch.weekValidated) ? rD2(getCustomHabitTodayPending(ch, dk) - (ch.weekCredited || 0)) : 0);
        if (isWeeklyCalc && isSunday && (ds.validatedToday || ch.weekValidated)) ch.weekCredited = rD2((ch.weekCredited || 0) + delta);
        if (delta !== 0) {
          ch.balance = rD2(Math.max(0, (Number(ch.balance) || 0) + delta));
          ttCustomOxy = rD2(ttCustomOxy + delta);
          st.tokenHistory.unshift({ type: "purchase", date: dk, icon: ch.icon, label: ch.title, amountText: `${delta >= 0 ? "+" : ""}${fOxy(delta)}` });
        }
        if (isCustomHabitOkForDay(ch, dk)) { ch.weekCounts = (ch.weekCounts || 0) + 1; ch.weekCleanDays = (ch.weekCleanDays || 0) + 1; }
        else { ch.weekCleanDays = 0; allCustomOk = false; }
      });
      syncPrimaryCustomMirror();
      if (allCustomOk) { st.weekCounts.custom++; st.weekCleanDays.custom++; } else st.weekCleanDays.custom = 0;
    }

    ["fitness", "zen"].forEach(m => {
      const mins = Math.max(0, Number(st.modeToday[m]) || 0);
      const remMins = Math.max(0, rD2(mins - Math.max(0, Number(st.sessionCreditedMinToday?.[m]) || 0)));
      if (!frozen && mins > 0) {
        st.monthTotals[m] = (st.monthTotals[m] || 0) + mins;
        st.monthSessionCounts[m] = (st.monthSessionCounts[m] || 0) + Math.max(0, Number(st.sessionsToday?.[m]) || 0);
        if (remMins > 0) {
          st.balances[m] = rD2((Number(st.balances[m]) || 0) + remMins);
          if (m === "fitness") {
            st.plant.energyLevel = Math.min(ENERGY_MAX, (Number(st.plant.energyLevel) || 0) + remMins);
            if (st.plant.energyLevel > 0) { st.plant.energyZeroSinceTs = null; st.plant.energyZeroHours = 0; }
          }
          st.tokenHistory.unshift({ type: "purchase", date: dk, icon: m === "fitness" ? "💪" : "🧘", label: `Accredito ${m === "fitness" ? "Fitness" : "Zen"}`, amountText: `+${fmtMin(remMins)} min` });
        }
      }
    });

    // Accredito minuti guadagnati nell'Hub (Gain) al Garden di Minute5, dopo la mezzanotte.
    try {
      const gf = document.getElementById("gainFrame");
      const api = gf && gf.contentWindow && gf.contentWindow.GainGardenAPI ? gf.contentWindow.GainGardenAPI : null;
      if (api && typeof api.getStats === "function") {
        if (!st.gainCreditedMin) st.gainCreditedMin = { sport: 0, zen: 0 };
        const gs = api.getStats();
        const curSport = Math.max(0, Number(gs.sportMin) || 0);
        const curZen = Math.max(0, Number(gs.zenMin) || 0);
        const dSport = Math.max(0, curSport - (Number(st.gainCreditedMin.sport) || 0));
        const dZen = Math.max(0, curZen - (Number(st.gainCreditedMin.zen) || 0));
        if (dSport > 0) {
          st.balances.fitness = rD2((Number(st.balances.fitness) || 0) + dSport);
          st.plant.energyLevel = Math.min(ENERGY_MAX, (Number(st.plant.energyLevel) || 0) + dSport);
          if (st.plant.energyLevel > 0) { st.plant.energyZeroSinceTs = null; st.plant.energyZeroHours = 0; }
          st.tokenHistory.unshift({ type: "purchase", date: dk, icon: "🏃", label: "Accredito Sport (Hub)", amountText: `+${fmtMin(dSport)} min` });
        }
        if (dZen > 0) {
          st.balances.zen = rD2((Number(st.balances.zen) || 0) + dZen);
          st.tokenHistory.unshift({ type: "purchase", date: dk, icon: "🧘", label: "Accredito Zen (Hub)", amountText: `+${fmtMin(dZen)} min` });
        }
        st.gainCreditedMin.sport = curSport;
        st.gainCreditedMin.zen = curZen;
      }
    } catch (e) { /* gain non pronto */ }

    if (getPiggyLevel("fitness").idx > oldFitLvl) triggerHourglassFlip("fitness");
    if (getPiggyLevel("zen").idx > oldZenLvl) triggerHourglassFlip("zen");

    const sundayRewards = [];
    if (isSunday) {
      [...getBadHabits(), "custom"].forEach(m => {
        if ((st.weekCleanDays[m] || 0) >= 7) {
          const rZ = 10 + Math.floor(Math.random() * 21);
          st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + rZ);
          st.weekCleanDays[m] = 0;
          st.tokenHistory.unshift({ type: "earnings", date: dk, videosCount: 0, amount: rZ, label: `Premio Domenica ${m.toUpperCase()}` });
          sundayRewards.push(`${m.toUpperCase()}: +${rZ} Z̸`);
        }
      });
      ["fitness", "zen"].forEach(m => {
        if (st.sessionWeek?.[m] && st.sessionWeek[m].count >= Math.max(1, getWeekProgram(m, dk).sessions) && !st.sessionWeek[m].bonusPaid) {
          const rZ = 10 + Math.floor(Math.random() * 21);
          st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + rZ);
          st.sessionWeek[m].bonusPaid = true;
          st.tokenHistory.unshift({ type: "earnings", date: dk, videosCount: 0, amount: rZ, label: `Premio Domenica ${m.toUpperCase()}` });
          sundayRewards.push(`${m.toUpperCase()}: +${rZ} Z̸`);
        }
      });
    }

    const pornCh = getCustomBuiltin("porn"), pornVal = Number(pornCh?.today || 0), wPorn = getPornWeekTotal(dk), pornSubLim = pornCh ? getCustomHabitTarget(pornCh, dk) : 3;
    const barColors = {
      smoke: frozen ? "#38bdf8" : getCounterColor(smkVal, getDispTarget("smoke")).col,
      sober: frozen ? "#38bdf8" : getCounterColor(wDrank, sobSubLim).col,
      food: frozen ? "#38bdf8" : (isHabitOkForDay("food", dk) ? "#22c55e" : "#ff2d55"),
      porn: frozen ? "#38bdf8" : getCounterColor(wPorn, pornSubLim).col,
      bet: frozen ? "#38bdf8" : getCounterColor(wBet, betSubLim).col,
      custom: frozen ? "#38bdf8" : (isHabitOkForDay("custom", dk) ? "#22c55e" : "#ff2d55"),
      fitness: frozen ? "#38bdf8" : ((Number(st.modeToday.fitness) || 0) <= 0 ? "#9f1239" : getTimeCounterColor(Number(st.sessionWeek?.fitness?.earned || 0), getWeekProgram("fitness", dk).minutes * Math.max(1, getWeekProgram("fitness", dk).sessions)).col),
      zen: frozen ? "#38bdf8" : ((Number(st.modeToday.zen) || 0) <= 0 ? "#9f1239" : getTimeCounterColor(Number(st.sessionWeek?.zen?.earned || 0), getWeekProgram("zen", dk).minutes * Math.max(1, getWeekProgram("zen", dk).sessions)).col)
    };
    const vt = rD2(st.todayVideoEarnings || 0), vc = +st.todayVideosWatched || 0;
    const idx = st.dailyHistory.findIndex(x => x.date === dk);
    const en = {
      date: dk, smoked: smkVal, target: getDispTarget("smoke"), savedCigs: dfSmk, tokenValue: ttSmk,
      videoEarnings: vt, videosCount: vc, sober: sobVal, soberTarget: rD2(sobSubLim / 7), food: foodVal,
      porn: pornVal, pornTarget: rD2(pornSubLim / 7), bet: betVal, betTarget: rD2(betSubLim / 7),
      custom: Number(st.modeToday.custom || 0), customTarget: getSavingBaseTarget("custom"),
      fitness: Math.max(0, +st.modeToday.fitness || 0), zen: Math.max(0, +st.modeToday.zen || 0), frozen, barColors
    };
    if (idx >= 0) st.dailyHistory[idx] = en; else st.dailyHistory.push(en);
    if (vt > 0) st.tokenHistory.unshift({ type: "earnings", date: dk, videosCount: vc, amount: vt });
    if (st.bunker.base > 0) st.bunker.daysAged = (st.bunker.daysAged || 0) + 1;
    applyFullDayPlantUpdate(); advanceGarageDay(); checkGarageSales(86400000);

    if (showModal) {
      const ico = document.getElementById("midnightSummaryIco"), tit = document.getElementById("midnightSummaryTitle"), lines = [];
      if (ico) ico.textContent = "🌙";
      if (tit) { tit.textContent = "Riepilogo di Mezzanotte!"; tit.style.color = "var(--gold2)"; }
      if (smokeOn) lines.push(`🚬 Smoke: <strong style="color:${ttSmk >= 0 ? "var(--gold2)" : "var(--red)"};">${ttSmk >= 0 ? "+" : ""}${fEG(ttSmk)}</strong>`);
      if (soberOn && !frozen) lines.push(`🍷 Sober: <strong>${ttSob >= 0 ? "+" : ""}${fEL(ttSob)}</strong>`);
      if (foodOn && !frozen) lines.push(`🥐 Food: <strong>${ttFood >= 0 ? "+" : ""}${fECal(ttFood)}</strong>`);
      if (betOn && !frozen) lines.push(isSunday ? `🎰 Bet (Dom.): <strong>${fEBet(ttBet)}</strong>` : `🎰 Bet: Dom. (${fmtMin(wBet)}/${fmtMin(betSubLim)})`);
      if (!frozen && ttCustomOxy !== 0) lines.push(`🌟 Good Habit: <strong>🫧 ${ttCustomOxy >= 0 ? "+" : ""}${fOxy(ttCustomOxy)}</strong>`);
      if (!frozen && (st.modeToday.fitness || 0) > 0) lines.push(`💪 Fitness: +<strong>${fmtMin(st.modeToday.fitness)} min</strong>!`);
      if (!frozen && (st.modeToday.zen || 0) > 0) lines.push(`🧘 Zen: +<strong>${fmtMin(st.modeToday.zen)} min</strong>!`);
      if (expiredCount > 0) lines.push(`🗑️ Portapranzo: <strong style="color:var(--red);">${expiredCount} pasti scaduti</strong>`);
      if (sundayRewards.length) lines.push(`🏆 <strong>Premio Domenicale:</strong> <span style="color:var(--green);">${sundayRewards.join(" • ")}</span>`);
      if (vt > 0) lines.push(`🫙 Video: <strong style="color:var(--green);">+${fZ(vt)}</strong>`);
      try {
        const gf = document.getElementById("gainFrame");
        const api = gf && gf.contentWindow && gf.contentWindow.GainGardenAPI ? gf.contentWindow.GainGardenAPI : null;
        if (api) {
          const stg = typeof api.getStats === "function" ? api.getStats() : null;
          const tal = typeof api.getTalismans === "function" ? Number(api.getTalismans()) || 0 : 0;
          if (stg) {
            if (Number(stg.sportMin) > 0) lines.push(`🏃 Sport: <strong>${fmtMin(stg.sportMin)} min</strong>`);
            if (Number(stg.zenMin) > 0) lines.push(`🧘 Zen: <strong>${fmtMin(stg.zenMin)} min</strong>`);
            if (Number(stg.kw) > 0) lines.push(`⚡ kW: <strong>${Number(stg.kw).toFixed(2)}</strong>`);
            if (Number(stg.kwh) > 0) lines.push(`🔋 kWh: <strong>${Number(stg.kwh).toFixed(2)}</strong>`);
          }
          lines.push(`🌀 Talismani: <strong>${tal.toFixed(2)}</strong>`);
        }
      } catch (e) { /* ignore */ }
      setHtml("midnightSummaryText", lines.join("<br/><br/>"));
      document.getElementById("modalMidnightSummary")?.classList.add("open");
    }
  }

  function resetDailyCounters() {
    selectedViewDayKey = null;
    const preLog = st.weekDayLogs?.[st.currentDayKey];
    st.modeToday = { smoke: 0, sober: 0, food: 0, porn: 0, bet: 0, custom: 0, fitness: 0, zen: 0 };
    if (preLog?.modeToday) Object.assign(st.modeToday, preLog.modeToday);
    ensureCustomHabits().forEach(ch => {
      const preC = preLog?.custom?.[ch.id];
      ch.today = Number(preC?.today || 0);
      ch.checkState = preC?.checkState || null;
      ch.foodStepLog = Array.isArray(preC?.foodStepLog) ? preC.foodStepLog : [];
      ch.halfOpen = false; ch.halfDoneToday = false;
      ch.validatedToday = Boolean(preC?.validatedToday);
    });
    st.foodStepLog = []; st.foodGainBananasToday = 0; st.foodLoseWrappersToday = 0;
    st.soilAddedToday = defSoilAddedToday();
    st.sessionValidatedToday = { fitness: false, zen: false };
    st.sessionCreditedMinToday = { fitness: 0, zen: 0 };
    st.sessionsToday = { fitness: 0, zen: 0 };
    st.modeExtraFiveCount = { fitness: 0, zen: 0 };
    st.modeQuick15Today = { fitness: 0, zen: 0 };
    st.stashSavedToday = { smoke: 0, sober: 0, food: 0, goodFood: 0, porn: 0, bet: 0, custom: 0 };
    st.stepsToday = 0; st.stepsCreditedMinToday = 0;
    st.zenAudioSecToday = 0; st.zenAudioCreditedMinToday = 0;
    st.soberValidatedToday = false; st.pornValidatedToday = false;
    st.betValidatedToday = false; st.customValidatedToday = false;
    st.hgVisualDrop = { fitness: 0, zen: 0, lastTickTs: Date.now() };
    st.halfCigOpen = false; st.halfCigDoneToday = false; st.halfCigMark = null;
    st.halfSoberOpen = false; st.halfSoberDoneToday = false; st.halfSoberMark = null;
    st.halfFoodOpen = false; st.halfFoodDoneToday = false; st.halfFoodMark = null;
    st.halfPornOpen = false; st.halfPornDoneToday = false; st.halfPornMark = null;
    st.halfBetOpen = false; st.halfBetDoneToday = false; st.halfBetMark = null;
    st.halfCustomOpen = false; st.halfCustomDoneToday = false; st.halfCustomMark = null;
    st.todayVideosWatched = 0; st.todayVideoEarnings = 0;
    st.plant.usedToday = { water: false, gum: false, walk: false, care: false, mem: false, radio: false, tv: false };
  }

  function rollover(anim) {
    const rt = dKey();
    if (!st.lastRealDateKey) st.lastRealDateKey = rt;
    if (rt > st.lastRealDateKey) {
      const nextDk = rt > st.currentDayKey ? rt : addD(st.currentDayKey, 1);
      const exp = expireFoodStashForDay(nextDk);
      finalizeDay(st.currentDayKey, anim, exp);
      st.currentDayKey = nextDk; st.lastRealDateKey = rt;
      ensurePeriods(st.currentDayKey); resetDailyCounters(); save();
      return true;
    }
    return false;
  }

  function toast(m) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;top:16px;right:16px;background:rgba(20,18,28,.96);border:1px solid var(--gold);color:var(--gold2);font-weight:800;font-size:.82rem;padding:9px 14px;border-radius:14px;z-index:999;backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,.7);max-width:85vw;";
    t.textContent = m;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  let pendingAdFallback = null, vsimInt = null;
  window.onPiggyVideoRewarded = function () {
    if (pendingAdFallback) { clearTimeout(pendingAdFallback); pendingAdFallback = null; }
    clearInterval(vsimInt);
    document.getElementById("modalVideoSim")?.classList.remove("open");
    if (st.todayVideosWatched >= VIDEO_LIMIT) return;
    const cap = getJarCapInfo(), reward = rD2((0.20 + Math.random() * 0.30) * (1 + cap.boost));
    st.todayVideosWatched += 1; st.totalVideosEver = (st.totalVideosEver || 0) + 1;
    st.todayVideoEarnings = rD2(st.todayVideoEarnings + reward);
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + reward);
    if (st.todayVideosWatched === VIDEO_LIMIT && st.garage.bike.owned && !st.garage.bike.selling) {
      st.garage.bike.progress = (st.garage.bike.progress || 0) + 1;
      toast("🚲 +1 giorno Ads per la Bici!");
    }
    save(); renderAll();
    setHtml("adRewardText", `Accreditati <strong style="color:var(--green);font-size:1.2rem;">+${fZ(reward)}</strong>!<br/><small style="color:var(--dim);">Boost (${cap.name}): +${Math.round(cap.boost * 100)}%</small>`);
    document.getElementById("modalAdReward")?.classList.add("open");
  };

  function playSimVideo(onDone) {
    const mod = document.getElementById("modalVideoSim"), fill = document.getElementById("vsimFill"), cnt = document.getElementById("vsimCount");
    if (!mod || !fill || !cnt) { onDone(); return; }
    mod.classList.add("open");
    let s = 0; fill.style.width = "0%"; cnt.textContent = "3s";
    clearInterval(vsimInt);
    vsimInt = setInterval(() => {
      s++;
      fill.style.width = Math.min(100, (s / 24) * 100) + "%";
      cnt.textContent = Math.max(1, Math.ceil((24 - s) / 8)) + "s";
      if (s >= 24) { clearInterval(vsimInt); mod.classList.remove("open"); onDone(); }
    }, 100);
  }

  function getSeries(limitDays) {
    const l = st.dailyHistory.slice(), dispTg = getDispTarget("smoke"), df = rD4(getSavingBaseTarget("smoke") - st.modeToday.smoke);
    const it = {
      date: st.currentDayKey, smoked: st.modeToday.smoke, target: dispTg, savedCigs: df, tokenValue: rD4(df * unitP()),
      videoEarnings: rD2(st.todayVideoEarnings || 0), videosCount: st.todayVideosWatched,
      sober: st.modeToday.sober || 0, soberTarget: getSavingBaseTarget("sober"), food: st.modeToday.food || 0,
      porn: st.modeToday.porn || 0, pornTarget: getSavingBaseTarget("porn"), bet: st.modeToday.bet || 0,
      betTarget: getSavingBaseTarget("bet"), custom: st.modeToday.custom || 0, customTarget: getSavingBaseTarget("custom"),
      fitness: Number(st.modeToday.fitness || 0), zen: Number(st.modeToday.zen || 0), isToday: true
    };
    const i = l.findIndex(x => x.date === st.currentDayKey);
    if (i >= 0) l[i] = it; else l.push(it);
    return l.slice(-(limitDays || 7));
  }

  function collectBoost(tp) {
    if (!st.plant.boostInventory) st.plant.boostInventory = { water: 0, gum: 0, walk: 0, care: 0, mem: 0, radio: 0, tv: 0 };
    st.plant.boostInventory[tp] = (st.plant.boostInventory[tp] || 0) + 1;
    save(); renderAll();
    const def = BOOST_DEF[tp];
    toast(`✨ Raccolto nello scaffale: ${def?.label || tp} (${tp === "gum" ? "x1" : "+1h"})`);
  }
  function activateBoostFromInventory(tp) {
    const now = Date.now();
    if ((Number(st.gardenAccessUntil || 0) - now) <= 0) { toast("🔒 Dedica 10 minuti Zen per attivare un Boost!"); return; }
    if (!st.plant.boostInventory) st.plant.boostInventory = { water: 0, gum: 0, walk: 0, care: 0, mem: 0, radio: 0, tv: 0 };
    if (!st.plant.potionCapMs) st.plant.potionCapMs = {};
    const stock = Number(st.plant.boostInventory[tp] || 0), def = BOOST_DEF[tp];
    if (stock <= 0) { toast(`⚠️ Nessuna carica di ${def?.label || tp} disponibile!`); return; }
    if ((tp === "walk" || tp === "radio" || tp === "tv" || tp === "care") && (Number(st.plant.energyLevel) || 0) <= 0) {
      toast("⚡ Serve Energia nel Garden per questo dispositivo!"); return;
    }
    const rawEnd = Number(st.plant.potions?.[def.endKey] || 0), wasActive = rawEnd > now;
    const curEnd = Math.max(now, rawEnd), maxCapMs = (POTION_MAX_H[def.endKey] || 12) * 3600000;
    if ((curEnd - now) >= maxCapMs - 60000) { toast(`⏳ ${def.label} è già al massimo!`); return; }
    st.plant.boostInventory[tp] = Math.max(0, stock - 1);
    const newEnd = Math.min(now + maxCapMs, curEnd + 3600000);
    st.plant.potions[def.endKey] = newEnd;
    st.plant.potionCapMs[def.endKey] = wasActive ? Math.max(3600000, newEnd - now) : 3600000;
    if (tp === "gum" && st.plant.seedPurchased) {
      const addOnce = st.gardenEngineConfig?.integratoriActivationWater ?? 6.0;
      st.plant.waterLevel = Math.min(150, rD2((Number(st.plant.waterLevel) || 0) + addOnce));
      st.plant.lastWaterTs = now;
    }
    nudgeTempTowardEquilibrium(0.25);
    save(); renderAll();
    triggerGardenPlantWave("purple", Math.max(1, getActiveBoostCount()));
    toast(`🧪 ${def.label} attivo${tp === "gum" ? " (+6% acqua una tantum & -55% concime)" : ` (+1h → ${Math.max(1, Math.round((newEnd - now) / 3600000))}h)`}!`);
  }
  const fmtD = ms => ms <= 0 ? "Inattivo" : `${Math.floor(ms / 3600000)}h ${String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0")}m`;

  function openBoostInfoModal(tp) {
    const def = BOOST_DEF[tp]; if (!def) return;
    const rem = Math.max(0, Number(st.plant?.potions?.[def.endKey] || 0) - Date.now());
    setTxt("boostInfoTitle", `🧪 ${def.label}`);
    setTxt("boostInfoTimer", rem > 0 ? `⏳ Attivo: ${fmtD(rem)} rimanenti` : "Attualmente inattivo");
    setTxt("boostInfoDesc", def.info);
    document.getElementById("modalBoostInfo")?.classList.add("open");
  }
  onClick("closeBoostInfo", () => document.getElementById("modalBoostInfo")?.classList.remove("open"));
  onClick("closeBoostInfoBtn", () => document.getElementById("modalBoostInfo")?.classList.remove("open"));
  document.querySelectorAll(".pinfo-btn[data-binfo]").forEach(btn => { btn.onclick = e => { e.stopPropagation(); openBoostInfoModal(btn.dataset.binfo); }; });
  onClick("btnInfoBoostTv", e => { e.stopPropagation(); openBoostInfoModal("tv"); });

  function updatePlantDecay() {
    const now = Date.now();
    if (!st.plant.lastDecayTs) { st.plant.lastDecayTs = now; st.plant.lastEnergyTs = now; return; }
    if (!st.plant.seedPurchased) { st.plant.waterLevel = 0; st.plant.lastDecayTs = now; st.plant.lastEnergyTs = now; return; }
    const elapsedH = Math.max(0, (now - st.plant.lastDecayTs) / 3600000);
    if (elapsedH >= 0.00025) {
      runCentralGardenStep(elapsedH);
    }
  }

  function updateHourglassFlow() {
    const now = Date.now();
    if (!st.hgVisualDrop) st.hgVisualDrop = { fitness: 0, zen: 0, lastTickTs: now };
    const elapsedS = Math.max(0, (now - (st.hgVisualDrop.lastTickTs || now)) / 1000);
    st.hgVisualDrop.lastTickTs = now;
    ["fitness", "zen"].forEach(m => {
      const validated = Boolean(st.sessionValidatedToday?.[m]);
      const credited = Math.max(0, Number(st.sessionCreditedMinToday?.[m]) || 0);
      if (!validated || credited <= 0) {
        st.hgVisualDrop[m] = 0;
        return;
      }
      const curDrop = Math.max(0, Number(st.hgVisualDrop[m]) || 0);
      if (curDrop < credited && elapsedS > 0) {
        const speed = Math.max(1.2, credited / 10);
        st.hgVisualDrop[m] = rD2(Math.min(credited, curDrop + elapsedS * speed));
      } else if (curDrop > credited) {
        st.hgVisualDrop[m] = credited;
      }
    });
  }

  function flipHourglassLv5(m) {
    const info = getPiggyLevel(m);
    if (info.idx < 5 || info.vesselFill < info.cap) { toast("⏳ Riempi la clessidra Lv.5!"); return; }
    if (!st.hourglass[m]) st.hourglass[m] = { flips: 0, lastTickTs: Date.now(), bonus50: false, bonus200: false };
    const hg = st.hourglass[m];
    triggerHourglassFlip(m);
    if (!st.lv5Breaks) st.lv5Breaks = {};
    st.lv5Breaks[m] = (st.lv5Breaks[m] || 0) + 1;
    hg.flips = (hg.flips || 0) + 1;
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + 25);
    st.tokenHistory.unshift({ type: "earnings", date: st.currentDayKey, icon: "🔄", amount: 25, label: `Giro Clessidra Lv.5 (${m})`, amountText: "+25 Z̸" });
    toast("🔄 Clessidra girata! +25 Z̸!");
    if (hg.flips >= 50 && !hg.bonus50) {
      hg.bonus50 = true; st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + 35);
      st.tokenHistory.unshift({ type: "earnings", date: st.currentDayKey, icon: "⏳", amount: 35, label: `Bonus 50 Giri (${m})`, amountText: "+35 Z̸" });
    }
    if (hg.flips >= 200 && !hg.bonus200) {
      hg.bonus200 = true; st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + 150);
      st.tokenHistory.unshift({ type: "earnings", date: st.currentDayKey, icon: "💎", amount: 150, label: `Bonus 200 Giri (${m})`, amountText: "+150 Z̸" });
    }
    save(); renderAll();
  }
  function smashPiggy(m) {
    const info = getPiggyLevel(m);
    if (info.idx < 5 || info.vesselFill < info.cap) { toast("⏳ Riempi il Porcellino Lv.5!"); return; }
    piggySmashFlag = true;
    document.getElementById("piggySceneBox")?.classList.add("smash-shake");
    rHome();
    setTimeout(() => {
      piggySmashFlag = false;
      document.getElementById("piggySceneBox")?.classList.remove("smash-shake");
      if (!st.lv5Breaks) st.lv5Breaks = {};
      st.lv5Breaks[m] = (st.lv5Breaks[m] || 0) + 1;
      st.piggyBreaks[m] = (st.piggyBreaks[m] || 0) + 1;
      st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + 75);
      st.tokenHistory.unshift({ type: "earnings", date: st.currentDayKey, icon: "🔨", amount: 75, label: `Rottura Porcellino (${m})`, amountText: "+75 Z̸" });
      save(); renderAll();
      toast("💥 Porcellino rotto! +75 Z̸!");
    }, 650);
  }

  let liveRain = false;
  let liveMoon = window.PiggyScenes?.calcSynodicMoonPhase ? window.PiggyScenes.calcSynodicMoonPhase(new Date()) : { phase: 0.5, illum: 1 };
  function rollWindForWeather(isBadWeather) { st.sandbox.windAuto = Math.random() < (isBadWeather ? 0.72 : 0.16); }
  function isGardenIndoorDark() { return !st.plant.seedPurchased || (Number(st.plant.energyLevel) || 0) <= 0; }
  function isCurrentRainActive() {
    const m = st.sandbox.timeMode;
    if (m === "rain" || m === "rain-day" || m === "rain-night" || m === "thunder" || m === "thunder-day" || m === "thunder-night") return true;
    return st.currentDayKey === st.lastRealDateKey ? liveRain : Boolean(st.simWeather?.todayRain);
  }
  function isWindActive() {
    if (isGardenIndoorDark()) return false;
    const w = st.sandbox.windOverride;
    if (w === false) return false;
    if (w === "fan" || w === "medium" || w === "strong" || w === true) return true;
    return Number(st.simWeather?.windSpeedKmh || 0) >= 12 || Boolean(st.sandbox.windAuto);
  }
  function updateWeatherChips() {
    const isTodayR = st.currentDayKey === st.lastRealDateKey ? liveRain : Boolean(st.simWeather?.todayRain);
    const isTomR = st.currentDayKey === st.lastRealDateKey ? (st.simWeather?.tomorrowRain ?? liveRain) : Boolean(st.simWeather?.tomorrowRain);
    const tStr = (st.simWeather?.cataniaTemp !== null && st.simWeather?.cataniaTemp !== undefined) ? ` ${Math.round(st.simWeather.cataniaTemp)}°` : "";
    setTxt("weatherTodayChip", `${isTodayR ? "🌧️" : "🌤️"} CT${tStr}`);
    setTxt("weatherTomorrowChip", isTomR ? "🌧️ Domani" : "☀️ Domani");
  }
  function moonPhaseNameToValue(name, illumPct) {
    const s = String(name || "").toLowerCase(), il = Math.max(0, Math.min(1, Number(illumPct) / 100));
    if (s.includes("new")) return { phase: 0, illum: 0 };
    if (s.includes("full")) return { phase: 0.5, illum: 1 };
    if (s.includes("first")) return { phase: 0.25, illum: 0.5 };
    if (s.includes("last") || s.includes("third")) return { phase: 0.75, illum: 0.5 };
    const pHalf = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * il))) / (2 * Math.PI);
    return { phase: s.includes("waning") ? (1 - pHalf) : pHalf, illum: il };
  }
  function fetchWeather() {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=37.5079&longitude=15.0830&current=weather_code,temperature_2m,wind_speed_10m,relative_humidity_2m,cloud_cover&daily=weather_code&timezone=Europe%2FRome")
      .then(r => r.json()).then(w => {
        if (w?.current) {
          const c = w.current.weather_code;
          liveRain = (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || (c >= 95);
          st.simWeather.todayRain = liveRain;
          if (typeof w.current.temperature_2m === "number") st.simWeather.cataniaTemp = w.current.temperature_2m;
          if (typeof w.current.wind_speed_10m === "number") st.simWeather.windSpeedKmh = w.current.wind_speed_10m;
          if (typeof w.current.relative_humidity_2m === "number") st.simWeather.humidity = w.current.relative_humidity_2m;
          if (typeof w.current.cloud_cover === "number") st.simWeather.cloudCover = w.current.cloud_cover;
          if (w.daily?.weather_code?.length > 1) {
            const c2 = w.daily.weather_code[1];
            st.simWeather.tomorrowRain = (c2 >= 51 && c2 <= 67) || (c2 >= 80 && c2 <= 82) || (c2 >= 95);
          }
          rollWindForWeather(liveRain); updateWeatherChips();
          if (st.activeTab === "view-garden") rGarden();
          syncSandboxBtns();
        }
      }).catch(() => rollWindForWeather(false));
    fetch("https://wttr.in/Catania?format=j1").then(r => r.json()).then(d => {
      const ast = d?.weather?.[0]?.astronomy?.[0];
      if (ast?.moon_phase) {
        liveMoon = moonPhaseNameToValue(ast.moon_phase, ast.moon_illumination ?? 50);
        if (st.activeTab === "view-challenge" || st.activeTab === "view-daily" || st.activeTab === "view-lighthouse") {
          rChallenge(); rDaily(); rLighthouse();
        }
      }
    }).catch(() => {});
  }
  function getSimHour() {
    const nw = new Date();
    return ((nw.getHours() + nw.getMinutes() / 60 + nw.getSeconds() / 3600 + (Number(st.sandbox?.skyHourOffset) || 0)) % 24 + 24) % 24;
  }
  function setSimulatedHour(targetHour) {
    const nw = new Date();
    const realH = nw.getHours() + nw.getMinutes() / 60 + nw.getSeconds() / 3600;
    st.sandbox.skyHourOffset = ((targetHour - realH) % 24 + 24) % 24;
  }
  function rollSeasonalSnowWeather(dateKey = st.currentDayKey) {
    const mNum = Number(String(dateKey || "").slice(5, 7)) || (new Date().getMonth() + 1);
    let pSnow = 0, pSnowfall = 0;
    if (mNum === 1 || mNum === 2) { pSnow = 0.42; pSnowfall = 0.20; }
    else if (mNum === 12) { pSnow = 0.26; pSnowfall = 0.10; }
    else if (mNum === 11 || mNum === 3) { pSnow = 0.06; pSnowfall = 0.02; }
    else { return null; }
    const r = Math.random();
    if (r < pSnowfall) return "snowfall";
    if (r < pSnowfall + pSnow) return "snow";
    return null;
  }
  function setCyclicTimeSlot(slot, weatherMode = null) {
    if (st.sandbox) st.sandbox.piggyTime = null;
    setSimulatedHour(slot === "night" ? 22.0 : 13.0);
    if (weatherMode) {
      st.sandbox.timeMode = weatherMode;
    } else {
      const curM = st.sandbox.timeMode || "auto";
      if (curM.includes("snowfall")) st.sandbox.timeMode = "snowfall";
      else if (curM.includes("snow")) st.sandbox.timeMode = "snow";
      else if (curM.includes("thunder")) st.sandbox.timeMode = "thunder";
      else if (curM.includes("rain")) st.sandbox.timeMode = "rain";
      else st.sandbox.timeMode = "auto";
    }
  }
  function getAtmoMode() {
    const h = getSimHour(), m = st.sandbox.timeMode;
    if (st.activeTab === "view-garden" && isGardenIndoorDark()) return "night";
    if (m === "clear-day") return "morning";
    if (m === "clear-night") return "night";
    if (m === "rain" || m === "rain-day" || m === "rain-night") return (h < 6 || h >= 20) ? "rain-night" : "rain-day";
    if (m === "thunder" || m === "thunder-day" || m === "thunder-night") return (h < 6 || h >= 20) ? "thunder-night" : "thunder-day";
    if (m === "snow" || m === "snow-day" || m === "snow-night") return (h < 6 || h >= 20) ? "snow-night" : "snow-day";
    if (m === "snowfall" || m === "snowfall-day" || m === "snowfall-night") return (h < 6 || h >= 20) ? "snowfall-night" : "snowfall-day";
    if (st.activeTab === "view-garden") {
      if (st.simWeather?.todaySnowMode === "snowfall") return (h < 6 || h >= 20) ? "snowfall-night" : "snowfall-day";
      if (st.simWeather?.todaySnowMode === "snow") return (h < 6 || h >= 20) ? "snow-night" : "snow-day";
      if (isCurrentRainActive()) return (h < 6 || h >= 20) ? "rain-night" : "rain-day";
    }
    return (h >= 6 && h < 20) ? "morning" : "night";
  }
  function getSyncedRoomDayOrNight() {
    if (st.sandbox?.piggyTime === "morning" || st.sandbox?.piggyTime === "evening") {
      return st.sandbox.piggyTime;
    }
    const h = getSimHour();
    return (h >= 6 && h < 20) ? "morning" : "evening";
  }

  function isExplosionGray(mode, customObj = null) {
    const dk = st.currentDayKey;
    if (mode === "smoke") return (st.modeToday.smoke || 0) >= getDispTarget("smoke");
    if (mode === "sober") {
      const lim = Number(getWeekProgram("sober", dk).limit ?? 2);
      return getSoberWeekTotal(dk) >= lim && (lim > 0 || getSoberWeekTotal(dk) > 0);
    }
    if (mode === "porn") {
      const pornCh = customObj || getCustomBuiltin("porn");
      const lim = pornCh ? getCustomHabitTarget(pornCh, dk) : Number(getWeekProgram("porn", dk).limit ?? 3);
      return getPornWeekTotal(dk) >= lim && (lim > 0 || getPornWeekTotal(dk) > 0);
    }
    if (mode === "bet") {
      const lim = Number(getWeekProgram("bet", dk).limit ?? 2);
      return getBetWeekTotal(dk) >= lim && (lim > 0 || getBetWeekTotal(dk) > 0);
    }
    if (mode === "food") {
      if (customObj && customObj.builtin === "food") {
        const val = Number(customObj.today || 0), tg = getGoodFoodTarget(customObj, dk);
        return customObj.goal === "gain" ? (val < tg) : !isCustomHabitOkForDay(customObj, dk);
      }
      return !isHabitOkForDay("food", dk);
    }
    if (mode === "fitness" || mode === "zen") {
      const planMin = Number(getWeekProgram(mode, dk).minutes || 20);
      return (st.modeToday[mode] || 0) < planMin;
    }
    if (mode === "custom") {
      const ch = customObj || getActiveCustomHabit();
      if (ch.inputType === "check") return ch.checkState !== "yes";
      const val = Number(ch.today || 0), tg = getCustomHabitTarget(ch, dk);
      return (ch.goal === "gain" || ch.countUnit === "minutes") ? (val < tg) : (tg > 0 ? val >= tg : val > 0);
    }
    return false;
  }

  function triggerIconEffect(mode, customObj = null, wrapIdOverride = null) {
    const icoWrap = document.getElementById(wrapIdOverride || "counterIcoWrap");
    if (!icoWrap) return;
    const isGray = isExplosionGray(mode, customObj);
    const grayCols = ["#6b7280", "#9ca3af", "#4b5563", "#d1d5db"];

    if (mode === "fitness") {
      icoWrap.classList.remove("ico-vibrate"); void icoWrap.offsetWidth; icoWrap.classList.add("ico-vibrate");
      const burst = document.createElement("div"); burst.className = "ico-burst";
      for (let i = 0; i < 2; i++) {
        const ring = document.createElement("div");
        ring.className = "vib-ring";
        ring.style.borderColor = isGray ? "rgba(156, 163, 175, 0.75)" : "rgba(251, 113, 133, 0.95)";
        ring.style.animationDelay = `${i * 0.14}s`; burst.appendChild(ring);
      }
      const pCols = isGray ? grayCols : ["#fb7185", "#ff2d55", "#fda4af", "#f43f5e", "#fde047"];
      for (let i = 0; i < 12; i++) {
        const d = document.createElement("div"), a = (Math.PI * 2 / 12) * i, dist = 18 + Math.random() * 16;
        d.className = "ash-p"; d.style.background = pCols[i % pCols.length];
        d.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
        d.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist)}px`);
        d.style.setProperty("--rot", `${Math.round(Math.random() * 180)}deg`);
        burst.appendChild(d);
      }
      icoWrap.appendChild(burst);
      setTimeout(() => { burst.remove(); icoWrap.classList.remove("ico-vibrate"); }, 650);
      return;
    }
    if (mode === "porn") {
      if (isGray) {
        icoWrap.classList.remove("ico-pop"); void icoWrap.offsetWidth; icoWrap.classList.add("ico-pop");
        setTimeout(() => icoWrap.classList.remove("ico-pop"), 220);
        const burst = document.createElement("div"); burst.className = "ico-burst";
        const ring = document.createElement("div"); ring.className = "vib-ring";
        ring.style.borderColor = "rgba(156, 163, 175, 0.78)";
        burst.appendChild(ring);
        const gSplashCols = ["#9ca3af", "#6b7280", "#d1d5db", "#4b5563"];
        for (let i = 0; i < 14; i++) {
          const dr = document.createElement("div"), a = (Math.PI * 2 / 14) * i + (Math.random() - 0.5) * 0.25, dist = 20 + Math.random() * 22;
          dr.className = "splash-p"; dr.style.background = gSplashCols[i % gSplashCols.length];
          dr.style.boxShadow = "0 0 6px #6b7280";
          dr.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
          dr.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist)}px`);
          dr.style.setProperty("--ang", `${Math.round((a * 180) / Math.PI - 45)}deg`);
          burst.appendChild(dr);
        }
        icoWrap.appendChild(burst);
        setTimeout(() => burst.remove(), 750);
        return;
      }
      icoWrap.classList.remove("ico-heart-thump"); void icoWrap.offsetWidth; icoWrap.classList.add("ico-heart-thump");
      const burst = document.createElement("div"); burst.className = "ico-burst";
      for (let i = 0; i < 2; i++) {
        const hRing = document.createElement("div");
        hRing.className = "vib-heart-black"; hRing.style.animationDelay = `${i * 0.13}s`;
        hRing.innerHTML = `<svg viewBox="0 0 26 26" style="width:100%;height:100%;"><path d="M13 22 C13 22,3.5 15.5,3.5 9.2 C3.5 6,6 3.8,9 3.8 C10.8 3.8,12.2 4.8,13 6.2 C13.8 4.8,15.2 3.8,17 3.8 C20 3.8,22.5 6,22.5 9.2 C22.5 15.5,13 22,13 22 Z" fill="#09090b" stroke="#18181b" stroke-width="1.6"/></svg>`;
        burst.appendChild(hRing);
      }
      for (let i = 0; i < 10; i++) {
        const hp = document.createElement("div"), a = (Math.PI * 2 / 10) * i, dist = 18 + Math.random() * 18;
        hp.className = "black-heart-p";
        hp.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
        hp.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist)}px`);
        hp.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 60)}deg`);
        hp.innerHTML = `<svg viewBox="0 0 26 26" style="width:100%;height:100%;"><path d="M13 22 C13 22,3.5 15.5,3.5 9.2 C3.5 6,6 3.8,9 3.8 C10.8 3.8,12.2 4.8,13 6.2 C13.8 4.8,15.2 3.8,17 3.8 C20 3.8,22.5 6,22.5 9.2 C22.5 15.5,13 22,13 22 Z" fill="#050507" stroke="#312e81" stroke-width="1.5"/></svg>`;
        burst.appendChild(hp);
      }
      icoWrap.appendChild(burst);
      setTimeout(() => { burst.remove(); icoWrap.classList.remove("ico-heart-thump"); }, 700);
      return;
    }
    icoWrap.classList.remove("ico-pop"); void icoWrap.offsetWidth; icoWrap.classList.add("ico-pop");
    setTimeout(() => icoWrap.classList.remove("ico-pop"), 220);
        const burst = document.createElement("div"); burst.className = "ico-burst";
    if (mode === "smoke") {
      if (isGray) {
        for (let i = 0; i < 12; i++) {
          const sm = document.createElement("div");
          sm.className = "smoke-puff-p";
          sm.style.animationDelay = `${(i % 4) * 0.06}s`;
          sm.style.setProperty("--tx", `${Math.round((Math.random() - 0.5) * 48)}px`);
          sm.style.setProperty("--ty", `${Math.round(-16 - Math.random() * 36)}px`);
          burst.appendChild(sm);
        }
        icoWrap.appendChild(burst);
        setTimeout(() => burst.remove(), 980);
        return;
      }
      const spCols = ["#fde047", "#fb923c", "#facc15", "#ffffff", "#f97316"];
      for (let i = 0; i < 16; i++) {
        const sp = document.createElement("div"), a = (Math.PI * 2 / 16) * i + (Math.random() - 0.5) * 0.25, dist = 22 + Math.random() * 24;
        sp.className = "spark-p"; sp.style.background = spCols[i % spCols.length];
        sp.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
        sp.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist)}px`);
        sp.style.setProperty("--ang", `${Math.round((a * 180) / Math.PI)}deg`);
        burst.appendChild(sp);
      }
    } else if (mode === "sober") {
      const shCols = isGray ? grayCols : ["#e9d5ff", "#c084fc", "#7e22ce", "#ffffff", "#a855f7"];
      for (let i = 0; i < 14; i++) {
        const sh = document.createElement("div"), a = (Math.PI * 2 / 14) * i + (Math.random() - 0.5) * 0.3, dist = 20 + Math.random() * 22;
        sh.className = `shard-p s${i % 3}`; sh.style.background = shCols[i % shCols.length];
        if (isGray) sh.style.boxShadow = "0 0 5px #6b7280";
        sh.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
        sh.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist)}px`);
        sh.style.setProperty("--rot", `${Math.round(Math.random() * 320 - 160)}deg`);
        burst.appendChild(sh);
      }
    } else if (mode === "zen") {
      const ring = document.createElement("div"); ring.className = "vib-ring";
      ring.style.borderColor = isGray ? "rgba(156, 163, 175, 0.72)" : "rgba(56, 189, 248, 0.9)";
      burst.appendChild(ring);
      const wCols = isGray ? grayCols : ["#38bdf8", "#7dd3fc", "#e0f2fe", "#0ea5e9"];
      for (let i = 0; i < 14; i++) {
        const dr = document.createElement("div"), a = (Math.PI * 2 / 14) * i + (Math.random() - 0.5) * 0.25, dist = 20 + Math.random() * 22;
        dr.className = "splash-p"; dr.style.background = wCols[i % wCols.length];
        if (isGray) dr.style.boxShadow = "0 0 5px #6b7280";
        dr.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
        dr.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist)}px`);
        dr.style.setProperty("--ang", `${Math.round((a * 180) / Math.PI - 45)}deg`);
        burst.appendChild(dr);
      }
    } else {
      const col = isGray ? "#6b7280" : (customObj?.color || getModeColor(mode));
      for (let i = 0; i < 15; i++) {
        const p = document.createElement("div"), a = (Math.PI * 2 / 15) * i + (Math.random() - 0.5) * 0.35, dist = 20 + Math.random() * 24;
        p.className = "ash-p"; p.style.background = isGray ? grayCols[i % grayCols.length] : col;
        p.style.setProperty("--tx", `${Math.round(Math.cos(a) * dist)}px`);
        p.style.setProperty("--ty", `${Math.round(Math.sin(a) * dist * 0.65)}px`);
        p.style.setProperty("--rot", `${Math.round(Math.random() * 240 - 120)}deg`);
        burst.appendChild(p);
      }
    }
    icoWrap.appendChild(burst);
    setTimeout(() => burst.remove(), 750);
  }

  function openMonthCalendar() {
    const m = st.activeMode || "smoke", dk = st.currentDayKey, mk = monthKey(dk);
    const dt = new Date(mk + "-01T12:00:00"), total = daysInMonth(dk), offset = (dt.getDay() + 6) % 7;
    setTxt("monthCalTitle", `🗓️ ${MONTHS_IT[dt.getMonth()]} ${dt.getFullYear()}`);
    setTxt("monthCalModeBadge", m === "custom" ? `🌟 Good Habit (${getEnabledCustomHabits().length})` : MODE_META[m].title);
    const hm = new Map();
    (st.dailyHistory || []).filter(x => monthKey(x.date) === mk).forEach(x => hm.set(x.date, x));
    let html = "";
    for (let i = 0; i < offset; i++) html += `<div class="cal-cell empty"></div>`;
    for (let day = 1; day <= total; day++) {
      const dStr = `${mk}-${String(day).padStart(2, "0")}`, isT = dStr === dk, entry = hm.get(dStr), frozen = isT ? isFrozenDay(dk) : Boolean(entry?.frozen);
      let style = "", cls = "cal-cell" + (isT ? " today" : ""), badge = "";
      if ((MODE_META[m].isTime || m === "custom") && !isScheduledDay(m, dStr)) cls += " rest";
      else if (frozen) { style = "border-color:#38bdf8;background:rgba(56,189,248,.35);color:#fff;"; badge = `<span class="cal-check">🧊</span>`; }
      else if (isT || entry) {
        const ok = isT ? isHabitOkForDay(m, dk) : (entry?.barColors?.[m] !== "#ff2d55" && entry?.barColors?.[m] !== "#9f1239");
        const col = isT ? (ok ? "#22c55e" : "#ff2d55") : (entry?.barColors?.[m] || "#22c55e");
        style = `border-color:${col};background:${col}55;color:#fff;box-shadow:0 0 8px ${col}44;`;
        if (ok) badge = `<span class="cal-check">✅</span>`;
      }
      html += `<div class="${cls}" style="${style}">${day}${badge}</div>`;
    }
    setHtml("monthCalGrid", html);
    setHtml("monthCalLegend", `<span><i class="ldot" style="background:#22c55e;"></i>Ottimo</span><span><i class="ldot" style="background:#ff2d55;"></i>Oltre</span><span><i class="ldot" style="background:#38bdf8;"></i>Iceberg</span><span>✅ OK</span>`);
    document.getElementById("modalMonthCalendar")?.classList.add("open");
  }
  window.openMonthCalendar = openMonthCalendar;

  let selectedFoodEmojiOverride = null, quickFoodEmojiOverride = null, pornCinemaMode = false;
  const findFoodSuggestions = q => !String(q || "").trim() ? [] : FOOD_EMOJI_DICT.filter(it => it.k.some(kw => kw.includes(q.toLowerCase().trim()) || q.toLowerCase().trim().includes(kw))).slice(0, 6);
  function detectFoodIcon(rawName, gainMode, override = selectedFoodEmojiOverride) {
    if (override) return override;
    const s = String(rawName || "").toLowerCase().trim();
    if (!s) return gainMode ? "🥛" : "🍟";
    for (const it of FOOD_EMOJI_DICT) { if (it.k.some(kw => s.includes(kw))) return it.e; }
    return gainMode ? "🥗" : "🥐";
  }
  const getEffectiveStashKind = () => {
    if (stashModalTarget) return stashModalTarget;
    return st.activeMode || "smoke";
  };
  function renderFoodStashForm() {
    const form = document.getElementById("foodStashForm"); if (!form) return;
    const kind = getEffectiveStashKind();
    const isFood = kind === "food" || kind === "custom_food";
    form.style.display = isFood ? "flex" : "none";
    if (!isFood) return;
    const gain = kind === "custom_food", chips = gain ? FOOD_GAIN_CHIPS : FOOD_LOSE_CHIPS;
    const nameInp = document.getElementById("inpFoodStashName"), kcalInp = document.getElementById("inpFoodStashKcal");
    const curName = nameInp ? nameInp.value.trim() : "", curIcon = detectFoodIcon(curName, gain, selectedFoodEmojiOverride);
    setTxt("foodStashIconPreview", curIcon);
    const expNote = document.getElementById("foodStashExpiryNote");
    if (expNote) { expNote.style.display = gain ? "block" : "none"; if (gain) expNote.textContent = "⏳ Scadenza Portapranzo: 2 giorni"; }
    const suggBox = document.getElementById("foodStashSuggestions");
    if (suggBox) {
      suggBox.innerHTML = findFoodSuggestions(curName).map(m => `<button type="button" class="food-emo-btn ${curIcon === m.e ? "active" : ""}" data-emo="${m.e}" data-lbl="${m.l}"><span>${m.e}</span><small>${m.l}</small></button>`).join("");
      suggBox.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          selectedFoodEmojiOverride = btn.dataset.emo;
          if (nameInp && !nameInp.value.trim()) nameInp.value = btn.dataset.lbl;
          setTxt("foodStashIconPreview", selectedFoodEmojiOverride);
          renderFoodStashForm();
        };
      });
    }
    const chipsBox = document.getElementById("foodStashQuickChips");
    if (chipsBox) {
      chipsBox.innerHTML = chips.map(ch => `<button type="button" class="food-stash-chip ${curName.toLowerCase() === ch.n.toLowerCase() ? "active" : ""}" data-fname="${ch.n}" data-fkcal="${ch.k}" data-femo="${ch.i}">${ch.l}</button>`).join("");
      chipsBox.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          selectedFoodEmojiOverride = btn.dataset.femo;
          if (nameInp) nameInp.value = btn.dataset.fname;
          if (kcalInp) kcalInp.value = btn.dataset.fkcal;
          setTxt("foodStashIconPreview", btn.dataset.femo);
          renderFoodStashForm();
        };
      });
    }
    const items = kind === "custom_food" ? (st.goodFoodStashItems || []) : (st.foodStashItems || []);
    const listEl = document.getElementById("foodStashItemsPreview");
    if (listEl) listEl.innerHTML = items.length ? items.map(it => `<span class="food-stash-tag">${it.icon} ${it.name}${it.half ? " ½" : ""} (${it.kcal})</span>`).join("") : `<span style="color:var(--dim);">Max ${MAX_FOOD_STASH} alimenti</span>`;
  }
  document.getElementById("inpFoodStashName")?.addEventListener("input", () => { selectedFoodEmojiOverride = null; renderFoodStashForm(); });

  function renderQuickFoodModal() {
    const gain = Boolean(quickFoodTargetHabitId), chips = gain ? FOOD_GAIN_CHIPS : FOOD_LOSE_CHIPS;
    const nameInp = document.getElementById("inpQuickFoodName"), kcalInp = document.getElementById("inpQuickFoodKcal");
    const curName = nameInp ? nameInp.value.trim() : "", curIcon = detectFoodIcon(curName, gain, quickFoodEmojiOverride);
    const curKcal = Math.max(10, Math.min(3000, Math.round(Number(kcalInp?.value) || 200)));
    setTxt("quickFoodIconPreview", curIcon);
    setTxt("btnConfirmQuickFood", `➕ Aggiungi Calorie (+${curKcal} ${gain ? "Cal" : "kal"})`);
    const suggBox = document.getElementById("quickFoodSuggestions");
    if (suggBox) {
      suggBox.innerHTML = findFoodSuggestions(curName).map(m => `<button type="button" class="food-emo-btn ${curIcon === m.e ? "active" : ""}" data-emo="${m.e}" data-lbl="${m.l}"><span>${m.e}</span><small>${m.l}</small></button>`).join("");
      suggBox.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          quickFoodEmojiOverride = btn.dataset.emo;
          if (nameInp && !nameInp.value.trim()) nameInp.value = btn.dataset.lbl;
          setTxt("quickFoodIconPreview", quickFoodEmojiOverride);
          renderQuickFoodModal();
        };
      });
    }
    const chipsBox = document.getElementById("quickFoodChips");
    if (chipsBox) {
      chipsBox.innerHTML = chips.map(ch => `<button type="button" class="food-stash-chip ${curName.toLowerCase() === ch.n.toLowerCase() ? "active" : ""}" data-fname="${ch.n}" data-fkcal="${ch.k}" data-femo="${ch.i}">${ch.l}</button>`).join("");
      chipsBox.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          quickFoodEmojiOverride = btn.dataset.femo;
          if (nameInp) nameInp.value = btn.dataset.fname;
          if (kcalInp) kcalInp.value = btn.dataset.fkcal;
          renderQuickFoodModal();
        };
      });
    }
  }
  onClick("btnFoodQuickAdd", () => {
    if (st.activeMode !== "food") return;
    quickFoodTargetHabitId = null;
    quickFoodEmojiOverride = null;
    const ni = document.getElementById("inpQuickFoodName");
    if (ni) ni.value = "";
    document.getElementById("modalFoodQuickAdd")?.classList.add("open");
    renderQuickFoodModal();
  });
  onClick("closeFoodQuickAdd", () => document.getElementById("modalFoodQuickAdd")?.classList.remove("open"));
  document.getElementById("inpQuickFoodName")?.addEventListener("input", () => { quickFoodEmojiOverride = null; renderQuickFoodModal(); });
  document.getElementById("inpQuickFoodKcal")?.addEventListener("input", renderQuickFoodModal);

  function syncSoilForHabitToday(m) {
    const dk = st.currentDayKey;
    if (m === "smoke") syncTodaySoil("butts", Math.max(0, Math.ceil((st.modeToday.smoke || 0) - getDispTarget("smoke"))));
    else if (m === "sober") {
      const wLim = Number(getWeekProgram("sober", dk).limit ?? 2), wTot = getSoberWeekTotal(dk), prevW = Math.max(0, wTot - (st.modeToday.sober || 0));
      syncTodaySoil("caps", Math.max(0, Math.max(0, Math.ceil(wTot - wLim)) - Math.max(0, Math.ceil(prevW - wLim))));
    } else if (m === "porn") {
      const pornCh = getCustomBuiltin("porn");
      const wLim = pornCh ? getCustomHabitTarget(pornCh, dk) : Number(getWeekProgram("porn", dk).limit ?? 3);
      const wTot = getPornWeekTotal(dk), prevW = Math.max(0, wTot - Number(pornCh?.today || st.modeToday.porn || 0));
      syncTodaySoil("tissues", Math.max(0, Math.max(0, Math.ceil(wTot - wLim)) - Math.max(0, Math.ceil(prevW - wLim))));
    } else if (m === "bet") {
      const wLim = Number(getWeekProgram("bet", dk).limit ?? 2), wTot = getBetWeekTotal(dk), prevW = Math.max(0, wTot - (st.modeToday.bet || 0));
      syncTodaySoil("chips", Math.max(0, Math.max(0, Math.ceil(wTot - wLim)) - Math.max(0, Math.ceil(prevW - wLim))));
    } else if (m === "food") {
      const cur = Math.round(st.modeToday.food || 0), dispTg = getDispTarget("food");
      const w = cur > dispTg && dispTg > 0 ? Math.max(1, Math.ceil((cur - dispTg) / 250)) : 0;
      st.foodLoseWrappersToday = w; syncTodaySoil("wrappers", w);
    } else if (m === "good_food") {
      const gf = getCustomBuiltin("food"); if (!gf) return;
      const cur = Math.round(gf.today || 0), dispTg = getGoodFoodTarget(gf, dk);
      const b = cur >= dispTg && dispTg > 0 ? (1 + Math.floor((cur - dispTg) / 250)) : 0;
      st.foodGainBananasToday = b; syncTodaySoil("bananas", b);
    }
  }

  onClick("btnConfirmQuickFood", () => {
    const gain = Boolean(quickFoodTargetHabitId);
    const kcalVal = Math.max(10, Math.min(3000, Math.round(Number(document.getElementById("inpQuickFoodKcal")?.value) || 200)));
    const foodName = (document.getElementById("inpQuickFoodName")?.value || "").trim() || "Alimento";
    const ico = detectFoodIcon(foodName, gain, quickFoodEmojiOverride);
    const dk = getHomeViewDayKey();
    if (quickFoodTargetHabitId) {
      const ch = ensureCustomHabits().find(x => x.id === quickFoodTargetHabitId);
      if (ch) {
        const ds = getCustomDayState(ch, dk);
        const logArr = [...(ds.foodStepLog || []), kcalVal];
        setCustomDayState(ch, dk, { today: Math.round(ds.today || 0) + kcalVal, foodStepLog: logArr });
        if (dk === st.currentDayKey) { syncSoilForHabitToday("good_food"); logHour("custom"); }
        save();
        document.getElementById("modalFoodQuickAdd")?.classList.remove("open");
        renderAll();
        triggerIconEffect("food", ch, `customIcoWrap_${ch.id}`);
        toast(`${ico} ${foodName}: +${kcalVal} Cal!`);
      }
      quickFoodTargetHabitId = null;
      return;
    }
    if (!Array.isArray(st.foodStepLog)) st.foodStepLog = [];
    const curVal = Math.round(getModeValForDay("food", dk) || 0);
    if (dk === st.currentDayKey) {
      st.foodStepLog.push(kcalVal);
      st.modeToday.food = curVal + kcalVal;
      syncSoilForHabitToday("food");
      logHour("food");
    } else {
      const log = getDayLogObj(dk, true);
      if (!Array.isArray(log.foodStepLog)) log.foodStepLog = [];
      log.foodStepLog.push(kcalVal);
      setModeValForDay("food", dk, curVal + kcalVal);
    }
    save();
    document.getElementById("modalFoodQuickAdd")?.classList.remove("open");
    rHome(); rGarden();
    triggerIconEffect("food");
    toast(`${ico} ${foodName}: +${kcalVal} kal!`);
  });

  function ensureDiary(ch = getActiveDiaryCustomHabit()) {
    ch.diary = normalizeDiaryObj(ch.diary);
    if (!ch.diary.folders.some(f => f.id === ch.diary.activeFolderId)) ch.diary.activeFolderId = ch.diary.folders[0].id;
    return ch.diary;
  }
  function getActiveDiaryFolder(ch = getActiveDiaryCustomHabit()) {
    const d = ensureDiary(ch);
    return d.folders.find(f => f.id === d.activeFolderId) || d.folders[0];
  }
  function renderCustomDiaryModal() {
    const list = getEnabledCustomHabits().filter(c => !c.builtin);
    const showList = list.length ? list : getEnabledCustomHabits();
    const ch = getActiveDiaryCustomHabit(), d = ensureDiary(ch), activeF = getActiveDiaryFolder(ch), isOpen = Boolean(ch.diaryOpen);
    setTxt("stashModalTitle", `📚 Diari • ${ch.icon} ${ch.title}`);
    setTxt("stashModalSub", isOpen ? "Diari aperti: inclina il telefono per muovere la penna!" : "Diari chiusi: tocca la copertina o premi Apri Diari");
    setTxt("btnDiaryToggleOpen", isOpen ? "📕 Chiudi Diari" : "📖 Apri Diari");
    const hTabs = document.getElementById("diaryHabitTabsRow");
    if (hTabs) {
      hTabs.style.display = showList.length > 1 ? "flex" : "none";
      hTabs.innerHTML = showList.map(h => `<button type="button" class="diary-habit-pill ${h.id === ch.id ? "active" : ""}" data-dhid="${h.id}" style="border-color:${h.id === ch.id ? h.color : ""};">${h.icon} ${h.title}</button>`).join("");
      hTabs.querySelectorAll("[data-dhid]").forEach(b => {
        b.onclick = () => {
          st.activeDiaryHabitId = b.dataset.dhid;
          save(); renderCustomDiaryModal(); drawStashVisuals();
        };
      });
    }
    const fRow = document.getElementById("diaryFoldersRow");
    if (fRow) {
      fRow.innerHTML = d.folders.map(f => `<div class="diary-folder-pill ${f.id === activeF.id ? "active" : ""}" data-fid="${f.id}"><span>📁 ${f.name} (${(f.notes?.length || 0) + (f.photos?.length || 0)})</span>${d.folders.length > 1 ? `<button type="button" class="diary-folder-del" data-delfid="${f.id}">✕</button>` : ""}</div>`).join("");
      fRow.querySelectorAll(".diary-folder-pill").forEach(el => {
        el.onclick = e => {
          if (e.target.closest("[data-delfid]")) return;
          d.activeFolderId = el.dataset.fid; save(); renderCustomDiaryModal(); drawStashVisuals();
        };
      });
      fRow.querySelectorAll("[data-delfid]").forEach(btn => {
        btn.onclick = e => {
          e.stopPropagation();
          if (d.folders.length <= 1) return;
          d.folders = d.folders.filter(x => x.id !== btn.dataset.delfid);
          if (d.activeFolderId === btn.dataset.delfid) d.activeFolderId = d.folders[0].id;
          save(); renderCustomDiaryModal(); drawStashVisuals();
        };
      });
    }
    const eList = document.getElementById("diaryEntriesList");
    if (eList) {
      const all = [...(activeF.photos || []).map(p => ({ kind: "photo", ...p })), ...(activeF.notes || []).map(n => ({ kind: "note", ...n }))].sort((a, b) => (b.ts || 0) - (a.ts || 0));
      eList.innerHTML = !all.length
        ? `<div style="text-align:center;color:var(--dim);font-size:.74rem;padding:12px;">Cartella "${activeF.name}" vuota.</div>`
        : all.map(item => item.kind === "photo"
          ? `<div class="diary-entry-card"><img class="diary-entry-thumb" src="${item.img}" alt="Foto"/><div class="diary-entry-meta"><strong>📷 Foto</strong><div class="diary-entry-date">${dShort(item.date || st.currentDayKey)}</div></div><button type="button" class="bmini" data-delkind="photo" data-delid="${item.id}">✕</button></div>`
          : `<div class="diary-entry-card"><div class="diary-entry-meta"><strong>📝</strong> ${item.text}<div class="diary-entry-date">${dShort(item.date || st.currentDayKey)}</div></div><button type="button" class="bmini" data-delkind="note" data-delid="${item.id}">✕</button></div>`).join("");
      eList.querySelectorAll("[data-delid]").forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.delkind === "photo") activeF.photos = (activeF.photos || []).filter(x => x.id !== btn.dataset.delid);
          else activeF.notes = (activeF.notes || []).filter(x => x.id !== btn.dataset.delid);
          save(); renderCustomDiaryModal(); drawStashVisuals(); rHome();
        };
      });
    }
  }
  onClick("btnDiaryAddFolder", () => {
    const ch = getActiveDiaryCustomHabit(), inp = document.getElementById("inpDiaryNewFolder"), name = (inp?.value || "").trim();
    if (!name) return;
    const d = ensureDiary(ch), nf = { id: "f" + Date.now(), name: name.slice(0, 20), notes: [], photos: [] };
    d.folders.push(nf); d.activeFolderId = nf.id;
    if (inp) inp.value = "";
    ch.diaryOpen = true; save(); renderCustomDiaryModal(); drawStashVisuals(); rHome();
  });
  onClick("btnDiaryAddNote", () => {
    const ch = getActiveDiaryCustomHabit(), inp = document.getElementById("inpDiaryNote"), text = (inp?.value || "").trim();
    if (!text) return;
    const f = getActiveDiaryFolder(ch);
    if (!Array.isArray(f.notes)) f.notes = [];
    f.notes.unshift({ id: "n" + Date.now(), text, date: st.currentDayKey, ts: Date.now() });
    if (inp) inp.value = "";
    ch.diaryOpen = true; save(); renderCustomDiaryModal(); drawStashVisuals(); rHome();
  });
  onClick("btnDiaryAddPhoto", () => document.getElementById("inpDiaryPhoto")?.click());
  document.getElementById("inpDiaryPhoto")?.addEventListener("change", e => {
    const file = e.target.files?.[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const ch = getActiveDiaryCustomHabit();
        const c = document.createElement("canvas"), sc = Math.min(1, 360 / Math.max(img.width, img.height));
        c.width = Math.max(40, Math.round(img.width * sc));
        c.height = Math.max(40, Math.round(img.height * sc));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const f = getActiveDiaryFolder(ch);
        if (!Array.isArray(f.photos)) f.photos = [];
        f.photos.unshift({ id: "p" + Date.now(), img: c.toDataURL("image/jpeg", 0.68), date: st.currentDayKey, ts: Date.now() });
        ch.diaryOpen = true; save(); renderCustomDiaryModal(); drawStashVisuals(); rHome();
      };
      img.src = ev.target.result;
    };
    rd.readAsDataURL(file); e.target.value = "";
  });

  window.openCustomDiaryForHabit = chId => {
    st.activeDiaryHabitId = chId;
    diaryModalSource = "pages";
    stashModalTarget = "custom_diary";
    stashTilt = 0; pornCinemaMode = false;
    document.getElementById("modalStash")?.classList.add("open");
    updateStashModal();
    if (!stashSensorOn && typeof DeviceOrientationEvent !== "undefined") enableStashSensor();
  };

  let stashTilt = 0, stashFlipCooldown = 0, stashSensorOn = false;
  function getStashUnitValue(kind) {
    if (kind === "smoke") return unitP();
    if (kind === "sober") return soberDrinkValue();
    if (kind === "food") return foodUnitPrice();
    if (kind === "custom_food") return 1;
    if (kind === "custom_porn" || kind === "porn") return 1;
    if (kind === "bet") return betUnitPrice();
    return 1;
  }
  function getFoodStashTotalValue(kind = "food") {
    const isGood = kind === "custom_food";
    const items = isGood ? (st.goodFoodStashItems || []) : (st.foodStashItems || []);
    if (!items.length) return isGood ? 0 : rD4((st.stash?.food || 0) * foodUnitPrice());
    const totKcal = items.reduce((a, b) => a + Math.max(20, Number(b.kcal) || 200), 0);
    return isGood ? rD2(totKcal / CAL_PER_OXY) : rD4((totKcal / 100) * foodUnitPrice());
  }
  function drawStashVisuals() {
    const m = st.activeMode || "smoke";
    const lblEl = document.getElementById("stashMiniLbl");
    if (lblEl) lblEl.style.display = m === "custom" ? "block" : "none";
    if (MODE_META[m]?.isTime || !window.PiggyScenes) return;
    if (Array.isArray(st.foodStashItems)) st.stash.food = rD2(st.foodStashItems.reduce((a, it) => a + (it.half ? 0.5 : 1), 0));
    if (Array.isArray(st.goodFoodStashItems)) st.stash.goodFood = rD2(st.goodFoodStashItems.reduce((a, it) => a + (it.half ? 0.5 : 1), 0));
    const liveTilt = stashTilt || (st.stashTilt || 0);

    if (m === "custom") {
      const fCh = getCustomBuiltin("food"), pCh = getCustomBuiltin("porn");
      if (fCh && fCh.enabled !== false && window.PiggyScenes.drawStashLunchbox) {
        const fEl = document.getElementById(`customFoodLunchSvg_${fCh.id}`);
        if (fEl) window.PiggyScenes.drawStashLunchbox(`customFoodLunchSvg_${fCh.id}`, st.stash.goodFood || 0, Boolean(st.stashOpen.goodFood), liveTilt, st.goodFoodStashItems, true);
      }
      if (pCh && pCh.enabled !== false && window.PiggyScenes.drawStashDrive) {
        const pEl = document.getElementById(`customPornDriveSvg_${pCh.id}`);
        if (pEl) window.PiggyScenes.drawStashDrive(`customPornDriveSvg_${pCh.id}`, st.stash.porn || 0, false, 0, `${fmtMin(st.stash.porn || 0)} GB`);
      }
      if (window.PiggyScenes.drawStashDiary) {
        const ch = getActiveDiaryCustomHabit(), dData = ensureDiary(ch), isOpen = Boolean(ch.diaryOpen), accent = ch.color || getModeColor("custom");
        window.PiggyScenes.drawStashDiary("stashMiniSvg", dData, isOpen, liveTilt, accent);
      }
      if (window.PiggyScenes.drawStashDiaryPages) {
        getEnabledCustomHabits().filter(c => !c.builtin).forEach(hc => {
          const el = document.getElementById(`customDiaryPagesSvg_${hc.id}`);
          if (el) window.PiggyScenes.drawStashDiaryPages(`customDiaryPagesSvg_${hc.id}`, ensureDiary(hc), Boolean(hc.diaryOpen), liveTilt, hc.color, hc.icon);
        });
      }
    } else {
      const isOpen = Boolean(st.stashOpen?.[m]);
      const maxCap = m === "food" ? MAX_FOOD_STASH : 20, count = Math.max(0, Math.min(maxCap, Number(st.stash?.[m]) || 0));
      const drawFn = m === "smoke" ? window.PiggyScenes.drawStashPack : (m === "food" ? window.PiggyScenes.drawStashLunchbox : (m === "bet" ? window.PiggyScenes.drawStashSafe : window.PiggyScenes.drawStashBottle));
      if (drawFn) {
        drawFn("stashMiniSvg", count, isOpen, liveTilt, m === "food" ? st.foodStashItems : null, m === "food" ? false : null);
      }
    }

    if (document.getElementById("modalStash")?.classList.contains("open")) {
      const kind = getEffectiveStashKind();
      if (kind === "custom_diary" || (kind === "custom" && m === "custom")) {
        const ch = getActiveDiaryCustomHabit(), dData = ensureDiary(ch), isOpen = Boolean(ch.diaryOpen), accent = ch.color || getModeColor("custom");
        if (diaryModalSource === "pages" && window.PiggyScenes.drawStashDiaryPages) {
          window.PiggyScenes.drawStashDiaryPages("stashBigSvg", dData, isOpen, liveTilt, accent, ch.icon);
        } else if (window.PiggyScenes.drawStashDiary) {
          window.PiggyScenes.drawStashDiary("stashBigSvg", dData, isOpen, liveTilt, accent);
        }
      } else if (kind === "custom_food") {
        window.PiggyScenes.drawStashLunchbox?.("stashBigSvg", st.stash.goodFood || 0, Boolean(st.stashOpen.goodFood), liveTilt, st.goodFoodStashItems, true);
      } else if (kind === "custom_porn" || kind === "porn") {
        window.PiggyScenes.drawStashDrive?.("stashBigSvg", st.stash.porn || 0, false, 0, `${fmtMin(st.stash.porn || 0)} GB`);
      } else {
        const isOpen = Boolean(st.stashOpen?.[kind]);
        const maxCap = kind === "food" ? MAX_FOOD_STASH : 20, count = Math.max(0, Math.min(maxCap, Number(st.stash?.[kind]) || 0));
        const drawFn = kind === "smoke" ? window.PiggyScenes.drawStashPack : (kind === "food" ? window.PiggyScenes.drawStashLunchbox : (kind === "bet" ? window.PiggyScenes.drawStashSafe : window.PiggyScenes.drawStashBottle));
        drawFn?.("stashBigSvg", count, isOpen, liveTilt, kind === "food" ? st.foodStashItems : null, kind === "food" ? false : null);
      }
    }
  }

  function updateStashModal() {
    const kind = getEffectiveStashKind();
    const isGoodFood = kind === "custom_food", isPorn = kind === "custom_porn" || kind === "porn";
    const isDiary = kind === "custom_diary" || kind === "custom";
    const isFood = kind === "food" || isGoodFood;

    if (kind === "food" && Array.isArray(st.foodStashItems)) st.stash.food = rD2(st.foodStashItems.reduce((a, it) => a + (it.half ? 0.5 : 1), 0));
    if (isGoodFood && Array.isArray(st.goodFoodStashItems)) st.stash.goodFood = rD2(st.goodFoodStashItems.reduce((a, it) => a + (it.half ? 0.5 : 1), 0));

    const stashKey = isGoodFood ? "goodFood" : (isPorn ? "porn" : kind);
    const maxCap = isFood ? MAX_FOOD_STASH : 20;
    const count = Math.max(0, Math.min(maxCap, Number(st.stash?.[stashKey]) || 0));
    const isOpen = Boolean(st.stashOpen?.[stashKey]);
    const valTotal = isFood ? getFoodStashTotalValue(kind) : (isPorn ? rD2(count) : rD4(count * getStashUnitValue(kind)));

    const unlockedFilms = isPorn ? Math.floor(Math.max(0, Number(st.stash?.porn) || 0)) : 0;
    if (unlockedFilms <= 0) pornCinemaMode = false;
    else if (st.pornCinemaIdx >= unlockedFilms) st.pornCinemaIdx = unlockedFilms - 1;
    document.getElementById("stashModalBox")?.classList.toggle("cinema-mode", isPorn && pornCinemaMode && unlockedFilms >= 1);
    if (isPorn && pornCinemaMode && unlockedFilms >= 1) {
      const idx = Math.max(0, Math.min(unlockedFilms - 1, Number(st.pornCinemaIdx) || 0));
      st.pornCinemaIdx = idx;
      window.PiggyScenes?.drawPornCinemaHall?.("pornCinemaSvg", idx, unlockedFilms);
      setTxt("cinemaFilmLabel", `Film ${idx + 1} / ${unlockedFilms}`);
      return;
    }
    const classicUi = document.getElementById("classicStashUi"), diaryUi = document.getElementById("customDiaryUi");
    if (isDiary) {
      if (classicUi) classicUi.style.display = "none";
      if (diaryUi) diaryUi.style.display = "flex";
      renderCustomDiaryModal(); drawStashVisuals(); return;
    }
    if (classicUi) classicUi.style.display = "";
    if (diaryUi) diaryUi.style.display = "none";

    const titles = {
      smoke: "📦 Sigarette Conservate",
      sober: "🍾 Drink Conservati",
      food: "🧊 Borsa Frigo (Refrigerata)",
      custom_food: "🍱 Porta Pranzo (Good Habit Food)",
      custom_porn: "💾 Hard Disk WD (Oxy & Film)",
      porn: "💾 Hard Disk WD (Oxy & Film)",
      bet: "🔐 Cassaforte Fiches"
    };
    setTxt("stashModalTitle", titles[kind] || "📦 Conserva");
    setTxt("stashModalSub", isPorn ? "Conserva almeno 1 GB per sbloccare un Film" : "Tocca per aprire/chiudere • Tasto Vendi 1");
    setTxt("btnStashToggleOpen", isPorn ? (unlockedFilms >= 1 ? "🎬 Guarda Film" : "🎬 Guarda Film (1)") : (isOpen ? "🔒 Chiudi" : "🔓 Apri"));
    const itemsArr = isGoodFood ? (st.goodFoodStashItems || []) : (st.foodStashItems || []);
    setTxt("stashCountDisplay", isFood ? `${itemsArr.length} / ${MAX_FOOD_STASH} pasti` : `${fmtMin(count)} / ${maxCap} conservati`);
    const valStr = isGoodFood || isPorn ? `🫧 ${fOxy(valTotal)}` : fmtModeVal(valTotal, kind, true);
    setHtml("stashValueDisplay", `Valore: ${valStr}`);
    const filmPill = document.getElementById("pornFilmPreviewPill");
    if (filmPill) {
      filmPill.style.display = (isPorn && unlockedFilms >= 1) ? "inline-flex" : "none";
      if (isPorn && unlockedFilms >= 1) {
        if (window.PiggyScenes?.getCinemaFrameSvg) setHtml("pornFilmThumbWrap", window.PiggyScenes.getCinemaFrameSvg(st.pornCinemaIdx || 0));
        setTxt("pornFilmPreviewTxt", `🎞️ ${unlockedFilms} film sbloccati`);
      }
    }
    renderFoodStashForm(); drawStashVisuals();
  }

  function sellOneStash() {
    const kind = getEffectiveStashKind();
    if (kind === "custom_diary" || kind === "custom") return;
    const isGoodFood = kind === "custom_food", isPorn = kind === "custom_porn" || kind === "porn";
    const stashKey = isGoodFood ? "goodFood" : (isPorn ? "porn" : kind);
    const count = Math.max(0, Number(st.stash?.[stashKey]) || 0);
    if (count <= 0) return;

    const step = (count >= 1) ? 1 : 0.5;
    if (isGoodFood) {
      const it = st.goodFoodStashItems?.pop();
      const oxyVal = rD2(Math.max(0.1, (it?.kcal || 200) / CAL_PER_OXY));
      st.stash.goodFood = rD2((st.goodFoodStashItems || []).reduce((a, x) => a + (x.half ? 0.5 : 1), 0));
      const fCh = getCustomBuiltin("food");
      if (fCh) fCh.balance = rD2((fCh.balance || 0) + oxyVal);
      st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "🍱", label: "Vendita Portapranzo", amountText: `+${fOxy(oxyVal)}` });
      save(); updateStashModal(); renderAll(); toast(`🍱 Venduto -> +${fOxy(oxyVal)}!`);
      return;
    }
    if (isPorn) {
      st.stash.porn = rD2(Math.max(0, count - step));
      const pCh = getCustomBuiltin("porn");
      if (pCh) pCh.balance = rD2((pCh.balance || 0) + step);
      st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "💾", label: "Vendita Hard Disk", amountText: `+${fOxy(step)}` });
      save(); updateStashModal(); renderAll(); toast(`💾 Venduto -> +${fOxy(step)}!`);
      return;
    }
    let val = rD4(step * getStashUnitValue(kind));
    if (kind === "food" && st.foodStashItems?.length) {
      const it = st.foodStashItems.pop();
      val = rD4(((it.kcal || 200) / 100) * foodUnitPrice());
      st.stash.food = rD2(st.foodStashItems.reduce((a, x) => a + (x.half ? 0.5 : 1), 0));
    } else st.stash[kind] = rD2(Math.max(0, count - step));
    const bk = getBalKey(kind);
    st.balances[bk] = rD4((st.balances[bk] || 0) + val);
    st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "📦", label: "Vendita conserva", amountText: `+${fmtModeVal(val, kind, false)}` });
    save(); updateStashModal(); renderAll();
    toast(`💰 Venduto -> +${fmtModeVal(val, kind, false)}!`);
  }
  function onDeviceOrient(e) {
    const kind = getEffectiveStashKind(); if (kind === "porn" || kind === "custom_porn") return;
    if (typeof e.gamma === "number") { stashTilt = clamp(e.gamma * 1.1, -35, 35); st.stashTilt = stashTilt; drawStashVisuals(); }
    if (kind !== "custom" && kind !== "custom_diary" && typeof e.beta === "number" && Math.abs(e.beta) > 140 && Date.now() - stashFlipCooldown > 3500) {
      stashFlipCooldown = Date.now(); sellOneStash();
    }
  }
  async function enableStashSensor() {
    if (stashSensorOn) return;
    try {
      if (typeof DeviceOrientationEvent?.requestPermission === "function") {
        if (await DeviceOrientationEvent.requestPermission() !== "granted") return;
      }
      window.addEventListener("deviceorientation", onDeviceOrient);
      stashSensorOn = true;
      setTxt("btnStashEnableSensor", "📱 Sensore Movimento Attivo ✓");
      setTxt("btnDiaryEnableSensor", "📱 Sensore Penna Attivo ✓");
    } catch (e) {}
  }

  window.openFoodGoodStashModal = () => {
    stashModalTarget = "custom_food";
    stashTilt = 0; pornCinemaMode = false; selectedFoodEmojiOverride = null;
    document.getElementById("modalStash")?.classList.add("open");
    updateStashModal();
    if (!stashSensorOn && typeof DeviceOrientationEvent !== "undefined") enableStashSensor();
  };
  window.openPornGoodStashModal = () => {
    stashModalTarget = "custom_porn";
    stashTilt = 0; pornCinemaMode = false;
    document.getElementById("modalStash")?.classList.add("open");
    updateStashModal();
  };

  onClick("btnOpenStash", () => {
    const m = st.activeMode || "smoke"; if (MODE_META[m]?.isTime) return;
    if (m === "custom") {
      const list = getEnabledCustomHabits().filter(c => !c.builtin);
      if (list.length) st.activeDiaryHabitId = list[0].id;
      diaryModalSource = "master";
      stashModalTarget = "custom_diary";
    } else {
      stashModalTarget = m;
    }
    stashTilt = 0; pornCinemaMode = false; selectedFoodEmojiOverride = null;
    document.getElementById("modalStash")?.classList.add("open");
    updateStashModal();
    if (m !== "porn" && !stashSensorOn && typeof DeviceOrientationEvent !== "undefined") enableStashSensor();
  });
  onClick("closeStash", () => { pornCinemaMode = false; stashModalTarget = null; document.getElementById("modalStash")?.classList.remove("open"); });
  const enterPornCinema = () => { if (Math.floor(st.stash?.porn || 0) < 1) return; pornCinemaMode = true; updateStashModal(); };
  onClick("pornFilmPreviewPill", enterPornCinema);
  onClick("btnExitCinema", () => { pornCinemaMode = false; updateStashModal(); });
  onClick("btnCinemaPrev", () => { const u = Math.max(1, Math.floor(st.stash?.porn || 0)); st.pornCinemaIdx = ((st.pornCinemaIdx || 0) - 1 + u) % u; save(); updateStashModal(); });
  onClick("btnCinemaNext", () => { const u = Math.max(1, Math.floor(st.stash?.porn || 0)); st.pornCinemaIdx = ((st.pornCinemaIdx || 0) + 1) % u; save(); updateStashModal(); });
  const toggleStashLid = () => {
    const kind = getEffectiveStashKind();
    if (kind === "porn" || kind === "custom_porn") { enterPornCinema(); return; }
    if (kind === "custom_diary" || kind === "custom") {
      const ch = getActiveDiaryCustomHabit();
      ch.diaryOpen = !ch.diaryOpen;
    } else {
      const sKey = kind === "custom_food" ? "goodFood" : kind;
      st.stashOpen[sKey] = !st.stashOpen[sKey];
    }
    save(); updateStashModal(); drawStashVisuals();
  };
  onClick("stashBigSvg", toggleStashLid); onClick("btnStashToggleOpen", toggleStashLid); onClick("btnDiaryToggleOpen", toggleStashLid);
  onClick("btnStashEnableSensor", enableStashSensor); onClick("btnDiaryEnableSensor", enableStashSensor);
  onClick("btnStashSaveOne", () => {
    const kind = getEffectiveStashKind();
    if (kind === "custom_diary" || kind === "custom") return;
    if (kind === "food" || kind === "custom_food") {
      const isGood = kind === "custom_food";
      const arr = isGood ? st.goodFoodStashItems : st.foodStashItems;
      if (arr.length >= MAX_FOOD_STASH) { toast(`⚠️ Massimo ${MAX_FOOD_STASH} pasti!`); return; }
      const foodName = (document.getElementById("inpFoodStashName")?.value || "").trim() || "Snack";
      const kcalVal = clamp(Math.round(Number(document.getElementById("inpFoodStashKcal")?.value) || 200), 20, 2000);
      const icon = detectFoodIcon(foodName, isGood, selectedFoodEmojiOverride);
      arr.push({ name: foodName, icon, kcal: kcalVal, half: false, savedDay: st.currentDayKey, expiresDay: isGood ? addD(st.currentDayKey, 2) : null });
      if (isGood) {
        st.stash.goodFood = rD2(arr.length);
        st.stashSavedToday.goodFood = (st.stashSavedToday.goodFood || 0) + 1;
        const fCh = getCustomBuiltin("food");
        if (fCh) {
          fCh.today = Math.round(fCh.today || 0) + kcalVal;
          if (!Array.isArray(fCh.foodStepLog)) fCh.foodStepLog = [];
          fCh.foodStepLog.push(kcalVal);
        }
        syncSoilForHabitToday("good_food");
        st.stashOpen.goodFood = true;
      } else {
        st.stash.food = rD2(arr.length);
        st.stashSavedToday.food++;
        st.modeToday.food = Math.round(st.modeToday.food || 0) + kcalVal;
        st.foodStepLog.push(kcalVal);
        syncSoilForHabitToday("food");
        st.stashOpen.food = true;
      }
      save(); updateStashModal(); renderAll(); return;
    }
    if (kind === "custom_porn" || kind === "porn") {
      if ((st.stash.porn || 0) >= 20) return;
      st.stash.porn = rD2((st.stash.porn || 0) + 1);
      st.stashSavedToday.porn = rD2((st.stashSavedToday.porn || 0) + 1);
      const pCh = getCustomBuiltin("porn");
      if (pCh) {
        pCh.today = rD2((pCh.today || 0) + 1);
        pCh.validatedToday = true; pCh.weekValidated = true;
      }
      syncSoilForHabitToday("porn");
      st.stashOpen.porn = true; save(); updateStashModal(); renderAll(); return;
    }
    if ((st.stash[kind] || 0) >= 20) return;
    st.stash[kind] = rD2((st.stash[kind] || 0) + 1);
    st.stashSavedToday[kind] = rD2((st.stashSavedToday[kind] || 0) + 1);
    st.modeToday[kind] = rD4((st.modeToday[kind] || 0) + 1);
    if (kind === "sober") { st.soberValidatedToday = true; st.soberWeekValidated = true; }
    if (kind === "bet") { st.betValidatedToday = true; st.betWeekValidated = true; }
    syncSoilForHabitToday(kind);
    st.stashOpen[kind] = true; save(); updateStashModal(); renderAll();
  });
  onClick("btnStashConsumeOne", () => {
    const kind = getEffectiveStashKind();
    if (kind === "custom_diary" || kind === "custom") return;
    const isGood = kind === "custom_food", isPorn = kind === "custom_porn" || kind === "porn";
    const sKey = isGood ? "goodFood" : (isPorn ? "porn" : kind);
    const cur = Number(st.stash?.[sKey] || 0);
    if (cur <= 0) return;
    if (isGood) { st.goodFoodStashItems?.pop(); st.stash.goodFood = rD2((st.goodFoodStashItems || []).length); }
    else if (kind === "food") { st.foodStashItems?.pop(); st.stash.food = rD2((st.foodStashItems || []).length); }
    else st.stash[sKey] = rD2(Math.max(0, cur - 1));
    st.stashOpen[sKey] = true; save(); updateStashModal(); renderAll();
  });
  onClick("btnStashSellAll", sellOneStash);

  let zenAudioPlaying = false, zenAudioCtx = null, zenNodes = [], zenSongTimer = null, zenStepCounter = 0;
  const getTodayFreqInfo = (k = st.currentDayKey) => DAY_FREQ_MAP[weekdayOf(k)] || DAY_FREQ_MAP[1];
  function stopZenInlineAudio() {
    zenAudioPlaying = false; clearInterval(zenSongTimer); zenSongTimer = null;
    zenNodes.forEach(n => { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (e) {} });
    zenNodes = [];
    try { if (zenAudioCtx) { zenAudioCtx.close(); zenAudioCtx = null; } } catch (e) {}
  }
  function triggerHangNote(ctx, dest, freq, dur = 2.6, amp = 0.055) {
    try {
      const now = ctx.currentTime, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), ng = ctx.createGain(), g2 = ctx.createGain();
      o1.type = "sine"; o1.frequency.setValueAtTime(freq, now);
      o2.type = "triangle"; o2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.18, now);
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(amp, now + 0.045);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o1.connect(ng); o2.connect(g2); g2.connect(ng); ng.connect(dest);
      o1.start(now); o2.start(now); o1.stop(now + dur + 0.06); o2.stop(now + dur + 0.06);
    } catch (e) {}
  }
  function startZenInlineAudio() {
    stopZenInlineAudio();
    try {
      const C = window.AudioContext || window.webkitAudioContext; zenAudioCtx = new C();
      const rawSolf = getTodayFreqInfo().freq, root = rawSolf > 550 ? rawSolf / 2 : rawSolf;
      const warmFilter = zenAudioCtx.createBiquadFilter();
      warmFilter.type = "lowpass"; warmFilter.frequency.value = 540; warmFilter.Q.value = 0.6;
      const masterGain = zenAudioCtx.createGain();
      masterGain.gain.setValueAtTime(0.0001, zenAudioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.11, zenAudioCtx.currentTime + 1.8);
      warmFilter.connect(masterGain); masterGain.connect(zenAudioCtx.destination);
      zenNodes.push(warmFilter, masterGain);
      if ((st.zenAudioMode || "binaural") === "binaural") {
        const band = BINAURAL_BANDS[st.zenBinauralIdx ?? 1] || BINAURAL_BANDS[1];
        const merger = zenAudioCtx.createChannelMerger(2);
        merger.connect(warmFilter); zenNodes.push(merger);
        [{ mult: 0.5, gain: 0.34, type: "sine", bin: 0 }, { mult: 1.0, gain: 0.45, type: "sine", bin: band.hz }, { mult: 1.5, gain: 0.22, type: "triangle", bin: 0 }].forEach(ly => {
          const oL = zenAudioCtx.createOscillator(), oR = zenAudioCtx.createOscillator();
          const gL = zenAudioCtx.createGain(), gR = zenAudioCtx.createGain();
          oL.type = ly.type; oR.type = ly.type;
          oL.frequency.value = root * ly.mult; oR.frequency.value = root * ly.mult + ly.bin;
          gL.gain.value = ly.gain; gR.gain.value = ly.gain;
          oL.connect(gL); gL.connect(merger, 0, 0);
          oR.connect(gR); gR.connect(merger, 0, 1);
          oL.start(); oR.start(); zenNodes.push(oL, oR, gL, gR);
        });
      } else {
        const song = ZEN_SONGS[st.zenSongIdx ?? 0] || ZEN_SONGS[0];
        const hangBus = zenAudioCtx.createGain();
        hangBus.gain.value = 0.78; hangBus.connect(masterGain);
        zenNodes.push(hangBus); zenStepCounter = 0;
        const playStep = () => {
          if (!zenAudioPlaying || !zenAudioCtx) return;
          const idx = song.pat[zenStepCounter % song.pat.length];
          triggerHangNote(zenAudioCtx, hangBus, root * song.ratios[idx % song.ratios.length], 2.8, 0.065);
          zenStepCounter++;
        };
        playStep(); zenSongTimer = setInterval(playStep, song.ms);
      }
      zenAudioPlaying = true;
    } catch (e) { zenAudioPlaying = false; }
  }
  onClick("zenAudioPlayRow", () => {
    if (!zenAudioPlaying) { startZenInlineAudio(); toast(`📻 ${getTodayFreqInfo().freq} Hz avviati!`); }
    else { stopZenInlineAudio(); toast("⏸️ Audio Zen in pausa"); }
    rHome();
  });
  onClick("btnZenKnob", () => {
    if ((st.zenAudioMode || "binaural") === "binaural") st.zenBinauralIdx = ((st.zenBinauralIdx ?? 1) + 1) % BINAURAL_BANDS.length;
    else st.zenSongIdx = ((st.zenSongIdx ?? 0) + 1) % ZEN_SONGS.length;
    save(); if (zenAudioPlaying) startZenInlineAudio(); rHome();
  });
  onClick("btnZenLever", () => {
    st.zenAudioMode = (st.zenAudioMode || "binaural") === "binaural" ? "music" : "binaural";
    save(); if (zenAudioPlaying) startZenInlineAudio(); rHome();
  });
  onClick("testAddZenAudio", () => {
    st.zenAudioSecToday = Number(st.zenAudioSecToday || 0) + 300;
    const earned = Math.floor(st.zenAudioSecToday / 60), delta = earned - Number(st.zenAudioCreditedMinToday || 0);
    if (delta > 0) {
      st.modeToday.zen = rD2((Number(st.modeToday.zen) || 0) + delta);
      if (st.sessionWeek?.zen) st.sessionWeek.zen.earned = rD2((Number(st.sessionWeek.zen.earned) || 0) + delta);
      if (st.sessionValidatedToday?.zen) creditSessionMinutesNow("zen", delta, "Audio Zen");
      st.zenAudioCreditedMinToday = earned;
    }
    save(); rHome(); toast("🎧 +5m Audio Zen!");
  });

  function needsTodayAttention(m, dk = getHomeViewDayKey()) {
    if (isFrozenDay(dk)) return false;
    if (m === "fitness" || m === "zen") return isScheduledDay(m, dk) && !getTimeValidatedForDay(m, dk);
    if (m === "custom") return getEnabledCustomHabits().some(ch => isCustomHabitScheduledToday(ch, dk));
    if (!isBadHabitActive(m)) return false;
    return isHabitOkForDay(m, dk);
  }
  function updateModeAttnDots(dk = getHomeViewDayKey()) {
    document.querySelectorAll("#globalModeBar .mode-tab").forEach(btn => {
      const m = btn.dataset.mode;
      if (m === "custom") {
        const cluster = document.getElementById("customTabDots");
        if (cluster) {
          const schedHabits = !isFrozenDay(dk)
            ? getEnabledCustomHabits().filter(ch => isCustomHabitScheduledToday(ch, dk)).slice(0, 8)
            : [];
          cluster.innerHTML = schedHabits.map(ch => {
            const col = ch.color || "#a3e635";
            return `<span class="mode-attn-dot on" style="background:${col};box-shadow:0 0 6px ${col};"></span>`;
          }).join("");
        }
        return;
      }
      const dot = btn.querySelector(".mode-attn-dot");
      if (dot) {
        const mCol = getModeColor(m);
        dot.classList.toggle("on", needsTodayAttention(m, dk));
        dot.style.background = mCol;
        dot.style.boxShadow = `0 0 6px ${mCol}`;
      }
    });
  }
  function renderHomeWeekdayBar(viewDk = getHomeViewDayKey()) {
    const bar = document.getElementById("homeWeekdayBar"); if (!bar) return;
    if ((st.activeMode || "smoke") !== "custom") {
      bar.style.display = "none";
      return;
    }
    bar.style.display = "grid";
    const wkStart = weekKey(st.currentDayKey);
    const mCol = getModeColor("custom");
    bar.style.setProperty("--wd-col", mCol);
    bar.style.setProperty("--wd-bg", `${mCol}44`);
    bar.querySelectorAll(".weekday-tab").forEach(btn => {
      const off = Number(btn.dataset.wdoffset || 0);
      const tabDk = addD(wkStart, off);
      const isToday = tabDk === st.currentDayKey;
      const isSel = tabDk === viewDk;
      btn.classList.toggle("active", isSel);
      btn.classList.toggle("is-today", isToday);
      const sub = btn.querySelector(".wd-sub");
      if (sub) sub.textContent = isToday ? "Oggi" : dShort(tabDk).slice(0, 2);
      const dot = btn.querySelector(".mode-attn-dot");
      if (dot) {
        const schedCust = !isFrozenDay(tabDk) ? getEnabledCustomHabits().filter(ch => isCustomHabitScheduledToday(ch, tabDk)) : [];
        if (schedCust.length === 0) {
          dot.classList.remove("on");
          dot.innerHTML = "";
        } else {
          dot.classList.add("on");
          dot.style.background = "transparent";
          dot.style.boxShadow = "none";
          dot.style.width = "auto";
          dot.style.height = "auto";
          dot.style.display = "flex";
          dot.style.flexDirection = "column";
          dot.style.gap = "2px";
          dot.innerHTML = schedCust.map(ch => {
            const c = ch.color || mCol;
            return `<span style="display:block;width:5px;height:5px;border-radius:50%;background:${c};box-shadow:0 0 5px ${c};"></span>`;
          }).join("");
        }
      }
    });
  }

  function applyHabitModeVisibility() {
    const activeBad = getBadHabits();
    const customList = getEnabledCustomHabits(), activeCh = getActiveCustomHabit();
    const custCol = activeCh?.color || "#a3e635";
    const custIco = customList.length > 1 ? "🌟" : (activeCh?.icon || "🌟");
    const custTitle = customList.length > 1 ? "Good" : ((activeCh?.title || "Good").trim() || "Good");

    document.documentElement.style.setProperty("--custom-col", custCol);
    document.documentElement.style.setProperty("--custom-bg", `${custCol}33`);

    const custTabBtn = document.querySelector('#globalModeBar .mode-tab[data-mode="custom"]');
    if (custTabBtn) {
      custTabBtn.style.display = "";
      const cols = customList.map(c => c.color || "#a3e635");
      if (cols.length > 1) {
        const stops = cols.map((c, i) => {
          const p1 = Math.round((i / cols.length) * 100);
          const p2 = Math.round(((i + 1) / cols.length) * 100);
          return `${c} ${p1}% ${p2}%`;
        }).join(", ");
        custTabBtn.style.borderImage = `linear-gradient(90deg, ${stops}) 1`;
        custTabBtn.style.background = `linear-gradient(90deg, ${cols.map(c => `${c}22`).join(", ")})`;
      } else {
        custTabBtn.style.borderImage = "";
        custTabBtn.style.background = "";
      }
    }
    setTxt("customTabIcon", custIco);
    setTxt("customTabName", custTitle.slice(0, 8));

    if (STD_BAD_HABITS.includes(st.activeMode) && !activeBad.includes(st.activeMode)) {
      st.activeMode = activeBad[0] || "smoke";
    }

    const mb = document.getElementById("globalModeBar");
    if (mb) { mb.style.gridTemplateColumns = `repeat(1, 1fr)`; mb.classList.remove("dense"); }

    STD_BAD_HABITS.forEach(bh => {
      const isOn = activeBad.includes(bh);
      const tab = document.querySelector(`#globalModeBar .mode-tab[data-mode="${bh}"]`);
      if (tab) tab.style.display = isOn ? "" : "none";
      const walBtn = document.getElementById(`walletShow${bh[0].toUpperCase() + bh.slice(1)}`);
      if (walBtn) {
        walBtn.style.display = isOn ? "" : "none";
        if (bh === "food") walBtn.textContent = "🥐 Food";
      }
      if (!isOn && st.walletSavedFilters) st.walletSavedFilters[bh] = false;
    });
    const walCust = document.getElementById("walletShowCustom");
    if (walCust) {
      walCust.style.display = "";
      walCust.textContent = `${custIco} ${customList.length > 1 ? "Good Habit" : custTitle.slice(0, 8)}`;
    }
    if (!WALLET_SAVED_MODES.some(m => st.walletSavedFilters?.[m] && (m === "custom" || activeBad.includes(m)))) {
      if (st.walletSavedFilters) st.walletSavedFilters[activeBad[0] || "smoke"] = true;
    }

    const hasEuro = activeBad.some(isEuroMode), hasOxy = customList.length > 0;
    const eGrp = document.getElementById("vivaioEuroGroup"), oGrp = document.getElementById("vivaioOxygenGroup");
    if (eGrp) eGrp.style.display = hasEuro ? "flex" : "none";
    if (oGrp) oGrp.style.display = hasOxy ? "flex" : "none";
    if (st.gardenWaterCurrency === "oxygen" && !hasOxy) st.gardenWaterCurrency = "euro";
    if (st.gardenWaterCurrency === "euro" && !hasEuro && hasOxy) st.gardenWaterCurrency = "oxygen";
    updateModeAttnDots();

    document.querySelectorAll("#planHabitCards .habit-card-btn[data-habit]").forEach(btn => {
      const habit = btn.dataset.habit;
      const isAct = activeBad.includes(habit);
      btn.classList.toggle("active", isAct);
      const hCol = MODE_COLORS[habit]?.col || "#fbbf24";
      if (isAct) {
        btn.style.borderColor = hCol;
        btn.style.background = `${hCol}28`;
        btn.style.boxShadow = `0 0 12px ${hCol}55`;
        btn.style.color = "#fff";
        btn.style.textShadow = `0 0 8px ${hCol}`;
      } else {
        btn.style.borderColor = "";
        btn.style.background = "";
        btn.style.boxShadow = "";
        btn.style.color = "";
        btn.style.textShadow = "";
      }
    });
    const badWrap = document.getElementById("planCatBadWrap");
    if (badWrap) badWrap.style.flex = String(Math.max(1, activeBad.length));
    setTxt("planActiveHabitsPill", `${activeBad.length} / ${MAX_BAD_HABITS}`);
  }

  function updatePlanHabitVisibility() {
    applyHabitModeVisibility();
  }

  function updateRoomChips() {
    const activeBad = getBadHabits();
    const oxy = getOxygenBreakdown();
    const fCh = getCustomBuiltin("food"), pCh = getCustomBuiltin("porn"), userCustoms = getUserCustomHabits();
    const hasEuroAny = activeBad.some(isEuroMode), hasOxygenAny = getEnabledCustomHabits().length > 0;
    const euroSum = getTotalEuroSpendable();
    const euroArrow = st.euroSubOpen ? "▴" : "▾", oxyArrow = st.oxygenSubOpen ? "▴" : "▾";

    [["homeEuroGroup", "homeEuroBtn", "homeEuroSub"], ["vivaioEuroGroup", "vivaioEuroBtn", "vivaioEuroSub"]].forEach(([gId, bId, sId]) => {
      const grp = document.getElementById(gId), btn = document.getElementById(bId), sub = document.getElementById(sId);
      if (grp) grp.style.display = hasEuroAny ? "flex" : "none";
      if (btn) btn.textContent = `💶 ${fE(euroSum)} ${euroArrow}`;
      if (sub) sub.classList.toggle("open", Boolean(st.euroSubOpen) && hasEuroAny);
    });
    [["homeOxygenGroup", "homeOxygenBtn", "homeOxygenSub"], ["vivaioOxygenGroup", "vivaioOxygenBtn", "vivaioOxygenSub"]].forEach(([gId, bId, sId]) => {
      const grp = document.getElementById(gId), btn = document.getElementById(bId), sub = document.getElementById(sId);
      if (grp) grp.style.display = hasOxygenAny ? "flex" : "none";
      if (btn) btn.textContent = `🌀 ${fOxy(oxy.totalOxy)} ${oxyArrow}`;
      if (sub) sub.classList.toggle("open", Boolean(st.oxygenSubOpen) && hasOxygenAny);
    });
    const toggleEl = (id, show, html) => {
      const el = document.getElementById(id);
      if (el) { el.style.display = show ? "" : "none"; if (html !== undefined) el.innerHTML = html; }
    };
    const sSmk = getSpendableBalance("smoke"), sSob = getSpendableBalance("sober"), sFoo = getSpendableBalance("food"), sBet = getSpendableBalance("bet");
    toggleEl("roomSmokeChip", activeBad.includes("smoke"), fEG(sSmk));
    toggleEl("roomSoberChip", activeBad.includes("sober"), fEL(sSob));
    toggleEl("roomFoodEuroChip", activeBad.includes("food"), fECal(sFoo));
    toggleEl("roomBetChip", activeBad.includes("bet"), fEBet(sBet));
    toggleEl("roomFoodCalChip", Boolean(fCh && fCh.enabled !== false), `🍌 ${fOxy(oxy.foodOxy)}`);
    toggleEl("roomPornChip", Boolean(pCh && pCh.enabled !== false), `💓 ${fOxy(oxy.pornOxy)}`);
    toggleEl("roomCustomPtsChip", userCustoms.length > 0, `🌟 ${fOxy(oxy.otherOxy)}`);

    toggleEl("gardenCornerWater", activeBad.includes("smoke"), fEG(sSmk));
    toggleEl("gardenCornerSober", activeBad.includes("sober"), fEL(sSob));
    toggleEl("gardenCornerFoodEuro", activeBad.includes("food"), fECal(sFoo));
    toggleEl("gardenCornerBet", activeBad.includes("bet"), fEBet(sBet));
    toggleEl("gardenCornerFoodCal", Boolean(fCh && fCh.enabled !== false), `🍌 ${fOxy(oxy.foodOxy)}`);
    toggleEl("gardenCornerPorn", Boolean(pCh && pCh.enabled !== false), `💓 ${fOxy(oxy.pornOxy)}`);
    toggleEl("gardenCornerCustomPts", userCustoms.length > 0, `🌟 ${fOxy(oxy.otherOxy)}`);

    toggleEl("vivaioSmokeChip", activeBad.includes("smoke"), fEG(sSmk));
    toggleEl("vivaioSoberChip", activeBad.includes("sober"), fEL(sSob));
    toggleEl("vivaioFoodEuroChip", activeBad.includes("food"), fECal(sFoo));
    toggleEl("vivaioBetChip", activeBad.includes("bet"), fEBet(sBet));
    toggleEl("vivaioFoodCalChip", Boolean(fCh && fCh.enabled !== false), `🍌 ${fOxy(oxy.foodOxy)}`);
    toggleEl("vivaioPornChip", Boolean(pCh && pCh.enabled !== false), `💓 ${fOxy(oxy.pornOxy)}`);
    toggleEl("vivaioCustomPtsChip", userCustoms.length > 0, `🌟 ${fOxy(oxy.otherOxy)}`);

    setHtml("roomJarChip", fZ(st.vaultEarningsTotal || 0));
    const fitChip = document.getElementById("roomFitChip");
    if (fitChip) {
      fitChip.innerHTML = `${RED_BOLT_SVG} ${fmtMin(Math.max(0, Number(st.balances.fitness) || 0))} min`;
      fitChip.classList.toggle("empty", (st.plant.energyLevel || 0) <= 0);
    }
    setTxt("roomZenChip", `🧘 ${fmtMin(st.balances.zen || 0)} min`);
  }
  const toggleEuroGroup = e => { e.stopPropagation(); st.euroSubOpen = !st.euroSubOpen; save(); updateRoomChips(); };
  const toggleOxygenGroup = e => { e.stopPropagation(); st.oxygenSubOpen = !st.oxygenSubOpen; save(); updateRoomChips(); };
  onClick("homeEuroBtn", toggleEuroGroup);
  onClick("gardenEuroBtn", toggleEuroGroup);
  onClick("homeOxygenBtn", toggleOxygenGroup);
  onClick("gardenOxygenBtn", toggleOxygenGroup);
  onClick("vivaioEuroBtn", e => {
    e.stopPropagation();
    if (st.gardenWaterCurrency !== "euro") { st.gardenWaterCurrency = "euro"; st.euroSubOpen = true; }
    else st.euroSubOpen = !st.euroSubOpen;
    save(); rVivaio(); updateRoomChips();
  });
  onClick("vivaioOxygenBtn", e => {
    e.stopPropagation();
    if (st.gardenWaterCurrency !== "oxygen") { st.gardenWaterCurrency = "oxygen"; st.oxygenSubOpen = true; }
    else st.oxygenSubOpen = !st.oxygenSubOpen;
    save(); rVivaio(); updateRoomChips();
  });

  function renderAll() {
    applyHabitModeVisibility();
    updatePlantDecay();
    updateGardenYield();
    updateHourglassFlow();
    updateRoomChips();
    updateWeatherChips();
    syncSandboxBtns();
    rHome();
    rJar();
    rGarden();
    rVivaio();
    rMagazzino();
    rSimulator();
    rGardenBalSimulator();
    rWallet();
    rGarage();
    rChallenge();
    rPlan();
    rWeeks();
    rProf();
    rPay();
    rPotions();
    rAi();
    rDaily();
    rLighthouse();
    rBody();
    rGlobalHealth();
  }

  function renderZenRadioUi(dk) {
    const dayFreq = getTodayFreqInfo(dk), isMusic = (st.zenAudioMode || "binaural") === "music";
    const sec = Math.max(0, Math.round(Number(st.zenAudioSecToday) || 0)), zm = Math.floor(sec / 60), zs = sec % 60;
    setTxt("zenAudioState", zenAudioPlaying ? "⏸️ In pausa" : "▶ Avvia");
    setTxt("zenAudioDur", `${String(zm).padStart(2, "0")}:${String(zs).padStart(2, "0")}`);
    setTxt("zenAudioEarned", `+${Math.floor(sec / 60)} min`);
    document.querySelectorAll("#zenSolfTicks span").forEach(sp => sp.classList.toggle("active", Number(sp.dataset.day) === weekdayOf(dk)));
    const needle = document.getElementById("zenRadioRedNeedle");
    if (needle) needle.style.left = `${((dayFreq.idx + 0.5) / 7) * 100}%`;
    const subScale = document.getElementById("zenRadioSubScale"), leverBtn = document.getElementById("btnZenLever"), knobPtr = document.getElementById("zenKnobPointer");
    if (leverBtn) leverBtn.classList.toggle("music", isMusic);
    setTxt("zenLeverLabel", isMusic ? "🎵 Musica" : "🎧 Bin.");
    setTxt("zenBotBandLbl", isMusic ? "SONG" : "BIN");
    setTxt("zenBotUnitLbl", isMusic ? "1-7" : "Hz");
    if (subScale) {
      if (!isMusic) {
        subScale.classList.remove("music-7");
        const curB = Math.max(0, Math.min(4, Number(st.zenBinauralIdx ?? 1)));
        subScale.innerHTML = BINAURAL_BANDS.map((b, i) => `<span data-idx="${i}" class="${i === curB ? "active" : ""}">${b.name}</span>`).join("");
        subScale.querySelectorAll("span").forEach(sp => {
          sp.onclick = () => { st.zenBinauralIdx = Number(sp.dataset.idx); save(); if (zenAudioPlaying) startZenInlineAudio(); rHome(); };
        });
        if (knobPtr) knobPtr.style.transform = `rotate(${-100 + curB * 50}deg)`;
        const band = BINAURAL_BANDS[curB];
        setTxt("zenRadioReadout", `${dayFreq.freq} Hz • ${band.name} (${band.hz} Hz • ${band.desc} • Auricolari)`);
      } else {
        subScale.classList.add("music-7");
        const curS = Math.max(0, Math.min(6, Number(st.zenSongIdx ?? 0)));
        subScale.innerHTML = ZEN_SONGS.map((s, i) => `<span data-idx="${i}" class="${i === curS ? "active" : ""}">${i + 1}</span>`).join("");
        subScale.querySelectorAll("span").forEach(sp => {
          sp.onclick = () => { st.zenSongIdx = Number(sp.dataset.idx); save(); if (zenAudioPlaying) startZenInlineAudio(); rHome(); };
        });
        if (knobPtr) knobPtr.style.transform = `rotate(${-108 + curS * 36}deg)`;
        setTxt("zenRadioReadout", `${dayFreq.freq} Hz • Traccia ${curS + 1}/7: ${ZEN_SONGS[curS].name}`);
      }
    }
  }

  function renderCustomMultiCounters(dk, lvlNum) {
    const box = document.getElementById("customMultiCountersList"); if (!box) return;
    const list = getEnabledCustomHabits();
    const dayName = WEEKDAY_FULL[weekdayOf(dk)];
    const schedRaw = list.filter(ch => isCustomHabitScheduledToday(ch, dk));
    const schedList = sortGoodHabitsForHome(schedRaw);

    if (!list.length) {
      box.innerHTML = `<div class="custom-rest-empty">🌟 Nessun Good Habit attivo.<br/><span style="font-size:.68rem;">Attiva <strong>Food</strong>, <strong>Porn</strong> o creane uno in ⚙️ Piano &amp; Dati.</span></div>`;
      return;
    }
    if (!schedList.length) {
      box.innerHTML = `<div class="custom-rest-empty">🛌 Nessun Good Habit programmato per <strong>${dayName}</strong>.<br/><span style="font-size:.68rem;">Puoi programmare i giorni in ⚙️ Piano, Dati &amp; Test.</span></div>`;
      return;
    }
    const liveTilt = stashTilt || (st.stashTilt || 0);
    box.innerHTML = schedList.map(ch => {
      const ds = getCustomDayState(ch, dk);
      const curVal = Number(ds.today || 0);
      const isBuiltinFood = ch.builtin === "food";
      const isBuiltinPorn = ch.builtin === "porn";
      const isCheck = ch.inputType === "check";
      const isMinutes = !isCheck && !ch.builtin && ch.countUnit === "minutes";
      const dispTg = getCustomHabitTarget(ch, dk);

      if (isBuiltinFood) {
        const isGain = ch.goal === "gain";
        const baseMeals = getFoodMealsSum(ch);
        const oxyVal = computeGoodFoodOxy(ch, curVal);
        const extraFood = curVal > dispTg && dispTg > 0 ? Math.max(0, Math.floor((curVal - dispTg) / 250)) : 0;
        const cInfo = isGain
          ? getTimeCounterColor(curVal, dispTg, true)
          : (curVal <= 0 ? { col: "var(--dim)", glow: "none" } : (Math.abs(curVal - baseMeals) <= 150 ? { col: "#22c55e", glow: "0 0 12px rgba(34,197,94,0.55)" } : { col: "#f97316", glow: "0 0 12px rgba(249,115,22,0.55)" }));
        const ratio = dispTg > 0 ? (curVal / dispTg) : 0;
        const stepIdx = (ds.foodStepLog || []).length;
        const activeMeals = getActiveFoodMeals(ch);
        const nextMeal = activeMeals[stepIdx];
        const subHint = nextMeal ? `Prossimo: ${nextMeal.name}` : (isGain ? `Surplus: +${Math.max(0, Math.round(curVal - baseMeals))} Cal` : `Target stabile: ${baseMeals}±150 Cal`);
        return `<div class="custom-sub-card" id="customCard_${ch.id}" style="border-color:${ch.color}66;">
          <div class="custom-sub-head">
            <span class="custom-sub-head-l"><span>🍌 Food (${isGain ? "Aumentare" : "Stabile"})</span></span>
            <span style="font-size:.66rem;color:${ch.color};">Obiettivo: ${dispTg} Cal</span>
          </div>
          <div class="custom-sub-crow">
            <button type="button" class="bcir" data-cminus="${ch.id}">−</button>
            <div style="text-align:center;flex:1;">
              <div class="custom-sub-val" style="color:${cInfo.col};text-shadow:${cInfo.glow};">
                <span>${Math.round(curVal)}</span>
                <span class="counter-ico-wrap" id="customIcoWrap_${ch.id}">${getFoodGainCounterSvg(curVal, dispTg, extraFood)}</span>
              </div>
              <div class="custom-sub-meta">${subHint}</div>
            </div>
            <button type="button" class="bcir plus-mini" data-cfoodquick="${ch.id}" title="Cerca alimento">+</button>
            <button type="button" class="bcir plus" data-cplus="${ch.id}">+</button>
          </div>
          <div class="ptrack" style="margin-bottom:0;"><div class="pfill" style="width:${Math.min(100, ratio * 100)}%;background:${cInfo.col};box-shadow:${cInfo.glow};"></div></div>
          <div class="egrid has-stash">
            <div class="ebox">
              <div class="elbl">Mezzanotte</div>
              <div class="eval" style="color:${ch.color};">+${fOxy(oxyVal)}</div>
              <div class="esub">Base: ${baseMeals} Cal</div>
            </div>
            <button type="button" class="stash-mini-btn" data-openfoodstash="${ch.id}" aria-label="Porta Pranzo">
              <svg id="customFoodLunchSvg_${ch.id}" viewBox="0 0 140 160"></svg>
            </button>
            <div class="ebox">
              <div class="elbl">Accumulato</div>
              <div class="eval" style="color:${ch.color};">${fOxy(ch.balance || 0)}</div>
              <div class="esub">🏆 ${ch.weekCleanDays || 0}/7 gg</div>
            </div>
          </div>
        </div>`;
      }

      if (isBuiltinPorn) {
        const wLim = dispTg;
        const firstLim = getCustomHabitFirstLimit(ch);
        const wCount = getCustomHabitWeekTotal(ch, dk);
        const overLim = wCount > wLim, atLim = wCount === wLim && wLim > 0;
        const extraPorn = overLim ? Math.max(1, Math.ceil(wCount - wLim)) : 0;
        const pornIco = overLim ? `${TISSUE_SVG}<span style="font-size:1.05rem;font-weight:900;color:var(--red);">+${extraPorn}</span>` : (atLim ? BROKEN_HEART_SVG : HEART_BEAT_SVG);
        const cInfo = getCounterColor(wCount, wLim);
        const ratio = wLim > 0 ? (wCount / wLim) : (wCount > 0 ? 1.5 : 0);
        const weekNetOxy = rD2(firstLim - wCount);
        const valStr = Number.isInteger(curVal) ? String(curVal) : curVal.toFixed(1).replace(".", ",");
        return `<div class="custom-sub-card" id="customCard_${ch.id}" style="border-color:${ch.color}66;">
          <div class="custom-sub-head">
            <span class="custom-sub-head-l"><span>💓 Porn (Sett.)</span></span>
            <span style="font-size:.66rem;color:${ch.color};">Limite Sett: ${fmtMin(wCount)}/${fmtMin(wLim)}</span>
          </div>
          <div class="custom-sub-crow">
            <button type="button" class="bcir" data-cminus="${ch.id}">−</button>
            <div style="text-align:center;flex:1;">
              <div class="custom-sub-val" style="color:${cInfo.col};text-shadow:${cInfo.glow};">
                <span>${valStr}</span>
                <span class="counter-ico-wrap" id="customIcoWrap_${ch.id}">${pornIco}</span>
              </div>
              <div class="custom-sub-meta">Oggi: ${valStr} • ${!overLim ? "✓ Sotto limite" : "Oltre limite!"}</div>
            </div>
            <button type="button" class="bcir plus" data-cplus="${ch.id}">+</button>
          </div>
          <div class="ptrack" style="margin-bottom:0;"><div class="pfill" style="width:${Math.min(100, ratio * 100)}%;background:${cInfo.col};box-shadow:${cInfo.glow};"></div></div>
          <div class="egrid has-stash">
            <div class="ebox">
              <div class="elbl">Accredito Dom.</div>
              <div class="eval" style="color:${weekNetOxy >= 0 ? ch.color : "var(--red)"};">${weekNetOxy >= 0 ? "+" : ""}${fOxy(weekNetOxy)}</div>
              <div class="esub">${weekdayOf(dk) === 0 ? "Stasera 00:00" : "Domenica"}</div>
            </div>
            <button type="button" class="stash-mini-btn" data-openpornstash="${ch.id}" aria-label="Hard Disk">
              <svg id="customPornDriveSvg_${ch.id}" viewBox="0 0 140 160"></svg>
            </button>
            <div class="ebox">
              <div class="elbl">Accumulato</div>
              <div class="eval" style="color:${ch.color};">${fOxy(ch.balance || 0)}</div>
              <div class="esub">Max Sett: +${fOxy(firstLim)}</div>
            </div>
          </div>
        </div>`;
      }

      const isGain = ch.goal === "gain" || isMinutes;
      const valStr = isMinutes ? `${Math.round(curVal)}m` : (Number.isInteger(curVal) ? String(curVal) : curVal.toFixed(1).replace(".", ","));
      const cInfo = isCheck
        ? (ds.checkState === "yes" ? { col: "#22c55e", glow: "0 0 12px rgba(34,197,94,0.55)" } : (ds.checkState === "no" ? { col: "#ff2d55", glow: "0 0 12px rgba(255,45,85,0.55)" } : { col: "var(--dim)", glow: "none" }))
        : (isGain ? getTimeCounterColor(curVal, dispTg, true) : getCounterColor(curVal, dispTg));
      const ratio = isCheck ? (ds.checkState === "yes" ? 1 : 0) : (dispTg > 0 ? (curVal / dispTg) : (curVal > 0 ? 1.5 : 0));
      const pend = getCustomHabitTodayPending(ch, dk);
      const habitTot = rD2(Number(ch.balance) || 0);
      const dObj = ensureDiary(ch);
      const diaryEntriesCount = dObj.folders.reduce((a, f) => a + (f.notes?.length || 0) + (f.photos?.length || 0), 0);
      const freqLbl = ch.freq === "daily" ? dayName : (ch.freq === "weekly" ? "Sett." : "Mese");
      const remBadge = ch.reminderTime ? `<span class="reminder-badge">⏰ ${ch.reminderTime}</span>` : "";

      const controlsHtml = isCheck
        ? `<button type="button" class="check-btn no ${ds.checkState === "no" ? "active" : ""}" data-ccheckno="${ch.id}" title="Non completato">❌</button>
           <div style="text-align:center;flex:1;">
             <div class="custom-sub-val" style="color:${cInfo.col};text-shadow:${cInfo.glow};font-size:1.35rem;">
               <span class="counter-ico-wrap" id="customIcoWrap_${ch.id}">${ds.checkState === "yes" ? "✅" : (ds.checkState === "no" ? "❌" : ch.icon)}</span>
               <span>${ds.checkState === "yes" ? "Fatto!" : (ds.checkState === "no" ? "Saltato" : `Spunta ${WEEKDAY_SHORT[weekdayOf(dk)]}`)}</span>
             </div>
             <div class="custom-sub-meta">Mezzanotte: <strong style="color:${pend > 0 ? ch.color : "var(--dim)"};">🫧 +${fOxy(pend)}</strong></div>
           </div>
           <button type="button" class="check-btn yes ${ds.checkState === "yes" ? "active" : ""}" data-ccheckyes="${ch.id}" title="Completato">✅</button>`
        : `<button type="button" class="bcir" data-cminus="${ch.id}">−</button>
           <div style="text-align:center;flex:1;">
             <div class="custom-sub-val" style="color:${cInfo.col};text-shadow:${cInfo.glow};">
               <span>${valStr}</span>
               <span class="counter-ico-wrap" id="customIcoWrap_${ch.id}">${ch.icon}</span>
             </div>
             <div class="custom-sub-meta">${ch.freq === "daily" || isMinutes ? "Mezzanotte" : "Domenica"}: <strong style="color:${pend >= 0 ? ch.color : "var(--red)"};">🫧 ${pend >= 0 ? "+" : ""}${fOxy(pend)}</strong></div>
           </div>
           <button type="button" class="bcir plus" data-cplus="${ch.id}">+</button>`;

      const isArmedColor = isCheck && ds.checkState == null;
      const cardColStyle = isArmedColor
        ? `background:linear-gradient(155deg, ${ch.color}d8, ${ch.color}66);border-color:${ch.color};box-shadow:0 8px 24px ${ch.color}38;`
        : `border-color:${ch.color}55;`;
      return `<div class="custom-sub-card ${isArmedColor ? "color-armed" : ""}" id="customCard_${ch.id}" style="${cardColStyle}">
        <div class="custom-sub-head">
          <span class="custom-sub-head-l">
            <span>${ch.icon} ${ch.title}</span>
            ${remBadge}
          </span>
          <span style="font-size:.66rem;color:${ch.color};">${isCheck ? `Spunta ${WEEKDAY_SHORT[weekdayOf(dk)]}` : (isMinutes ? `Obiettivo: ${dispTg} min` : `${isGain ? "Obiettivo" : "Limite"} ${freqLbl}: ${dispTg}`)}</span>
        </div>
        <div class="custom-sub-crow">${controlsHtml}</div>
        <div class="ptrack" style="margin-bottom:0;"><div class="pfill" style="width:${Math.min(100, ratio * 100)}%;background:${cInfo.col};box-shadow:${cInfo.glow};"></div></div>
        <div class="custom-sub-stats">
          <div class="custom-sub-stat-box">
            <div class="custom-sub-stat-lbl">Talismani</div>
            <div class="custom-sub-stat-val" style="color:${ch.color};">🫧 ${fOxy(habitTot)}</div>
          </div>
          <div class="custom-sub-stat-box">
            <div class="custom-sub-stat-lbl">Giorni OK (Sett.)</div>
            <div class="custom-sub-stat-val" style="color:#fff;">🏆 ${ch.weekCleanDays || 0}/7</div>
          </div>
        </div>
        <div class="custom-sub-actions">
          <button type="button" class="stash-mini-btn custom-pages-mini-btn" data-cdiary="${ch.id}" title="Apri Pagine Diari • ${ch.title}">
            <svg id="customDiaryPagesSvg_${ch.id}" viewBox="0 0 140 160"></svg>
            <span class="custom-pages-badge">${diaryEntriesCount}</span>
          </button>
          <span style="font-size:.65rem;color:var(--cyan);">🫧 +1 Oxy</span>
          ${(!isCheck && !isMinutes && lvlNum >= 2) ? `<button type="button" class="bmini" data-chalf="${ch.id}" style="border-color:${ch.color};color:${ch.color};background:rgba(255,255,255,.05);">+0,5</button>` : ""}
        </div>
      </div>`;
    }).join("");

    if (window.PiggyScenes) {
      schedList.forEach(ch => {
        if (ch.builtin === "porn" && window.PiggyScenes.drawStashDrive) {
          window.PiggyScenes.drawStashDrive(`customPornDriveSvg_${ch.id}`, st.stash.porn || 0, false, 0, `${fmtMin(st.stash.porn || 0)} GB`);
        } else if (ch.builtin === "food" && window.PiggyScenes.drawStashLunchbox) {
          window.PiggyScenes.drawStashLunchbox(`customFoodLunchSvg_${ch.id}`, st.stash.goodFood || 0, Boolean(st.stashOpen.goodFood), liveTilt, st.goodFoodStashItems, true);
        } else if (!ch.builtin && window.PiggyScenes.drawStashDiaryPages) {
          window.PiggyScenes.drawStashDiaryPages(`customDiaryPagesSvg_${ch.id}`, ensureDiary(ch), Boolean(ch.diaryOpen), liveTilt, ch.color, ch.icon);
        }
      });
    }

    const triggerCustomColorBurst = (id, col) => {
      const card = document.getElementById(`customCard_${id}`);
      if (!card) return;
      const ring = document.createElement("div");
      ring.className = "custom-burst-ring";
      ring.style.background = `radial-gradient(circle, #ffffff 0%, ${col} 45%, transparent 72%)`;
      ring.style.boxShadow = `0 0 28px ${col}`;
      card.appendChild(ring);
      setTimeout(() => ring.remove(), 600);
    };

    const applyBalanceRoomProgress = (ch, isPositive) => {
      if (!ch) return;
      if (ch.kind === "skill") {
        ch.starBrightness = isPositive
          ? Math.min(1, rD2((ch.starBrightness ?? 0.35) + 0.15))
          : Math.max(0.15, rD2((ch.starBrightness ?? 0.35) - 0.15));
      } else {
        if (isPositive) {
          ch.stoneCount = Math.min(8, (Number(ch.stoneCount) || 0) + 1);
          ch.stoneCrumbled = false;
        } else {
          const curStones = Number(ch.stoneCount) || 0;
          ch.stoneCount = Math.random() < 0.45 ? 0 : Math.max(0, curStones - Math.max(1, Math.ceil(curStones / 2)));
          ch.stoneCrumbled = true;
        }
      }
    };

    box.querySelectorAll("[data-ccheckyes]").forEach(btn => {
      btn.onclick = () => {
        const ch = ensureCustomHabits().find(x => x.id === btn.dataset.ccheckyes); if (!ch) return;
        const curDs = getCustomDayState(ch, dk);
        const nextSt = curDs.checkState === "yes" ? null : "yes";
        const patch = { checkState: nextSt, today: nextSt === "yes" ? 1 : 0 };
        if (ch.freq !== "daily") { patch.validatedToday = nextSt === "yes"; if (dk === st.currentDayKey) ch.weekValidated = nextSt === "yes"; }
        setCustomDayState(ch, dk, patch);
        if (nextSt === "yes") applyBalanceRoomProgress(ch, true);
        if (dk === st.currentDayKey) logHour("custom");
        save(); renderAll();
        if (nextSt) triggerCustomColorBurst(ch.id, ch.color);
        triggerIconEffect("custom", ch, `customIcoWrap_${ch.id}`);
      };
    });
    box.querySelectorAll("[data-ccheckno]").forEach(btn => {
      btn.onclick = () => {
        const ch = ensureCustomHabits().find(x => x.id === btn.dataset.ccheckno); if (!ch) return;
        const curDs = getCustomDayState(ch, dk);
        const nextSt = curDs.checkState === "no" ? null : "no";
        const patch = { checkState: nextSt, today: 0 };
        if (ch.freq !== "daily") { patch.validatedToday = true; if (dk === st.currentDayKey) ch.weekValidated = true; }
        setCustomDayState(ch, dk, patch);
        if (nextSt === "no") applyBalanceRoomProgress(ch, false);
        if (dk === st.currentDayKey) logHour("custom");
        save(); renderAll();
        if (nextSt) triggerCustomColorBurst(ch.id, ch.color);
        triggerIconEffect("custom", ch, `customIcoWrap_${ch.id}`);
      };
    });
    box.querySelectorAll("[data-cplus]").forEach(btn => {
      btn.onclick = () => {
        const ch = ensureCustomHabits().find(x => x.id === btn.dataset.cplus); if (!ch) return;
        const curDs = getCustomDayState(ch, dk);
        if (ch.builtin === "food") {
          const act = getActiveFoodMeals(ch), cur = Math.round(curDs.today || 0), logArr = [...(curDs.foodStepLog || [])];
          const d = logArr.length < act.length ? Math.max(25, Math.round(act[logArr.length].kcal)) : 200;
          logArr.push(d);
          setCustomDayState(ch, dk, { today: cur + d, foodStepLog: logArr });
          if (dk === st.currentDayKey) { syncSoilForHabitToday("good_food"); logHour("custom"); }
          save(); renderAll(); triggerIconEffect("food", ch, `customIcoWrap_${ch.id}`);
          return;
        }
        if (ch.countUnit === "minutes") {
          const sess = Math.max(5, Number(ch.minsPerSess || 20)), cur = Number(curDs.today || 0);
          const step = cur >= sess ? 5 : (sess - cur);
          setCustomDayState(ch, dk, { today: cur + step, validatedToday: true });
          applyBalanceRoomProgress(ch, true);
          if (dk === st.currentDayKey) logHour("custom");
          save(); renderAll(); triggerIconEffect("custom", ch, `customIcoWrap_${ch.id}`);
          return;
        }
        const patch = { today: rD4((Number(curDs.today) || 0) + 1) };
        if (ch.builtin === "porn" || ch.freq !== "daily") { patch.validatedToday = true; if (dk === st.currentDayKey) ch.weekValidated = true; }
        setCustomDayState(ch, dk, patch);
        const tg = getCustomHabitTarget(ch, dk);
        if (ch.goal === "gain") applyBalanceRoomProgress(ch, true);
        else if (tg > 0 && patch.today > tg) applyBalanceRoomProgress(ch, false);
        else applyBalanceRoomProgress(ch, true);
        if (dk === st.currentDayKey) { if (ch.builtin === "porn") syncSoilForHabitToday("porn"); logHour("custom"); }
        save(); renderAll();
        triggerIconEffect(ch.builtin === "porn" ? "porn" : "custom", ch, `customIcoWrap_${ch.id}`);
      };
    });
    box.querySelectorAll("[data-cminus]").forEach(btn => {
      btn.onclick = () => {
        const ch = ensureCustomHabits().find(x => x.id === btn.dataset.cminus); if (!ch) return;
        const curDs = getCustomDayState(ch, dk);
        if ((curDs.today || 0) <= 0) return;
        if (ch.builtin === "food") {
          const cur = Math.round(curDs.today || 0), logArr = [...(curDs.foodStepLog || [])];
          const last = logArr.length > 0 ? logArr.pop() : Math.min(cur, 200);
          setCustomDayState(ch, dk, { today: Math.max(0, cur - last), foodStepLog: logArr });
          if (dk === st.currentDayKey) syncSoilForHabitToday("good_food");
          save(); renderAll(); triggerIconEffect("food", ch, `customIcoWrap_${ch.id}`);
          return;
        }
        if (ch.countUnit === "minutes") {
          const cur = Number(curDs.today || 0), sess = Math.max(5, Number(ch.minsPerSess || 20));
          const nextV = cur > sess ? Math.max(sess, cur - 5) : 0;
          setCustomDayState(ch, dk, { today: nextV });
          save(); renderAll(); triggerIconEffect("custom", ch, `customIcoWrap_${ch.id}`);
          return;
        }
        setCustomDayState(ch, dk, { today: Math.max(0, rD4((Number(curDs.today) || 0) - 1)) });
        if (dk === st.currentDayKey && ch.builtin === "porn") syncSoilForHabitToday("porn");
        save(); renderAll();
        triggerIconEffect(ch.builtin === "porn" ? "porn" : "custom", ch, `customIcoWrap_${ch.id}`);
      };
    });
    box.querySelectorAll("[data-chalf]").forEach(btn => {
      btn.onclick = () => {
        const ch = ensureCustomHabits().find(x => x.id === btn.dataset.chalf); if (!ch) return;
        const curDs = getCustomDayState(ch, dk);
        setCustomDayState(ch, dk, { today: rD4((Number(curDs.today) || 0) + 0.5) });
        if (dk === st.currentDayKey) logHour("custom");
        save(); renderAll();
        triggerIconEffect(ch.builtin === "porn" ? "porn" : "custom", ch, `customIcoWrap_${ch.id}`);
      };
    });
    box.querySelectorAll("[data-cfoodquick]").forEach(btn => {
      btn.onclick = () => {
        quickFoodTargetHabitId = btn.dataset.cfoodquick;
        quickFoodEmojiOverride = null;
        const ni = document.getElementById("inpQuickFoodName");
        if (ni) ni.value = "";
        document.getElementById("modalFoodQuickAdd")?.classList.add("open");
        renderQuickFoodModal();
      };
    });
    box.querySelectorAll("[data-openfoodstash]").forEach(btn => {
      btn.onclick = () => window.openFoodGoodStashModal();
    });
    box.querySelectorAll("[data-openpornstash]").forEach(btn => {
      btn.onclick = () => window.openPornGoodStashModal();
    });
    box.querySelectorAll("[data-cdiary]").forEach(btn => {
      btn.onclick = () => window.openCustomDiaryForHabit(btn.dataset.cdiary);
    });
  }

  function rHome() {
    const m = st.activeMode || "smoke", meta = MODE_META[m], mCol = getModeColor(m);
    const dk = getHomeViewDayKey(), isViewingToday = dk === st.currentDayKey, wdName = WEEKDAY_FULL[weekdayOf(dk)];
    const customList = getEnabledCustomHabits(), activeCh = getActiveCustomHabit();
    const custIco = customList.length > 1 ? "🌟" : (activeCh?.icon || "🌟");
    const custName = customList.length > 1 ? "Good Habit" : ((activeCh?.title || "Good Habit").trim() || "Good Habit");
    const dispTitle = m === "food" ? "🥐 Food" : (m === "custom" ? `${custIco} ${custName}` : meta.title);
    const dispBrand = m === "custom" ? `${custIco} PIGGY ${custName.toUpperCase()}` : meta.brand;
    document.querySelectorAll("#globalModeBar .mode-tab").forEach(b => b.classList.toggle("active", b.dataset.mode === m));
    document.getElementById("piggySceneBox")?.classList.toggle("balance-room-active", m === "custom");
    renderHomeWeekdayBar(dk);
    updateModeAttnDots(dk);
    const cDot = document.getElementById("counterAttnDot");
    if (cDot) cDot.classList.toggle("on", needsTodayAttention(m, dk));

    setTxt("topBrandTitle", dispBrand);
    setTxt("homeMainTitle", dispTitle);
    if (window.PiggyScenes?.getMascotSvg) {
      const mSvg = window.PiggyScenes.getMascotSvg();
      setHtml("aiBmFace", mSvg);
      setHtml("aiPanelAvatar", mSvg);
    }
    updateRoomChips();
    const quickFoodBtn = document.getElementById("btnFoodQuickAdd");
    if (quickFoodBtn) quickFoodBtn.style.display = m === "food" ? "flex" : "none";
    const totalBal = Math.max(0, getModeBalance(m)), curVal = getModeValForDay(m, dk);
    const pTime = getSyncedRoomDayOrNight();
    ensurePeriods(st.currentDayKey);
    if (window.PiggyScenes?.drawHeroTopShape) window.PiggyScenes.drawHeroTopShape("piggyHeroShapeSvg", usesHourglass(m), mCol);

    const wu = getWarmupInfo(dk), appWeekNo = weekProgramIndex(dk) + 1;
    const weekCompleted = meta.isTime ? Number(st.sessionWeek?.[m]?.count || 0) : Number(st.weekCounts?.[m] || 0);
    const currentWeekProgram = meta.isTime ? getWeekProgram(m, dk) : null;
    const weekTarget = meta.isTime ? Math.max(1, currentWeekProgram.sessions) : (wu.inWarmup ? wu.remainingDays : 7);
    const monthMetric = meta.isTime ? monthlySessionGoal(m, dk) : monthlyDailyTarget(m, dk);
    const monthMetricText = Number.isInteger(monthMetric) ? String(monthMetric) : fmtMin(monthMetric);
    setTxt("piggyWeekPill", `${wu.inWarmup ? "🔥 Riscaldamento" : `Settimana ${appWeekNo}`} · ${weekCompleted} su ${weekTarget} ${meta.isTime ? "sessioni" : "giorni"}`);
    setTxt("btnOpenMonthCalendar", `Mese: ${monthMetricText}`);
    setTxt("piggyWeekBonusPill", meta.isTime ? `🏆 ${weekCompleted}/${weekTarget} sessioni` : `🏆 ${st.weekCleanDays[m] || 0}/7 gg`);
    setTxt("todayDateLabel", `${wdName} ${dShort(dk)}${isViewingToday ? " • Oggi" : ""}`);
    const calDt = new Date((st.currentDayKey || dk) + "T12:00:00");
    const calInfo = { dayNum: String(calDt.getDate()), monthAbbr: MONTHS_ABBR[calDt.getMonth()], weekday: WEEKDAY_FULL[calDt.getDay()], isSunday: calDt.getDay() === 0 };

    const heroNumEl = document.getElementById("piggyHeroNum");
    if (heroNumEl) {
      heroNumEl.style.display = m === "custom" ? "none" : "";
      heroNumEl.innerHTML = m === "custom" ? "" : (isEuroMode(m) ? fE(totalBal) : fmtModeVal(totalBal, m, true));
      heroNumEl.style.color = mCol;
    }

    const scheduledToday = isScheduledDay(m, dk);
    const isTimeValidated = meta.isTime && getTimeValidatedForDay(m, dk);
    const lockWrap = document.getElementById("homeLockWrap");
    if (lockWrap) lockWrap.classList.remove("is-locked");
    const antBtn = document.getElementById("btnAnticipateSession");
    if (antBtn) antBtn.style.display = "none";
    const postBtn = document.getElementById("btnPostponeSession");
    if (postBtn) postBtn.style.display = (isViewingToday && meta.isTime && scheduledToday && !isTimeValidated && (st.sessionsToday?.[m] || 0) === 0 && (st.modeToday?.[m] || 0) === 0) ? "block" : "none";

    const btnMin = document.getElementById("btnMinus"), btnPl = document.getElementById("btnPlus");
    if (btnMin) btnMin.disabled = Boolean(meta.isTime && ((Number(curVal || 0) > 0) || isTimeValidated));
    if (btnPl) btnPl.disabled = false;

    const valSoberBtn = document.getElementById("btnValidateSober");
    if (valSoberBtn) {
      if (m === "sober") { valSoberBtn.style.display = "flex"; valSoberBtn.disabled = st.soberValidatedToday; valSoberBtn.textContent = st.soberValidatedToday ? "✅ Giornata Sober convalidata" : "✅ Convalida giornata Sober"; }
      else if (m === "bet") { valSoberBtn.style.display = "flex"; valSoberBtn.disabled = st.betValidatedToday; valSoberBtn.textContent = st.betValidatedToday ? "✅ Giornata Bet convalidata" : "✅ Convalida giornata Bet"; }
      else if (m === "custom" && customList.some(c => c.builtin === "porn" || (c.freq !== "daily" && c.inputType !== "check"))) {
        const weeklyOnes = customList.filter(c => c.builtin === "porn" || (c.freq !== "daily" && c.inputType !== "check"));
        const allVal = weeklyOnes.every(c => c.validatedToday);
        valSoberBtn.style.display = "flex"; valSoberBtn.disabled = allVal;
        valSoberBtn.textContent = allVal ? "✅ Giornata Good Habit convalidata" : "✅ Convalida giornata Good Habit";
      } else valSoberBtn.style.display = "none";
    }
    const stepsBox = document.getElementById("fitnessStepsBox");
    if (stepsBox) {
      stepsBox.style.display = m === "fitness" ? "grid" : "none";
      if (m === "fitness") {
        const steps = Math.max(0, Math.round(Number(st.stepsToday) || 0));
        setTxt("fitStepsVal", steps.toLocaleString("it-IT"));
        setTxt("fitStepsDur", `${Math.round(steps / 100)} min`);
        setTxt("fitStepsEarned", `+${Math.floor(steps / 100)} min`);
      }
    }
    const zenBox = document.getElementById("zenAudioBox");
    if (zenBox) {
      zenBox.style.display = m === "zen" ? "flex" : "none";
      zenBox.classList.toggle("playing", zenAudioPlaying);
      if (m === "zen") renderZenRadioUi(dk);
    }
    const hcOn = Boolean(st.healthConnect?.connected), hcBadge = document.getElementById("healthConnectBadge");
    if (hcBadge) {
      hcBadge.textContent = hcOn ? "🟢 Health Connect OK" : "🔴 Non collegato";
      hcBadge.className = "hc-badge " + (hcOn ? "on" : "off");
    }
    const hcBtn = document.getElementById("btnConnectHealth");
    if (hcBtn) hcBtn.textContent = hcOn ? "✓ Health Connect Collegato" : "🔗 Collega Health Connect";
    const userDiaryHabits = m === "custom" ? customList.filter(c => !c.builtin) : [];
    const showBottomEgrid = m !== "custom" || userDiaryHabits.length > 0;
    const egridEl = document.getElementById("homeEgrid");
    if (egridEl) {
      egridEl.style.display = showBottomEgrid ? "" : "none";
      egridEl.classList.toggle("has-stash", !meta.isTime);
    }
    drawStashVisuals();

    const stdWrap = document.getElementById("standardCounterWrap"), multiBox = document.getElementById("customMultiCountersList");
    if (stdWrap) stdWrap.style.display = m === "custom" ? "none" : "block";
    if (multiBox) multiBox.style.display = m === "custom" ? "flex" : "none";

    const salBar = document.getElementById("salarioInfoBar");
    if (salBar) {
      if (m === "smoke") {
        const diff = Math.max(0, (Math.max(1, +st.planTargets[0] || 1)) - tgtFor(dk));
        salBar.style.display = "flex";
        setHtml("salarioValTxt", `+${fmtModeVal(rD4(diff * unitP() * 7), "smoke", true)} (+${fmtModeVal(rD4(diff * unitP()), "smoke", true)}/gg)`);
      } else if (m === "sober") {
        const diff = Math.max(0, getSoberFirstWeekLimit() - Number(getWeekProgram("sober", dk).limit ?? 2));
        salBar.style.display = "flex";
        setHtml("salarioValTxt", `+${fmtModeVal(rD4(diff * soberDrinkValue()), "sober", true)}/sett.`);
      } else if (m === "bet") {
        const diff = Math.max(0, getBetFirstWeekLimit() - Number(getWeekProgram("bet", dk).limit ?? 2));
        salBar.style.display = "flex";
        setHtml("salarioValTxt", `+${fEBet(rD4(diff * betUnitPrice()))}/sett.`);
      } else salBar.style.display = "none";
    }

    const levelInfo = getPiggyLevel(m, totalBal), lvlNum = levelInfo.idx, lvlCap = levelInfo.cap, vesselFill = levelInfo.vesselFill;
    const isLv5Full = lvlNum >= 5 && vesselFill >= lvlCap;
    const lvlNames = { 1: "Bronzo", 2: "Argento ✨", 3: "Oro 👑", 4: "Diamante 💎", 5: "Supremo 🌈" };
    setTxt("btnPiggyLevels", `Lv.${lvlNum} • ${lvlNames[lvlNum]} ▾`);
    setTxt("btnOpenSos", meta.isTime ? "🧘 Pausa Relax" : "🆘 SOS Voglia");
    const goalFormatted = isEuroMode(m) ? fE(levelInfo.next) : fmtModeVal(levelInfo.next, m, true);

    if (m === "custom") {
      const schedCount = customList.filter(c => isCustomHabitScheduledToday(c, dk)).length;
      setTxt("counterTitle", `${custIco} Good Habit • ${wdName} (${schedCount}/${customList.length})`);
      renderCustomMultiCounters(dk, lvlNum);
      let sumOxy = 0, maxOxy = 0;
      customList.forEach(ch => {
        const p = getCustomHabitTodayPending(ch, dk);
        const mx = ch.builtin === "food"
          ? (ch.goal === "gain" ? Math.max(1, rD2((getGoodFoodTarget(ch, dk) - getFoodMealsSum(ch)) / CAL_PER_OXY)) : 1)
          : (ch.builtin === "porn" ? getCustomHabitFirstLimit(ch) : (ch.inputType === "check" || ch.countUnit === "minutes" ? 1 : getCustomHabitFirstLimit(ch)));
        sumOxy = rD2(sumOxy + p);
        maxOxy = rD2(maxOxy + mx);
      });
      const sub = document.getElementById("piggyHeroSub");
      if (sub) {
        sub.innerHTML = `${sumOxy >= 0 ? "+" : ""}🫧 ${fOxy(sumOxy)} ${isViewingToday ? "oggi" : wdName}`;
        sub.className = "bal-hero-sub" + (sumOxy < 0 ? " neg" : "");
        sub.style.color = sumOxy < 0 ? "#fda4af" : "#e0f2fe";
      }
      const arr = document.getElementById("piggyTrendArr");
      if (arr) { arr.textContent = sumOxy > 0 ? "▲" : (sumOxy < 0 ? "▼" : ""); arr.className = "trend-arr" + (sumOxy < 0 ? " down" : " up"); }
      setHtml("piggyGoalText", isLv5Full ? "🌈 Piena!" : `🌀 ${fOxy(levelInfo.next)}`);
      const pct = Math.min(100, Math.round((vesselFill / Math.max(1, lvlCap)) * 100));
      setTxt("piggyGoalPct", pct + "%");
      const ePctH = Math.round(Math.max(0, Math.min(100, ((Number(st.plant?.energyLevel) || 0) / ENERGY_MAX) * 100)));
    const heb = document.getElementById("homeEnergyBar");
    if (heb) heb.style.width = ePctH + "%";
    const gf = document.getElementById("piggyGoalFill");
      if (gf) gf.style.width = pct + "%";
      if (window.PiggyScenes?.drawBalanceRoom) {
        const isDayRoom = pTime === "morning" || pTime === "piggy-day";
        const allC = ensureCustomHabits();
        const habitsRoom = allC.filter(c => c.kind !== "skill").map(c => ({ color: c.color, stoneCount: c.stoneCount || 0, crumbled: Boolean(c.stoneCrumbled) }));
        const skillsRoom = allC.filter(c => c.kind === "skill").map(c => ({ color: c.color, brightness: c.starBrightness ?? 0.35 }));
        window.PiggyScenes.drawBalanceRoom("piggySceneSvg", {
          isDay: isDayRoom,
          atmoMode: getAtmoMode(),
          habits: habitsRoom,
          skills: skillsRoom,
          calInfo,
          pouchOpen: Boolean(st.brPouchOpen),
          lightsOn: st.roomLightsOn !== false,
          simHour: getSimHour()
        });
        document.querySelectorAll(".br-light-toggle").forEach(el => {
          el.onclick = e => {
            e.stopPropagation();
            st.roomLightsOn = st.roomLightsOn === false;
            save();
            rHome();
            toast(st.roomLightsOn ? "💡 Luci stanza accese!" : "🕯️ Luci stanza spente!");
          };
        });
        const pouchEl = document.getElementById("esotericPouchGroup");
        if (pouchEl) {
          pouchEl.onclick = e => {
            e.stopPropagation();
            st.brPouchOpen = !st.brPouchOpen;
            pouchEl.classList.toggle("is-open", st.brPouchOpen);
            pouchEl.classList.toggle("is-closed", !st.brPouchOpen);
            document.querySelectorAll(".talisman-stone").forEach((s, idx) => {
              if (st.brPouchOpen) setTimeout(() => s.classList.add("is-fallen"), 80 + idx * 55);
              else s.classList.remove("is-fallen");
            });
            save();
            if (st.brPouchOpen) {
              const oxyTot = getOxygenBreakdown().totalOxy;
              askConfirm("👝 Sacchettino Talismani", `Qui vengono custoditi i tuoi <strong>Talismani</strong> guadagnati con Good Habits e Skills.<br/><br/>🌀 Totale disponibile: <strong>${fOxy(oxyTot)}</strong>`, () => {}, "🌀");
            }
          };
        }
        const piggyEl = document.getElementById("esotericPiggy");
        if (piggyEl) {
          piggyEl.onclick = e => {
            e.stopPropagation();
            const euroModes = getBadHabits().filter(isEuroMode);
            const totE = euroModes.reduce((a, bm) => a + getModeBalance(bm), 0);
            const best = euroModes.slice().sort((a, b) => getModeBalance(b) - getModeBalance(a))[0];
            const worst = euroModes.slice().sort((a, b) => getModeBalance(a) - getModeBalance(b))[0];
            askConfirm("🐖 Piggy Esoterico", `Qui si accumulano tutte le tue <strong>Eurovalute</strong>.<br/><br/>💶 Totale accumulato: <strong>${fE(totE)}</strong><br/>🏆 Migliore: <strong>${best ? MODE_META[best]?.title : "-"}</strong><br/>⚠️ Da migliorare: <strong>${worst ? MODE_META[worst]?.title : "-"}</strong>`, () => {}, "💶");
          };
        }
        const hgEl = document.getElementById("esotericHourglass");
        if (hgEl) {
          hgEl.onclick = e => {
            e.stopPropagation();
            const fitM = getModeBalance("fitness"), zenM = getModeBalance("zen");
            askConfirm("⏳ Clessidra Esoterica", `Qui confluiscono i minuti complessivi di <strong>Fitness</strong> e <strong>Zen</strong>.<br/><br/>💪 Fitness: <strong>${fmtMin(fitM)} min</strong><br/>🧘 Zen: <strong>${fmtMin(zenM)} min</strong><br/>⏱️ Totale: <strong>${fmtMin(fitM + zenM)} min</strong>`, () => {}, "⏳");
          };
        }
        document.querySelectorAll(".zen-balance-sculpture[data-habitidx]").forEach(el => {
          el.onclick = e => {
            e.stopPropagation();
            const hList = ensureCustomHabits().filter(c => c.kind !== "skill");
            const h = hList[Number(el.dataset.habitidx)];
            if (!h) return;
            askConfirm(`${h.icon} ${h.title}`, `Categoria: <strong>Habit (Torre di Pietre)</strong><br/>🪨 Pietre impilate: <strong>${h.stoneCount || 0}</strong><br/>🏆 Giorni OK (Sett.): <strong>${h.weekCleanDays || 0}/7</strong>`, () => {}, h.icon);
          };
        });
        document.querySelectorAll(".br-skill-star[data-skillidx]").forEach(el => {
          el.onclick = e => {
            e.stopPropagation();
            const sList = ensureCustomHabits().filter(c => c.kind === "skill");
            const sk = sList[Number(el.dataset.skillidx)];
            if (!sk) return;
            const pctB = Math.round((sk.starBrightness ?? 0.35) * 100);
            askConfirm(`⭐ ${sk.title}`, `Categoria: <strong>Skill (Stella nel Cielo)</strong><br/>✨ Luminosità stella: <strong>${pctB}%</strong><br/>🏆 Giorni OK (Sett.): <strong>${sk.weekCleanDays || 0}/7</strong>`, () => {}, "⭐");
          };
        });
      }
      setTxt("ebox1Lbl", isViewingToday ? "Talismani Oggi" : `Talismani ${wdName}`);
      const pe = document.getElementById("pendingTokenDisplay");
      if (pe) { pe.className = "eval"; pe.style.color = mCol; pe.innerHTML = `${sumOxy >= 0 ? "+" : ""}${fOxy(sumOxy)}`; }
      setTxt("pendingSigsSub", `${customList.length} attivi • ${schedCount} ${isViewingToday ? "oggi" : wdName}`);
      setTxt("ebox2Lbl", "Totale Talismani");
      const mp = document.getElementById("maxPotentialDisplay");
      if (mp) { mp.style.color = mCol; mp.innerHTML = `🌀 ${fOxy(getOxygenBreakdown().totalOxy)}`; }
      setTxt("habitSavedSub", `Max oggi: +${fOxy(maxOxy)}`);

      const halfBtn = document.getElementById("btnHalfCig"), halfTit = document.getElementById("perk1Title"), halfBar = document.getElementById("halfCigBar");
      if (halfBtn) { const u2 = lvlNum >= 2; halfBtn.classList.toggle("locked", !u2); halfBtn.style.borderColor = u2 ? mCol : ""; if (halfTit) { halfTit.textContent = `${custIco}½ Mezza Unità`; halfTit.style.color = mCol; } if (halfBar) { halfBar.style.background = mCol; halfBar.style.width = "100%"; } setTxt("halfCigStatus", !u2 ? "Sblocca al Lv.2 (Argento)" : "Usa +0,5 nei contatori"); }
      const icebergEl = document.getElementById("btnUseIceberg"); if (icebergEl) { const u3 = lvlNum >= 3; icebergEl.classList.toggle("locked", !u3); icebergEl.disabled = !u3 || (st.iceberg.used || 0) >= 6 || isFrozenDay(dk); setTxt("perk2Title", "🧊 Carta Iceberg"); setTxt("icebergStatus", !u3 ? "Sblocca al Lv.3 (Oro)" : `${st.iceberg.used || 0}/6 condivise mese`); }
      const peakEl = document.getElementById("btnPeakHour"); if (peakEl) { const u4 = lvlNum >= 4; peakEl.classList.toggle("locked", !u4); setTxt("perk3Title", "⏰ Ora di Punta AI"); setTxt("peakHourStatus", !u4 ? "Sblocca al Lv.4 (Diamante)" : computePeakInsight(m).short); }
      const diamEl = document.getElementById("btnDiamondSpecial"); if (diamEl) { const u5f = lvlNum >= 5; diamEl.classList.toggle("locked", !u5f || !isLv5Full); setTxt("perk4Title", "🔄 Gira la Clessidra"); setTxt("diamondSpecialStatus", !u5f ? "Sblocca al Lv.5 (Supremo)" : (isLv5Full ? "Pronta! +25 Z̸" : "Riempi Lv.5")); }
    } else if (meta.isTime) {
      const pendingMin = Math.max(0, Number(curVal || 0));
      const creditedMin = Math.max(0, Number(st.sessionCreditedMinToday?.[m]) || 0);
      const uncreditedMin = Math.max(0, rD2(pendingMin - creditedMin));

      let botSand = vesselFill, topSand = pendingMin;
      if (isTimeValidated) {
        const dropped = Math.min(creditedMin, Math.max(0, Number(st.hgVisualDrop?.[m]) || 0));
        const stillFalling = Math.max(0, rD2(creditedMin - dropped));
        botSand = Math.max(0, rD2(vesselFill - stillFalling));
        topSand = rD2(stillFalling + uncreditedMin);
      }

      const sub = document.getElementById("piggyHeroSub");
      if (sub) {
        sub.textContent = `+${fmtMin(pendingMin)} min oggi${isTimeValidated ? " ✓" : ""}`;
        sub.className = "bal-hero-sub";
        sub.style.color = "#e0f2fe";
      }
      const arr = document.getElementById("piggyTrendArr");
      if (arr) { arr.textContent = pendingMin > 0 ? "▲" : ""; arr.className = "trend-arr" + (pendingMin > 0 ? " up" : ""); }
      setHtml("piggyGoalText", isLv5Full ? "🌈 Piena! Pronta da girare" : fmtModeVal(levelInfo.next, m, true));
      const pctGoal = Math.min(100, Math.max(0, Math.round((vesselFill / Math.max(1, lvlCap)) * 100)));
      setTxt("piggyGoalPct", pctGoal + "%");
      const ePctH = Math.round(Math.max(0, Math.min(100, ((Number(st.plant?.energyLevel) || 0) / ENERGY_MAX) * 100)));
    const heb = document.getElementById("homeEnergyBar");
    if (heb) heb.style.width = ePctH + "%";
    const gf = document.getElementById("piggyGoalFill");
      if (gf) gf.style.width = pctGoal + "%";
      if (window.PiggyScenes) {
        window.PiggyScenes.drawHourglass("piggySceneSvg", Math.min(lvlCap, botSand), lvlCap, pTime, lvlNum, m, topSand, hgFlipFlag[m], calInfo, st.gadgetsUnlocked);
      }
      const planMinutes = Math.max(5, Number(currentWeekProgram.minutes) || (m === "zen" ? 20 : 45));
      const weekGoalMin = planMinutes * Math.max(1, weekTarget);
      const weekEarnedMin = Math.max(0, Number(st.sessionWeek?.[m]?.earned || 0));
      const sessionsDoneToday = Math.max(0, Number(st.sessionsToday?.[m]) || 0);
      st.modeTargets[m] = planMinutes;
      setTxt("counterTitle", `${m === "zen" ? "🧘 Sessione Zen" : "💪 Sessione Fitness"} • ${wdName}`);

      const weekCount = Math.max(0, Number(st.sessionWeek?.[m]?.count || 0));
      const q15Extra = (sessionsDoneToday === 0 && (st.modeQuick15Today?.[m] || 0) > 0) ? 1 : 0;
      const objCount = rD2(weekCount + q15Extra + (Number(st.modeExtraFiveCount?.[m]) || 0) * 0.5);
      const hasHalfObj = (objCount - Math.floor(objCount)) >= 0.45;
      const icoMarkup = m === "zen" ? (hasHalfObj ? HALF_SHELL_SVG : SHELL_SVG) : (hasHalfObj ? `${HALF_PEBBLE_LEFT_SVG}${HALF_PEBBLE_SVG}` : PEBBLE_SVG);
      const objStr = Number.isInteger(objCount) ? String(objCount) : objCount.toFixed(1).replace(".", ",");
      const extraObj = objCount > weekTarget ? rD2(objCount - weekTarget) : 0;
      const extraStr = extraObj > 0 ? (Number.isInteger(extraObj) ? String(extraObj) : extraObj.toFixed(1).replace(".", ",")) : "";
      setHtml("todaySmokedDisplay", `<span>${objStr}</span> <span class="counter-ico-wrap" id="counterIcoWrap">${icoMarkup}${extraObj > 0 ? `<span style="font-size:1.05rem;font-weight:900;color:var(--cyan);">+${extraStr}</span>` : ""}</span>`);
      const todayRem = Math.max(0, planMinutes - pendingMin);
      setHtml("todayTargetText", `<div>Settimana: <strong>${fmtMin(weekEarnedMin)}/${weekGoalMin} min</strong></div><div>Oggi: <strong>${fmtMin(pendingMin)}/${planMinutes} min</strong></div><div>${todayRem > 0 ? `Mancano: <strong>${fmtMin(todayRem)} min</strong>` : "✓ Completata"}</div>`);
      const { col, glow } = getTimeCounterColor(weekEarnedMin, weekGoalMin);
      const ratio = weekGoalMin > 0 ? (weekEarnedMin / weekGoalMin) : 0;
      const numEl = document.getElementById("todaySmokedDisplay"), pfill = document.getElementById("todayProgressBar");
      if (numEl) { numEl.style.color = col; numEl.style.textShadow = weekEarnedMin >= weekGoalMin ? glow : "none"; }
      if (pfill) { pfill.style.background = col; pfill.style.boxShadow = glow; pfill.style.width = Math.min(100, ratio * 100) + "%"; }
      setTxt("ebox1Lbl", isTimeValidated ? "Accreditato Oggi" : "Accredito Convalida");
      const pe = document.getElementById("pendingTokenDisplay");
      if (pe) { pe.className = "eval"; pe.style.color = mCol; pe.textContent = isTimeValidated ? `✓ +${fmtMin(pendingMin)} min` : `+${fmtMin(uncreditedMin)} min`; }
      setTxt("pendingSigsSub", isTimeValidated ? "🔒 Convalidata" : (pendingMin >= planMinutes ? "✓ Fatta (+ per +5m)" : ((st.modeQuick15Today?.[m] || 0) > 0 ? "⚡ +15m usati" : (scheduledToday ? `+ per +${planMinutes}m` : "Riposo"))));
      setTxt("ebox2Lbl", "Sessioni Mese");
      const mp = document.getElementById("maxPotentialDisplay");
      if (mp) { mp.style.color = mCol; mp.textContent = `${Math.max(0, Number(st.monthSessionCounts?.[m] || 0)) + sessionsDoneToday} / ${monthlySessionGoal(m, dk)}`; }
      setTxt("habitSavedSub", `${fmtMin((st.monthTotals?.[m] || 0) + pendingMin)} min mese`);
      const p1 = document.getElementById("btnHalfCig"), p1T = document.getElementById("perk1Title"), p2 = document.getElementById("btnUseIceberg"), p3 = document.getElementById("btnPeakHour"), p4 = document.getElementById("btnDiamondSpecial"), hb = document.getElementById("halfCigBar");
      const qUsed = Math.max(0, Number(st.quick15?.[m] || 0)), qRem = Math.max(0, 3 - qUsed);
      if (p1) { p1.classList.toggle("locked", lvlNum < 2 || qRem <= 0 || isTimeValidated); p1.disabled = lvlNum < 2 || qRem <= 0 || isTimeValidated; p1.style.borderColor = lvlNum >= 2 ? mCol : ""; if (p1T) { p1T.textContent = "⚡ 15 Minuti Rapidi"; p1T.style.color = mCol; } setTxt("halfCigStatus", lvlNum < 2 ? "Sblocca al Lv.2 (Argento)" : (qRem > 0 ? `Rimasti: ${qRem}/3 mese (+15 min)` : "0/3 usati")); if (hb) { hb.style.width = (lvlNum < 2 ? 100 : (qRem / 3) * 100) + "%"; hb.style.background = mCol; } }
      if (p2) { p2.classList.toggle("locked", lvlNum < 3); setTxt("perk2Title", "🧊 Carta Iceberg"); setTxt("icebergStatus", lvlNum < 3 ? "Sblocca al Lv.3 (Oro)" : `${st.iceberg.used || 0}/6 condivise mese`); p2.disabled = lvlNum < 3 || (st.iceberg.used || 0) >= 6 || isFrozenDay(dk) || isTimeValidated; }
      if (p3) { p3.classList.toggle("locked", lvlNum < 4); setTxt("perk3Title", "⏰ Ora di Punta AI"); setTxt("peakHourStatus", lvlNum < 4 ? "Sblocca al Lv.4 (Diamante)" : computePeakInsight(m).short); }
      if (p4) { const hg = st.hourglass[m] || { flips: 0 }; p4.classList.toggle("locked", lvlNum < 5 || !isLv5Full); setTxt("perk4Title", "🔄 Gira la Clessidra"); setTxt("diamondSpecialStatus", !u5f_check(lvlNum) ? "Sblocca al Lv.5 (Supremo)" : (isLv5Full ? `Pronta! Giri: ${hg.flips || 0}/50 (+25 Z̸)` : `Riempi Lv.5: ${fmtMin(vesselFill)}/${lvlCap} min`)); }
    } else if (m === "sober" || m === "bet") {
      const wLim = m === "sober" ? Number(getWeekProgram("sober", dk).limit ?? 2) : Number(getWeekProgram("bet", dk).limit ?? 2);
      const firstLim = m === "sober" ? getSoberFirstWeekLimit() : getBetFirstWeekLimit();
      const unitVal = m === "sober" ? soberDrinkValue() : betUnitPrice();
      const wTot = m === "sober" ? getSoberWeekTotal(dk) : getBetWeekTotal(dk);
      const weekNet = roundMode(m, (firstLim - wTot) * unitVal);
      const credited = m === "sober" ? (st.soberWeekCredited || 0) : (st.betWeekCredited || 0);
      const midnightDelta = roundMode(m, weekNet - credited), isSun = weekdayOf(dk) === 0;
      const valTodayFlag = m === "sober" ? st.soberValidatedToday : st.betValidatedToday;
      const valWeekFlag = m === "sober" ? st.soberWeekValidated : st.betWeekValidated;
      const sub = document.getElementById("piggyHeroSub");
      if (sub) {
        sub.innerHTML = (weekNet > 0 ? "+" : "") + fmtModeVal(weekNet, m, true) + " sett.";
        sub.className = "bal-hero-sub" + (weekNet < 0 ? " neg" : "");
        sub.style.color = weekNet < 0 ? "#fda4af" : "#e0f2fe";
      }
      const arr = document.getElementById("piggyTrendArr");
      if (arr) {
        arr.textContent = weekNet > 0 ? "▲" : (weekNet < 0 ? "▼" : "");
        arr.className = "trend-arr" + (weekNet > 0 ? " up" : (weekNet < 0 ? " down" : ""));
      }
      setHtml("piggyGoalText", isLv5Full ? "🌈 Pieno! Pronto da rompere" : goalFormatted);
      const pct = Math.min(100, Math.round((vesselFill / Math.max(1, lvlCap)) * 100));
      setTxt("piggyGoalPct", pct + "%");
      const ePctH = Math.round(Math.max(0, Math.min(100, ((Number(st.plant?.energyLevel) || 0) / ENERGY_MAX) * 100)));
    const heb = document.getElementById("homeEnergyBar");
    if (heb) heb.style.width = ePctH + "%";
    const gf = document.getElementById("piggyGoalFill");
      if (gf) gf.style.width = pct + "%";
      if (window.PiggyScenes) window.PiggyScenes.drawPiggy("piggySceneSvg", vesselFill, pTime, lvlNum, m, piggySmashFlag, calInfo, st.gadgetsUnlocked);
      setTxt("counterTitle", `${m === "sober" ? "🍷 Contatore" : "🎰 Giocate"} • ${wdName}`);
      const valStr = Number.isInteger(curVal) ? String(curVal) : curVal.toFixed(1).replace(".", ",");
      const over = wTot > wLim, atLim = wTot === wLim && wLim > 0, extra = over ? Math.max(1, Math.ceil(wTot - wLim)) : 0;
      const counterVisual = m === "bet"
        ? getBetCounterSvg(wTot, wLim, extra)
        : ((over ? CAP_SVG : (atLim ? BOTTLE_BOTTOM_BIG_SVG : SHARD_SVG)) + (over ? `<span style="font-size:1.05rem;font-weight:900;color:var(--red);">+${extra}</span>` : ""));
      setHtml("todaySmokedDisplay", `<span>${valStr}</span> <span class="counter-ico-wrap" id="counterIcoWrap">${counterVisual}</span>`);
      const subDiff = Math.max(0, firstLim - wLim), savedToday = Math.max(0, rD2(Number(st.stashSavedToday?.[m] || 0))), sobStacks = [];
      if (m === "sober" && subDiff > 0) sobStacks.push(`<div class="smoke-stack-line"><span class="smoke-stack-plus">+</span><strong>${fmtMin(subDiff)}</strong> ${BROKEN_BOTTLE_SM_SVG} spezzat${subDiff === 1 ? "a" : "e"}</div>`);
      if (m === "sober" && savedToday > 0) sobStacks.push(`<div class="smoke-stack-line"><span class="smoke-stack-plus">+</span><strong>${fmtMin(savedToday)}</strong> ${BOTTLE_BOTTOM_SVG} conservat${savedToday === 1 ? "a" : "e"}</div>`);
      setHtml("todayTargetText", `<div>Settimana: <strong>${fmtMin(wTot)}/${fmtMin(wLim)}</strong></div><div>Oggi: <strong>${valStr}</strong></div>${sobStacks.length ? `<div class="smoke-stacked-badges">${sobStacks.join("")}</div>` : ""}`);
      const cInfo = getCounterColor(wTot, wLim), ratio = wLim > 0 ? (wTot / wLim) : (wTot > 0 ? 1.5 : 0);
      const numEl = document.getElementById("todaySmokedDisplay"), pfill = document.getElementById("todayProgressBar");
      if (numEl) { numEl.style.color = cInfo.col; numEl.style.textShadow = cInfo.glow; }
      if (pfill) { pfill.style.background = cInfo.col; pfill.style.boxShadow = cInfo.glow; pfill.style.width = Math.min(100, ratio * 100) + "%"; }
      setTxt("ebox1Lbl", "Accredito Dom.");
      const pe = document.getElementById("pendingTokenDisplay");
      if (pe) {
        pe.className = "eval";
        if (!valTodayFlag && !valWeekFlag) { pe.style.color = "var(--dim)"; pe.textContent = "In attesa"; }
        else if (midnightDelta < 0) { pe.classList.add("neg"); pe.style.color = ""; pe.innerHTML = fmtModeVal(midnightDelta, m, true); }
        else { pe.style.color = mCol; pe.innerHTML = (midnightDelta > 0 ? "+" : "") + fmtModeVal(midnightDelta, m, true); }
      }
      setTxt("pendingSigsSub", isSun ? (valTodayFlag ? "✓ Stasera 00:00" : "Convalida!") : (valTodayFlag ? "✓ OK • Dom." : "Convalida"));
      setTxt("ebox2Lbl", "Max Sett.");
      const mp = document.getElementById("maxPotentialDisplay");
      if (mp) { mp.style.color = mCol; mp.innerHTML = fmtModeVal(roundMode(m, firstLim * unitVal), m, true); }
      const avgD = m === "sober" ? (st.config.alcohol?.avgMonthlyDrinks || 8) / 30 : (st.config.bet?.avgMonthlyBets || 8) / 30;
      setHtml("habitSavedSub", `vs media: ${fmtModeVal(roundMode(m, (avgD - curVal) * unitVal), m, true)}`);
      const halfBtn = document.getElementById("btnHalfCig"), halfTit = document.getElementById("perk1Title"), halfBar = document.getElementById("halfCigBar");
      const [oKey, dKey2] = m === "sober" ? ["halfSoberOpen", "halfSoberDoneToday"] : ["halfBetOpen", "halfBetDoneToday"];
      if (halfBtn) { const u2 = lvlNum >= 2; halfBtn.classList.toggle("locked", !u2); halfBtn.disabled = false; halfBtn.style.borderColor = u2 ? mCol : ""; if (halfTit) { halfTit.textContent = m === "sober" ? "🍷½ Mezzo Drink" : "🎰½ Mezza Giocata"; halfTit.style.color = mCol; } if (halfBar) halfBar.style.background = mCol; setTxt("halfCigStatus", !u2 ? "Sblocca al Lv.2 (Argento)" : (st[dKey2] ? "✓ Usato" : (st[oKey] ? "½ aperto" : "Sempre disp."))); if (halfBar) halfBar.style.width = !u2 ? "100%" : (st[dKey2] ? "0%" : (st[oKey] ? "50%" : "100%")); }
      const icebergEl = document.getElementById("btnUseIceberg"); if (icebergEl) { const u3 = lvlNum >= 3; icebergEl.classList.toggle("locked", !u3); icebergEl.disabled = !u3 || (st.iceberg.used || 0) >= 6 || isFrozenDay(dk); setTxt("perk2Title", "🧊 Carta Iceberg"); setTxt("icebergStatus", !u3 ? "Sblocca al Lv.3 (Oro)" : `${st.iceberg.used || 0}/6 condivise mese`); }
      const peakEl = document.getElementById("btnPeakHour"); if (peakEl) { const u4 = lvlNum >= 4; peakEl.classList.toggle("locked", !u4); setTxt("perk3Title", "⏰ Ora di Punta AI"); setTxt("peakHourStatus", !u4 ? "Sblocca al Lv.4 (Diamante)" : computePeakInsight(m).short); }
      const diamEl = document.getElementById("btnDiamondSpecial"); if (diamEl) { const u5f = lvlNum >= 5; diamEl.classList.toggle("locked", !u5f || !isLv5Full); setTxt("perk4Title", "🔨 Rompi il Porcellino"); setTxt("diamondSpecialStatus", !u5f ? "Sblocca al Lv.5 (Supremo)" : (isLv5Full ? "Pronto! +75 Z̸" : "Riempi Lv.5")); }
    } else if (m === "food") {
      const dispTg = getDispTarget("food"), activeMeals = getActiveFoodMeals(), finalGoal = getFoodFinalGoal();
      const stepIdx = (st.foodStepLog || []).length, extraLose = Math.max(0, Number(st.foodLoseWrappersToday || 0));
      const pv = computeFoodLoseValue(curVal), sub = document.getElementById("piggyHeroSub");
      if (sub) { sub.innerHTML = (pv >= 0 ? "+" : "") + fECal(pv) + " oggi"; sub.className = "bal-hero-sub" + (pv < 0 ? " neg" : ""); sub.style.color = pv >= 0 ? "#e0f2fe" : "#fda4af"; }
      const arr = document.getElementById("piggyTrendArr");
      if (arr) { arr.textContent = pv > 0 ? "▲" : (pv < 0 ? "▼" : ""); arr.className = "trend-arr" + (pv > 0 ? " up" : (pv < 0 ? " down" : "")); }
      setHtml("piggyGoalText", isLv5Full ? "🌈 Pieno! Pronto da rompere" : goalFormatted);
      const pct = Math.min(100, Math.round((vesselFill / Math.max(1, lvlCap)) * 100));
      setTxt("piggyGoalPct", pct + "%");
      const ePctH = Math.round(Math.max(0, Math.min(100, ((Number(st.plant?.energyLevel) || 0) / ENERGY_MAX) * 100)));
    const heb = document.getElementById("homeEnergyBar");
    if (heb) heb.style.width = ePctH + "%";
    const gf = document.getElementById("piggyGoalFill");
      if (gf) gf.style.width = pct + "%";
      if (window.PiggyScenes) window.PiggyScenes.drawPiggy("piggySceneSvg", vesselFill, pTime, lvlNum, m, piggySmashFlag, calInfo, st.gadgetsUnlocked);
      setTxt("counterTitle", `🥐 Calorie • ${wdName} (kal)`);
      setHtml("todaySmokedDisplay", `<span>${Math.round(curVal)}</span> <span class="counter-ico-wrap" id="counterIcoWrap">${getFoodLoseCounterSvg(curVal, dispTg, extraLose)}</span>`);
      const nextMeal = activeMeals[stepIdx], nextLine = nextMeal ? `Prossimo: <strong>${nextMeal.name}</strong>` : (extraLose > 0 ? `⚠️ +${extraLose} oltre!` : `✓ Tutti i ${activeMeals.length} pasti`);
      setHtml("todayTargetText", `<div>Limite oggi: <strong>${dispTg} kal</strong></div><div>Finale: <strong>${finalGoal} kal</strong></div><div>${nextLine}</div>`);
      const colorInfo = getCounterColor(curVal, dispTg), numEl = document.getElementById("todaySmokedDisplay"), pfill = document.getElementById("todayProgressBar");
      if (numEl) { numEl.style.color = colorInfo.col; numEl.style.textShadow = colorInfo.glow; }
      if (pfill) { pfill.style.background = colorInfo.col; pfill.style.boxShadow = colorInfo.glow; pfill.style.width = Math.min(100, (curVal / Math.max(1, dispTg)) * 100) + "%"; }
      setTxt("ebox1Lbl", "Mezzanotte");
      const pe = document.getElementById("pendingTokenDisplay");
      if (pe) {
        pe.className = "eval";
        if (pv < 0) { pe.classList.add("neg"); pe.style.color = ""; pe.innerHTML = fECal(pv); }
        else { pe.style.color = mCol; pe.innerHTML = pv > 0 ? "+" + fECal(pv) : fECal(0); }
      }
      setTxt("pendingSigsSub", curVal <= dispTg ? `${dispTg - curVal} kal margine` : `${curVal - dispTg} kal oltre!`);
      setTxt("ebox2Lbl", "Limite Kal");
      const mp = document.getElementById("maxPotentialDisplay");
      if (mp) { mp.style.color = mCol; mp.textContent = `${dispTg} kal`; }
      setTxt("habitSavedSub", `${stepIdx}/${activeMeals.length} pasti segnati`);
      const halfBtn = document.getElementById("btnHalfCig"), halfTit = document.getElementById("perk1Title"), halfBar = document.getElementById("halfCigBar");
      if (halfBtn) { const u2 = lvlNum >= 2; halfBtn.classList.toggle("locked", !u2); halfBtn.disabled = false; halfBtn.style.borderColor = u2 ? mCol : ""; if (halfTit) { halfTit.textContent = "🥐½ Spuntino +50 kal"; halfTit.style.color = mCol; } if (halfBar) halfBar.style.background = mCol; setTxt("halfCigStatus", !u2 ? "Sblocca al Lv.2 (Argento)" : (st.halfFoodDoneToday ? "✓ Usato (+100)" : (st.halfFoodOpen ? "+50 aperti" : "+50"))); if (halfBar) halfBar.style.width = !u2 ? "100%" : (st.halfFoodDoneToday ? "0%" : (st.halfFoodOpen ? "50%" : "100%")); }
      const icebergEl = document.getElementById("btnUseIceberg"); if (icebergEl) { const u3 = lvlNum >= 3; icebergEl.classList.toggle("locked", !u3); icebergEl.disabled = !u3 || (st.iceberg.used || 0) >= 6 || isFrozenDay(dk); setTxt("perk2Title", "🧊 Carta Iceberg"); setTxt("icebergStatus", !u3 ? "Sblocca al Lv.3 (Oro)" : `${st.iceberg.used || 0}/6 condivise mese`); }
      const peakEl = document.getElementById("btnPeakHour"); if (peakEl) { const u4 = lvlNum >= 4; peakEl.classList.toggle("locked", !u4); setTxt("perk3Title", "⏰ Ora di Punta AI"); setTxt("peakHourStatus", !u4 ? "Sblocca al Lv.4 (Diamante)" : computePeakInsight(m).short); }
      const diamEl = document.getElementById("btnDiamondSpecial"); if (diamEl) { const u5f = lvlNum >= 5; diamEl.classList.toggle("locked", !u5f || !isLv5Full); setTxt("perk4Title", "🔨 Rompi il Porcellino"); setTxt("diamondSpecialStatus", !u5f ? "Sblocca al Lv.5 (Supremo)" : (isLv5Full ? "Pronto! +75 Z̸" : "Riempi Lv.5")); }
    } else {
      const up = unitP(), subLim = tgtFor(dk, m), firstLim = Math.max(1, +st.planTargets[0] || 1), subDiff = Math.max(0, firstLim - subLim);
      const pv = roundMode(m, rD4(firstLim - curVal) * up), dispTg = getDispTarget(m, dk), overSmk = curVal > dispTg;
      const sub = document.getElementById("piggyHeroSub");
      if (sub) { sub.innerHTML = (pv >= 0 ? "+" : "") + fmtModeVal(pv, m, true) + ` ${isViewingToday ? "oggi" : wdName}`; sub.className = "bal-hero-sub" + (pv < 0 ? " neg" : ""); sub.style.color = pv >= 0 ? "#e0f2fe" : "#fda4af"; }
      const arr = document.getElementById("piggyTrendArr");
      if (arr) { arr.textContent = pv > 0 ? "▲" : (pv < 0 ? "▼" : ""); arr.className = "trend-arr" + (pv > 0 ? " up" : (pv < 0 ? " down" : "")); }
      setHtml("piggyGoalText", isLv5Full ? "🌈 Pieno! Pronto da rompere" : goalFormatted);
      const pct = Math.min(100, Math.round((vesselFill / Math.max(1, lvlCap)) * 100));
      setTxt("piggyGoalPct", pct + "%");
      const ePctH = Math.round(Math.max(0, Math.min(100, ((Number(st.plant?.energyLevel) || 0) / ENERGY_MAX) * 100)));
    const heb = document.getElementById("homeEnergyBar");
    if (heb) heb.style.width = ePctH + "%";
    const gf = document.getElementById("piggyGoalFill");
      if (gf) gf.style.width = pct + "%";
      if (window.PiggyScenes) window.PiggyScenes.drawPiggy("piggySceneSvg", vesselFill, pTime, lvlNum, m, piggySmashFlag, calInfo, st.gadgetsUnlocked);
      setTxt("counterTitle", `🔥 Contatore ${wdName}`);
      const valStr = Number.isInteger(curVal) ? String(curVal) : curVal.toFixed(1).replace(".", ","), extraSmk = overSmk ? Math.max(1, Math.ceil(curVal - dispTg)) : 0;
      setHtml("todaySmokedDisplay", `<span>${valStr}</span> <span class="counter-ico-wrap" id="counterIcoWrap">${getSmokeCounterSvg(curVal, dispTg, extraSmk)}</span>`);
      const savedSmokeToday = Math.max(0, rD2(Number(st.stashSavedToday?.[m] || 0))), stackLines = [];
      if (subDiff > 0) stackLines.push(`<div class="smoke-stack-line"><span class="smoke-stack-plus">+</span><strong>${subDiff}</strong> ${BROKEN_CIG_SM_SVG} spezzat${subDiff === 1 ? "a" : "e"}</div>`);
      if (savedSmokeToday > 0) stackLines.push(`<div class="smoke-stack-line"><span class="smoke-stack-plus">+</span><strong>${fmtMin(savedSmokeToday)}</strong> ${FLAT_PACK_SVG} conservat${savedSmokeToday === 1 ? "a" : "e"}</div>`);
      setHtml("todayTargetText", `<div>Limite oggi: <strong>${st.halfCigDoneToday ? `${dispTg} (-1 ½)` : dispTg}</strong> ${meta.itemName}</div><div>Finale: <strong>1</strong> ${meta.itemName}</div>${stackLines.length ? `<div class="smoke-stacked-badges">${stackLines.join("")}</div>` : ""}`);
      const cInfo = getCounterColor(curVal, dispTg), ratio = dispTg > 0 ? (curVal / dispTg) : (curVal > 0 ? 1.5 : 0), numEl = document.getElementById("todaySmokedDisplay"), pfill = document.getElementById("todayProgressBar");
      if (numEl) { numEl.style.color = cInfo.col; numEl.style.textShadow = cInfo.glow; }
      if (pfill) { pfill.style.background = cInfo.col; pfill.style.boxShadow = cInfo.glow; pfill.style.width = Math.min(100, ratio * 100) + "%"; }
      setTxt("ebox1Lbl", "Mezzanotte");
      const pe = document.getElementById("pendingTokenDisplay");
      if (pe) {
        pe.className = "eval";
        if (pv < 0) { pe.classList.add("neg"); pe.style.color = ""; pe.innerHTML = fmtModeVal(pv, m, true); }
        else { pe.style.color = mCol; pe.innerHTML = pv > 0 ? "+" + fmtModeVal(pv, m, true) : fmtModeVal(0, m, true); }
      }
      const df = rD4(firstLim - curVal);
      setTxt("pendingSigsSub", df >= 0 ? `${rD2(df)} risp.` : `${rD2(Math.abs(df))} oltre!`);
      setTxt("ebox2Lbl", "Max Oggi");
      const mp = document.getElementById("maxPotentialDisplay");
      if (mp) { mp.style.color = mCol; mp.innerHTML = fmtModeVal(roundMode(m, firstLim * up), m, true); }
      setHtml("habitSavedSub", `vs media: ${fmtModeVal(roundMode(m, (st.config.avgDailyCigs - curVal) * up), m, true)}`);
      const halfBtn = document.getElementById("btnHalfCig"), halfTit = document.getElementById("perk1Title"), halfBar = document.getElementById("halfCigBar");
      if (halfBtn) { const u2 = lvlNum >= 2; halfBtn.classList.toggle("locked", !u2); halfBtn.disabled = false; halfBtn.style.borderColor = u2 ? mCol : ""; if (halfTit) { halfTit.textContent = "🚬½ Mezza Sigaretta"; halfTit.style.color = mCol; } if (halfBar) halfBar.style.background = mCol; setTxt("halfCigStatus", !u2 ? "Sblocca al Lv.2 (Argento)" : (st.halfCigDoneToday ? "✓ Usata (+1)" : (st.halfCigOpen ? "½ aperto" : "Sempre disp."))); if (halfBar) halfBar.style.width = !u2 ? "100%" : (st.halfCigDoneToday ? "0%" : (st.halfCigOpen ? "50%" : "100%")); }
      const icebergEl = document.getElementById("btnUseIceberg"); if (icebergEl) { const u3 = lvlNum >= 3; icebergEl.classList.toggle("locked", !u3); icebergEl.disabled = !u3 || (st.iceberg.used || 0) >= 6 || isFrozenDay(dk); setTxt("perk2Title", "🧊 Carta Iceberg"); setTxt("icebergStatus", !u3 ? "Sblocca al Lv.3 (Oro)" : `${st.iceberg.used || 0}/6 condivise mese`); }
      const peakEl = document.getElementById("btnPeakHour"); if (peakEl) { const u4 = lvlNum >= 4; peakEl.classList.toggle("locked", !u4); setTxt("perk3Title", "⏰ Ora di Punta AI"); setTxt("peakHourStatus", !u4 ? "Sblocca al Lv.4 (Diamante)" : computePeakInsight(m).short); }
      const diamEl = document.getElementById("btnDiamondSpecial"); if (diamEl) { const u5f = lvlNum >= 5; diamEl.classList.toggle("locked", !u5f || !isLv5Full); setTxt("perk4Title", "🔨 Rompi il Porcellino"); setTxt("diamondSpecialStatus", !u5f ? "Sblocca al Lv.5 (Supremo)" : (isLv5Full ? "Pronto! +75 Z̸" : "Riempi Lv.5")); }
    }
    const gBtn = document.getElementById("btnOpenGadget");
    if (gBtn) {
      gBtn.classList.toggle("locked", !st.gadgetsUnlocked);
      if (!st.gadgetsUnlocked) {
        setTxt("gadgetBtnTitle", "🔒 Gadget Bloccato");
        setTxt("gadgetStatusText", "Oggetto misterioso (???)");
      } else {
        const gMap = {
          smoke: { t: "💓 Battito & Cardio AI", s: "Test Cardio" },
          sober: { t: "🎈 Palloncino & Riflessi", s: "Test Reattività" },
          food: { t: "💓 Battito & Metabolismo", s: "Test Cardio" },
          porn: { t: "🎈 Focus & Riflessi", s: "Test Reattività" },
          bet: { t: "🎈 Focus & Riflessi", s: "Test Reattività" },
          custom: { t: "💓 Battito & Focus AI", s: "Test Cardio" },
          fitness: { t: "📸 Album Progressi", s: `${st.gadgets?.fitnessPhotos?.length || 0} foto` },
          zen: { t: "🥁 Tamburo & Trataka", s: "Candela & Ritmo" }
        };
        setTxt("gadgetBtnTitle", (gMap[m] || gMap.smoke).t);
        setTxt("gadgetStatusText", (gMap[m] || gMap.smoke).s);
      }
    }
  }
  const u5f_check = lvl => lvl >= 5;

  function rJar() {
    const cap = getJarCapInfo(), appWeek = Math.floor(dBet(st.config.startDate, st.currentDayKey) / 7) + 1;
    setTxt("jarWeekPill", `Sett. ${appWeek}`);
    setHtml("jarHudVal", fZ(st.vaultEarningsTotal));
    setHtml("jarHeroNum", fZ(st.vaultEarningsTotal));
    setHtml("jarHeroSub", `+${fZ(st.todayVideoEarnings)} oggi`);
    const jArr = document.getElementById("jarTrendArr");
    if (jArr) { jArr.textContent = st.todayVideoEarnings > 0 ? "▲" : ""; jArr.className = "trend-arr" + (st.todayVideoEarnings > 0 ? " up" : ""); }
    setTxt("btnJarLevels", `Lv.${cap.idx + 1} • ${cap.name.replace("Tappo ", "")} ▾`);
    setHtml("jarGoalText", fZ(cap.next));
    const pct = Math.min(100, Math.round((Math.max(0, st.vaultEarningsTotal) / cap.next) * 100));
    setTxt("jarGoalPct", pct + "%");
    const jf = document.getElementById("jarGoalFill");
    if (jf) jf.style.width = pct + "%";
    setTxt("videoCountBadge", `${st.todayVideosWatched} / ${VIDEO_LIMIT}`);
    const vp = document.getElementById("videoProgressBar");
    if (vp) vp.style.width = Math.min(100, (st.todayVideosWatched / VIDEO_LIMIT) * 100) + "%";
    const jarViewEl = document.getElementById("view-jar");
    const lightOn = st.jarLightOn !== false;
    if (jarViewEl) {
      const fn = lightOn ? "jar_light_on.png" : "jar_light_off.png";
      jarViewEl.style.backgroundImage = `url("scenes/${fn}"), url("assets/scenes/${fn}")`;
    }
    if (window.PiggyScenes) window.PiggyScenes.drawJar("jarSceneSvg", st.vaultEarningsTotal, getSyncedRoomDayOrNight(), st.sandbox.jarCap, lightOn);
    const jarSvgEl = document.getElementById("jarSceneSvg");
    if (jarSvgEl && !jarSvgEl.dataset.lightWired) {
      jarSvgEl.dataset.lightWired = "1";
      jarSvgEl.addEventListener("click", () => {
        st.jarLightOn = st.jarLightOn === false;
        save(); rJar();
      });
    }
    const ePctJ = Math.round(Math.max(0, Math.min(100, ((Number(st.plant?.energyLevel) || 0) / ENERGY_MAX) * 100)));
    const jeb = document.getElementById("jarEnergyBar");
    if (jeb) jeb.style.width = ePctJ + "%";
  }

  function rSimulator() {
    const amt = Math.max(0, Number(st.simAmount) || 0);
    setV("inpSimAmount", amt);
    document.querySelectorAll(".sim-pbtn[data-simamt]").forEach(b => b.classList.toggle("active", Number(b.dataset.simamt) === amt));
    const sy = getSoilStats().yieldMult;
    setHtml("simResNoBoost", fZ(rD2(amt * (1 + BASE_GARDEN_APY * sy * (210 / 365)))));
    setHtml("simResWithBoost", fZ(rD2(amt * (1 + (BASE_GARDEN_APY + MAX_BOOST_APY) * sy * (210 / 365)))));
  }

  let thunderFlashActive = false, windState = { nextGustTs: Date.now() + 2500, gustEndTs: Date.now() + 2500, mode: "gentle" };
  function updateGardenWindAndStorm() {
    if (st.activeTab !== "view-garden") return;
    const box = document.getElementById("gardenRoomBox"), now = Date.now();
    if (isGardenIndoorDark()) {
      box?.classList.remove("weather-rain-day", "weather-rain-night", "weather-thunder-day", "weather-thunder-night", "weather-wind", "wind-gust-active", "wind-gust-long", "wind-breeze-active", "wind-fan-active");
      window.PiggyScenes?.drawWindStreaks?.("gardenWindSvg", false, "normal");
      return;
    }
    const atmo = getAtmoMode(), isThunder = atmo === "thunder-day" || atmo === "thunder-night", badWeather = isCurrentRainActive() || isThunder || isWindActive();
    const winL = Number(st.plant?.windowLevel) || 0, isWindowClosed = winL >= 0.90, isWindowHalf = winL >= 0.35 && winL < 0.90, isWindowWide = winL < 0.35;
    const fanOn = (Number(st.plant?.energyLevel) || 0) > 0 && ((st.plant?.potions?.sunEnd || 0) > now);
    const wOv = st.sandbox.windOverride;

    if (box) {
      box.classList.toggle("weather-wind", badWeather && !isWindowClosed);
      box.classList.toggle("weather-thunder-day", atmo === "thunder-day");
      box.classList.toggle("weather-thunder-night", atmo === "thunder-night");
    }

    let activeWindMode = null;
    if (wOv === "fan") activeWindMode = "fan";
    else if (wOv === "medium" && !isWindowClosed) activeWindMode = "normal";
    else if (wOv === "strong" && !isWindowClosed) activeWindMode = "fast";
    else if (wOv !== false && !isWindowClosed) {
      if (now >= windState.nextGustTs) {
        const roll = Math.random();
        let chosen = null;
        if (isWindowWide) {
          if (badWeather) chosen = roll < 0.50 ? "fast" : (roll < 0.78 ? "normal" : (roll < 0.90 ? "gentle" : null));
          else chosen = roll < 0.12 ? "normal" : (roll < 0.38 ? "gentle" : null);
        } else if (isWindowHalf) {
          if (badWeather) chosen = roll < 0.14 ? "normal" : (roll < 0.80 ? "gentle" : null);
          else chosen = roll < 0.04 ? "normal" : (roll < 0.28 ? "gentle" : null);
        }
        if (chosen) {
          windState.mode = chosen;
          windState.gustEndTs = now + (chosen === "gentle" ? 5200 : (chosen === "fast" ? 3800 : 3200));
          windState.nextGustTs = windState.gustEndTs + (badWeather ? 1800 : 5800);
        } else {
          windState.gustEndTs = 0; windState.nextGustTs = now + 4500;
        }
      }
      if (now < windState.gustEndTs) activeWindMode = windState.mode;
    }
    if (!activeWindMode && fanOn) activeWindMode = "fan";

    if (box) {
      box.classList.toggle("wind-gust-active", activeWindMode === "normal" || activeWindMode === "fast");
      box.classList.toggle("wind-gust-long", activeWindMode === "fast");
      box.classList.toggle("wind-breeze-active", activeWindMode === "gentle");
      box.classList.toggle("wind-fan-active", activeWindMode === "fan");
    }
    window.PiggyScenes?.drawWindStreaks?.("gardenWindSvg", Boolean(activeWindMode), activeWindMode || "normal");
    if (isThunder && Math.random() < 0.16 && !thunderFlashActive) triggerThunderStrike();
    if (st.plant.seedPurchased && now >= nextAmbientWaveTs) {
      nextAmbientWaveTs = now + 7800;
      const mood = getPlantMood(), ab = getActiveBoostCount();
      if (mood.isDying || mood.isDead) triggerGardenPlantWave("red", 1);
      else if (mood.isCold || mood.isFreezing) triggerGardenPlantWave("cold", 1);
      else if (mood.isHot) triggerGardenPlantWave("hot", 1);
      else if (ab > 0) triggerGardenPlantWave("purple", ab);
      else if (mood.isThriving) triggerGardenPlantWave("green", 1);
    }
  }
  function triggerThunderStrike() {
    if (isGardenIndoorDark()) return;
    thunderFlashActive = true;
    const flashEl = document.getElementById("gardenLightningFlash");
    if (flashEl) { flashEl.classList.remove("strike"); void flashEl.offsetWidth; flashEl.classList.add("strike"); }
    setTimeout(() => { thunderFlashActive = false; }, 1800);
  }

  function ensureGardenStressBadge() {
    const wrap = document.getElementById("gardenSaldiWrap");
    const box = wrap || document.getElementById("gardenRoomBox");
    if (!box) return null;
    let badge = document.getElementById("gardenStressFaceBadge");
    if (!badge) {
      badge = document.createElement("button");
      badge.type = "button";
      badge.id = "gardenStressFaceBadge";
      badge.style.cssText = wrap
        ? "margin-top:6px;align-self:flex-end;z-index:9;display:none;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:rgba(14,12,22,0.84);border:1px solid rgba(255,255,255,0.22);backdrop-filter:blur(10px);box-shadow:0 4px 12px rgba(0,0,0,0.55);cursor:pointer;user-select:none;"
        : "position:absolute;top:92px;right:66px;z-index:9;display:none;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:rgba(14,12,22,0.84);border:1px solid rgba(255,255,255,0.22);backdrop-filter:blur(10px);box-shadow:0 4px 12px rgba(0,0,0,0.55);cursor:pointer;user-select:none;";
      badge.onclick = () => {
        const res = previewCentralGardenMetrics();
        const face = res?.stressFace || { emoji: "😊", discomfort: 0 };
        const lbl = res?.status?.label || "🌿 Stabile";
        const darkH = Number(st.plant?.darkHours || 0).toFixed(1).replace(".", ",");
        const maxD = Number(getEffectiveEngineConfigForLive()?.maxDarkHoursBeforeStress ?? 16);
        toast(`${face.emoji} ${lbl} • Stress: ${Math.round(face.discomfort)}% • Buio: ${darkH}h/${maxD}h`);
      };
      box.appendChild(badge);
    }
    return badge;
  }

  function syncGardenSleepKwh() {
    const out = { kwh: 0, minutes: 0, count: 0 };
    try {
      const gf = (typeof gainFrame !== "undefined" && gainFrame) ? gainFrame : document.getElementById("gainFrame");
      const api = gf && gf.contentWindow ? gf.contentWindow.GainGardenAPI : null;
      if (!api || !api.getSleepNights) return out;
      const nights = api.getSleepNights() || [];
      if (!st.plant) st.plant = {};
      if (!Array.isArray(st.plant.sleepKwhCredited)) st.plant.sleepKwhCredited = [];
      const credited = st.plant.sleepKwhCredited;
      let changed = false;
      nights.forEach(function (entry) {
        const id = String((entry && entry.id) || "");
        if (!id || credited.indexOf(id) !== -1) return;
        credited.push(id); changed = true;
        const mins = Math.max(0, Number(entry.minutes) || 0);
        const kwh = mins / 60;
        if (kwh > 0) {
          st.plant.energyLevel = Math.min(ENERGY_MAX, (Number(st.plant.energyLevel) || 0) + kwh * 30);
          if (st.plant.energyLevel > 0) { st.plant.energyZeroSinceTs = null; st.plant.energyZeroHours = 0; }
          out.kwh += kwh; out.minutes += mins; out.count += 1;
        }
      });
      if (changed) save();
    } catch (e) { /* gain not ready */ }
    out.kwh = Math.round(out.kwh * 10) / 10;
    return out;
  }

  /* Sandbox ora: il +3h (e meteo simulato) del Garden vale anche per l'Hub (orario + banner). */
  let _gainTimeSig = "";
  function syncGainTimeSandbox(force) {
    try {
      const mode = (st.sandbox && st.sandbox.timeMode) ? String(st.sandbox.timeMode) : "auto";
      const off = (((Number(st.sandbox && st.sandbox.skyHourOffset) || 0) % 24) + 24) % 24;
      const sig = mode + "|" + off;
      if (!force && sig === _gainTimeSig) return;
      _gainTimeSig = sig;
      try {
        let g = JSON.parse(localStorage.getItem("gain.garden.v1") || "null");
        if (!g || typeof g !== "object") g = {};
        if (!g.sandbox || typeof g.sandbox !== "object") g.sandbox = {};
        if (g.sandbox.timeMode !== mode || Number(g.sandbox.skyHourOffset) !== off) {
          g.sandbox.timeMode = mode;
          g.sandbox.skyHourOffset = off;
          localStorage.setItem("gain.garden.v1", JSON.stringify(g));
        }
      } catch (e) { /* storage blocked */ }
      try {
        const gf = document.getElementById("gainFrame");
        if (gf && gf.contentWindow) gf.contentWindow.postMessage({ type: "m5-gain", action: "time", timeMode: mode, skyHourOffset: off }, "*");
      } catch (e) { /* frame non pronto */ }
    } catch (e) { /* ignore */ }
  }
  function getGainFoodKw() {
    try {
      const gf = document.getElementById("gainFrame");
      const api = gf && gf.contentWindow && gf.contentWindow.GainGardenAPI ? gf.contentWindow.GainGardenAPI : null;
      if (api && typeof api.getKw === "function") return Math.max(0, Math.min(3, Number(api.getKw()) || 0));
    } catch (e) { /* gain non pronto */ }
    return 0;
  }
  /* Contatore kW (schermo blu) + 4 spie: verde, arancione, rossa, quarta rossa lampeggiante. */
  function updateEnergyMeter(hasSeed, energyMin, eInfo) {
    const foodKw = getGainFoodKw();
    const kwh = Math.max(0, Number(energyMin) || 0) / 30;
    const rate = Math.max(1, Number(eInfo && eInfo.rate) || 1);
    const hoursLeft = (Number(energyMin) || 0) / rate;
    let lvl = 1;
    if (hasSeed && energyMin <= 0) lvl = 4;
    else if (foodKw >= 2.2 || (hasSeed && (kwh <= 2 || hoursLeft <= 24))) lvl = 3;
    else if (foodKw >= 1.1 || (hasSeed && (kwh <= 4 || hoursLeft <= 72 || rate >= 2))) lvl = 2;
    setTxt("emeterLcd", foodKw.toFixed(2));
    setTxt("emeterKwh", `🔋 ${kwh.toFixed(1).replace(".", ",")} / 10 kWh`);
    const lastGain = Math.max(0, Number(st.plant && st.plant.lastSleepKwhGain) || 0);
    setTxt("emeterSleepGain", `😴 +${lastGain.toFixed(1).replace(".", ",")} kWh`);
    const meter = document.getElementById("energyMeterMini");
    if (meter) meter.dataset.level = String(lvl);
    for (let i = 1; i <= 4; i++) {
      const led = document.getElementById("emeterLed" + i);
      if (!led) continue;
      const on = (lvl === 4) ? (i === 4) : (i <= lvl);
      led.classList.toggle("on", on);
      led.classList.toggle("blink", i === 4);
    }
  }

  function rGarden() {
    const sleepGain = syncGardenSleepKwh();
    syncGainTimeSandbox();
    if (st.activeTab !== "view-garden") return;
    initGardenWindowDrag();
    const hasSeed = Boolean(st.plant.seedPurchased), cycleDay = getEffectiveCycleDay();
    const energyMin = Math.max(0, Math.min(ENERGY_MAX, Number(st.plant?.energyLevel ?? 0))), zeroHours = getGardenZeroHours(), noEnergy = hasSeed && energyMin <= 0;
    const darkModeState = !hasSeed ? "flicker" : (noEnergy ? (zeroHours >= 6 ? "blackout" : "flicker") : "none"), indoorDark = !hasSeed || noEnergy;
    const atmo = getAtmoMode(), box = document.getElementById("gardenRoomBox"), mood = getPlantMood();
    if (box) {
      box.classList.remove("weather-rain-day", "weather-rain-night", "weather-thunder-day", "weather-thunder-night");
      if (!indoorDark && atmo.includes("rain")) box.classList.add("weather-" + atmo);
      else if (!indoorDark && atmo.includes("thunder")) box.classList.add("weather-" + atmo);
      box.classList.toggle("plant-cold-shiver", (mood.isCold || mood.isFreezing) && !indoorDark);
    }
    const simH = getSimHour(), clockIco = indoorDark ? "🌑" : (atmo.includes("snowfall") ? "❄️" : (atmo.includes("snow") ? "🏔️" : (atmo.includes("thunder") ? "⛈️" : (atmo.includes("rain") ? "🌧️" : (atmo === "morning" ? (simH < 9 ? "🌅" : "☀️") : "🌙")))));
    setTxt("gardenTimeChip", `${clockIco} ${String(Math.floor(simH)).padStart(2, "0")}:${String(Math.floor((simH % 1) * 60)).padStart(2, "0")}`);
    updateWeatherChips();
    const buyBtn = document.getElementById("btnBuySeed");
    if (buyBtn) { buyBtn.style.display = (hasSeed || noEnergy) ? "none" : ""; buyBtn.disabled = hasSeed; }
    const unlockedSections = document.getElementById("gardenUnlockedSections");
    if (unlockedSections) unlockedSections.style.display = hasSeed ? "" : "none";
    const envHud = document.getElementById("gardenEnvHud");
    if (envHud) envHud.style.display = hasSeed ? "flex" : "none";
    const eChip = document.getElementById("btnGardenEnergyInfo");
    if (eChip) { eChip.classList.toggle("empty", energyMin <= 0); eChip.innerHTML = `${RED_BOLT_SVG} ${fmtMin(rD2(energyMin))} min`; }
    setTxt("gardenCornerZen", `🧘 ${fmtMin(st.balances.zen || 0)} min`);
    try {
      const totalMin = Math.max(0, Number(st.balances.fitness) || 0) + Math.max(0, Number(st.balances.zen) || 0);
      const minEl = document.getElementById("gardenCornerMin");
      if (minEl) minEl.textContent = `⏱️ ${fmtMin(totalMin)} min`;
      const gf = document.getElementById("gainFrame");
      const api = gf && gf.contentWindow ? gf.contentWindow.GainGardenAPI : null;
      const tal = api && typeof api.getTalismans === "function" ? Number(api.getTalismans()) || 0 : 0;
      const talEl = document.getElementById("gardenCornerTal");
      if (talEl) talEl.textContent = `🌀 ${tal.toFixed(2).replace(".", ",")} Tal`;
    } catch (e) { /* gain not ready */ }
    const gc = st.gardenCollapsed || { dedicate: false, nutri: false, boost: false };
    const gardenRemaining = Math.max(0, Number(st.gardenAccessUntil || 0) - Date.now()), gardenOpen = gardenRemaining > 0 && !noEnergy, remSec = Math.ceil(gardenRemaining / 1000), hasMinutes = gardenRemaining > 0;
    document.getElementById("gardenDedicateCard")?.classList.toggle("collapsed", noEnergy ? true : !!gc.dedicate);
    document.getElementById("gardenDedicateCard")?.classList.toggle("power-off", noEnergy);
    document.getElementById("nutriCard")?.classList.toggle("collapsed", (noEnergy || !hasMinutes) ? true : !!gc.nutri);
    document.getElementById("gardenNeonBtns")?.classList.toggle("locked-btns", !gardenOpen || noEnergy);
    document.getElementById("potionShelfCard")?.classList.toggle("collapsed", !!gc.boost);
    setTxt("gardenWeekPill", `Sett. ${hasSeed ? (Math.floor((cycleDay - 1) / 7) + 1) : 0}/30${lifecycleSim.previewActive ? " • SIM" : ""}`);
    const cyclePctExact = hasSeed ? Math.min(100, ((cycleDay - 1) / 209) * 100) : 0;
    setTxt("miniTrailDayText", hasSeed ? `Giorno ${cycleDay} / 210${lifecycleSim.previewActive ? " (Sim)" : ""}` : "Non piantato");
    const mtf = document.getElementById("miniTrailFill"), msp = document.getElementById("miniSunPin");
    if (mtf) mtf.style.width = cyclePctExact.toFixed(2) + "%";
    if (msp) msp.style.left = cyclePctExact.toFixed(2) + "%";

    const rawWater = hasSeed ? Math.round(st.plant.waterLevel || 0) : 0;
    const rawSun = clamp(Math.round(st.plant.sunLevel ?? 50), 0, 100);
    const tempC = hasSeed ? Number(st.plant.internalTempC ?? 20) : 20;
    const fLvl = Math.round(st.plant.fertLevel || 0);

    const liveCtx = buildGardenLiveContext(Date.now());
    const cfg = getEffectiveEngineConfig(liveCtx.controls.windowOpenPct, liveCtx.controls.shutterOpenPct, liveCtx.env.isNight);
    const freezeThr = Number(cfg.freezeThresholdC ?? 10.0);
    const coldThr = Number(cfg.coldThresholdC ?? 16.0);
    const warmThr = Number(cfg.warmThresholdC ?? 25.0);
    const heatThr = Number(cfg.heatThresholdC ?? 30.0);

    const si = getGardenStageIdx(), stgMap = { "-1": "Vaso Vuoto • Compra un Seme", "0": "Stadio 1 • Seme", "1": "Stadio 2 • Germoglio", "2": "Stadio 3 • Piantina", "3": "Stadio 4 • Albero Imponente" };
    const liveStep = window.GardenEngine ? window.GardenEngine.stepGardenSimulation({
      waterLevel: st.plant.waterLevel, fertLevel: st.plant.fertLevel, sunLevel: st.plant.sunLevel,
      energyLevel: st.plant.energyLevel, internalTempC: tempC,
      darkHours: Number(st.plant.darkHours ?? 0), lightHours: Number(st.plant.lightHours ?? 0),
      stressLevel: Number(st.plant.stressLevel ?? 0),
      stageIdx: Math.max(0, si), soilMult: getSoilStats().mult,
      fertRecentlyApplied: ((Date.now() - (st.plant.lastFertTs || 0)) < 86400000) && fLvl > 0
    }, liveCtx.env, liveCtx.controls, liveCtx.boosts, 0, cfg) : null;

    const liveStatus = liveStep?.status || null;
    const stressFace = liveStep?.stressFace || (window.GardenEngine?.getPlantStressEmoji ? window.GardenEngine.getPlantStressEmoji(st.plant, liveStatus, cfg) : { emoji: "😊", idx: 6, discomfort: 0 });

    let pillTxt = stgMap[String(si)] || stgMap["-1"];
    if (darkModeState === "blackout") pillTxt = "🌑 Buio (>6h senza Energia)";
    else if (noEnergy) pillTxt = "💡 Energia 0 (<6h)";
    else if (hasSeed && liveStatus && (liveStatus.isDead || liveStatus.isFreezing || liveStatus.isFire || liveStatus.isLowLight || liveStatus.isLowWater || liveStatus.isOverWater || liveStatus.isDying || liveStatus.isCold || liveStatus.isWarm)) {
      pillTxt = liveStatus.label;
    }
    setTxt("photoPillLabel", pillTxt);
    const pf = document.getElementById("photoPillFill");
    if (pf) pf.style.width = cyclePctExact.toFixed(2) + "%";

    const stressBadge = ensureGardenStressBadge();
    if (stressBadge) {
      if (!hasSeed) {
        stressBadge.style.display = "none";
      } else {
        stressBadge.style.display = "inline-flex";
        const disc = Math.round(stressFace.discomfort || 0);
        const discCol = disc >= 65 ? "#ff2d55" : (disc >= 35 ? "#fbbf24" : "#4ade80");
        stressBadge.style.borderColor = disc >= 65 ? "rgba(255,45,85,0.65)" : (disc >= 35 ? "rgba(251,191,36,0.55)" : "rgba(74,222,128,0.45)");
        stressBadge.innerHTML = `<span style="font-size:1.12rem;line-height:1;">${stressFace.emoji}</span><span style="font-size:.60rem;font-weight:900;color:${discCol};">${disc}%</span>`;
      }
    }

    if (document.getElementById("gardenEnergyBar")) document.getElementById("gardenEnergyBar").style.height = Math.min(100, (energyMin / ENERGY_MAX) * 100) + "%";
    setTxt("gardenEnergyMins", `${(energyMin / 30).toFixed(1).replace(".", ",")} kWh`);
    const eDrainArr = document.getElementById("energyDrainArr"), eInfo = getEnergyConsumptionInfo();
    updateEnergyMeter(hasSeed, energyMin, eInfo);
    if (sleepGain && sleepGain.kwh > 0) {
      st.plant.lastSleepKwhGain = sleepGain.kwh;
      save();
      const _hm = Math.max(0, Number(sleepGain.minutes) || 0), _h = Math.floor(_hm / 60), _m = Math.round(_hm % 60);
      const _durTxt = ((_h > 0 ? _h + "h " : "") + (_m > 0 ? _m + "m" : (_h > 0 ? "" : Math.round(_hm) + "m"))).trim();
      toast(`😴 Sonno ${_durTxt}: +${sleepGain.kwh.toFixed(1).replace(".", ",")} kWh`);
    }
    if (eDrainArr) { eDrainArr.className = "water-drain-arr" + (energyMin > 0 && eInfo.electricCount > 0 ? " down" : ""); eDrainArr.textContent = "▼"; }
    if (document.getElementById("gardenWaterBar")) document.getElementById("gardenWaterBar").style.height = Math.min(100, Math.max(0, rawWater)) + "%";
    if (document.getElementById("gardenFertBar")) document.getElementById("gardenFertBar").style.height = fLvl + "%";
    const wp = document.getElementById("gardenWaterPct");
    if (wp) { wp.textContent = rawWater + "%"; wp.classList.toggle("danger", rawWater > 100); }
    setTxt("gardenFertPct", fLvl + "%");

    const sens = clamp(Number(cfg.tempIndicatorSensitivity ?? 1.65), 0.4, 4.0);
    const zeroPct = clamp(28 - (sens - 1) * 7, 10, 35);
    const pCold = clamp(56 - (21.5 - coldThr) * 1.82 * sens, zeroPct + 4, 52);
    const pHeat = clamp(56 + (heatThr - 21.5) * 1.82 * sens, 60, 92);
    let baseTempPct;
    if (tempC < 0) {
      baseTempPct = clamp(zeroPct + (tempC / 15) * (zeroPct - 2), 1, zeroPct);
    } else if (tempC <= coldThr) {
      baseTempPct = zeroPct + (tempC / Math.max(1, coldThr)) * (pCold - zeroPct);
    } else if (tempC <= heatThr) {
      baseTempPct = pCold + ((tempC - coldThr) / Math.max(1, heatThr - coldThr)) * (pHeat - pCold);
    } else {
      baseTempPct = clamp(pHeat + ((tempC - heatThr) / 15) * (99 - pHeat), pHeat, 99);
    }
    const windOscMult = isWindActive() ? 1.20 : 0.72;
    const oscPct = hasSeed ? Math.sin(Date.now() / 1150) * Math.min(4.5, 1.25 * sens * windOscMult) : 0;
    const tempBarPct = clamp(baseTempPct + oscPct, 1, 99);

    const sunTrack = document.querySelector(".vmeter-track.temp-track");
    if (sunTrack) sunTrack.style.setProperty("--temp-zero-pct", zeroPct.toFixed(1) + "%");
    const sInd = document.getElementById("gardenSunIndicator");
    if (sInd) sInd.style.bottom = tempBarPct.toFixed(1) + "%";
    const sp = document.getElementById("gardenSunPct");
    if (sp) {
      sp.textContent = `${tempC.toFixed(1).replace(".", ",")}°`;
      sp.classList.toggle("danger", tempC > heatThr);
      sp.classList.toggle("freezing", tempC < freezeThr);
    }

    const sArr = document.getElementById("sunGainArr");
    if (sArr) {
      if (!hasSeed || !liveStep) {
        sArr.className = "water-drain-arr";
      } else {
        sArr.textContent = "=";
        const tDiff = liveStep.metrics.tempEq - tempC;
        if (tempC > heatThr) sArr.className = "water-drain-arr eq-hot";
        else if (tempC >= warmThr) sArr.className = "water-drain-arr eq-heat";
        else if (tempC < coldThr) sArr.className = "water-drain-arr eq-cold";
        else if (tDiff >= 0.4) sArr.className = "water-drain-arr eq-heat";
        else if (tDiff <= -0.4) sArr.className = "water-drain-arr eq-cold";
        else sArr.className = "water-drain-arr eq-ideal";
      }
    }

    if (hasSeed) {
      setTxt("btnHudCycleWindow", `🪟 Finestra: ${liveCtx.controls.windowOpenPct}%`);
      setTxt("btnHudCycleShutter", `🎚️ Serranda: ${liveCtx.controls.shutterOpenPct}%`);
      setTxt("hudSunExpTxt", `☀️ Sole: ${rawSun}%`);
      setTxt("hudWindHumTxt", `💨 ${Math.round(liveCtx.env.windSpeedKmh)} km/h • 💧 ${Math.round(liveCtx.env.humidity)}%`);
    }

    const now = Date.now(), justWatered = (now - (st.plant.lastWaterTs || 0)) < 6000, drainArr = document.getElementById("waterDrainArr");
    const netW = liveStep ? liveStep.metrics.netWaterPerHour : 0;
    if (drainArr) {
      if (rawWater > 0 && rawWater <= 100 && (justWatered || netW > 0.05)) { drainArr.className = "water-drain-arr up"; drainArr.textContent = "▲"; }
      else if (rawWater > 0 && netW < -0.05) { drainArr.className = "water-drain-arr down"; drainArr.textContent = "▼"; }
      else drainArr.className = "water-drain-arr";
    }

    const gardenMinutes = Math.max(0, Number(st.balances.fitness) || 0) + Math.max(0, Number(st.balances.zen) || 0);
    setTxt("gardenZenMinutesAvail", `${fmtMin(gardenMinutes)} min`);
    // Valute: Talismani + minuti unificati (Sport+Zen)
    try {
      const gf = document.getElementById("gainFrame");
      const api = gf && gf.contentWindow ? gf.contentWindow.GainGardenAPI : null;
      const tal = api && typeof api.getTalismans === "function" ? Number(api.getTalismans()) || 0 : 0;
      const totalMin = Math.max(0, Number(st.balances.fitness) || 0) + Math.max(0, Number(st.balances.zen) || 0);
      const minEl = document.getElementById("gardenCornerMin");
      if (minEl) minEl.textContent = `⏱️ ${fmtMin(totalMin)} min`;
      const talEl = document.getElementById("gardenCornerTal");
      if (talEl) talEl.textContent = `🌀 ${tal.toFixed(2).replace(".", ",")} Tal`;
    } catch (e) { /* gain not ready */ }
    const mm = Math.floor((remSec % 3600) / 60), ss = remSec % 60, hh = Math.floor(remSec / 3600), timeStr = `${hh > 0 ? String(hh).padStart(2, "0") + ":" : ""}${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    setTxt("gardenAccessTimer", noEnergy ? "🔌 Energia 0" : (hasMinutes ? `⏳ Attivo: ${timeStr}` : "🔒 Dedica 10 min"));
    setTxt("gardenAccessPill", noEnergy ? "🔌 Spento" : (hasMinutes ? `⏳ ${timeStr}` : "🔒 In attesa"));
    const dedicateBtn = document.getElementById("btnDedicatePlant");
    if (dedicateBtn) {
      dedicateBtn.disabled = !hasSeed || noEnergy || hasMinutes || gardenMinutes < 10;
      dedicateBtn.textContent = hasMinutes ? `⏳ IN CORSO (${timeStr})` : "⏳ DEDICA 10 MINUTI";
    }
    const whW = Math.round(st.warehouse?.water || 0), whF = Math.round(st.warehouse?.fert || 0);
    setTxt("gardenWhWaterBadge", `Magazzino: ${whW}%`);
    setTxt("gardenWhFertBadge", `Magazzino: ${whF}%`);
    setTxt("gardenWaterDisplay", `${whW}%`);
    setTxt("gardenFertDisplay", `${whF}%`);
    if (document.getElementById("btnWaterPlant")) document.getElementById("btnWaterPlant").disabled = !gardenOpen || noEnergy;
    if (document.getElementById("btnFertilizePlant")) {
      document.getElementById("btnFertilizePlant").disabled = !gardenOpen || fLvl >= 100 || noEnergy;
      setTxt("fertBtnLabel", fLvl >= 100 ? "✓ CONCIME MAX" : "🌾 CONCIMA");
    }
    const p = st.plant.potions, invB = st.plant.boostInventory || {};
    const uvRem = Math.max(0, (p.tvEnd || 0) - now), uvActive = energyMin > 0 && uvRem > 0;
    const gramoActive = energyMin > 0 && (p.walkEnd || 0) > now, fanActive = (energyMin > 0 && (p.sunEnd || 0) > now) || st.sandbox.windOverride === "fan";
    const uvPill = document.getElementById("uvLampPill"), uvFill = document.getElementById("uvLampFill");
    const uvStock = Number(invB.tv || 0), uvCap = Math.max(3600000, Number(st.plant.potionCapMs?.tvEnd || 3600000));
    if (uvPill) {
      uvPill.classList.toggle("on", uvActive);
      uvPill.classList.toggle("has-stock", uvStock > 0);
      uvPill.classList.toggle("power-off", noEnergy);
      uvPill.classList.toggle("boost-inactive-locked", !hasMinutes && !uvActive);
      if (uvFill) uvFill.style.width = uvActive ? Math.min(100, (uvRem / uvCap) * 100).toFixed(1) + "%" : "0%";
      const stockTag = uvStock > 0 ? `+${uvStock}h` : "0h";
      setTxt("uvLampStatus", noEnergy ? "⛔ Fito-UV" : (uvActive ? `🟣 Fito-UV (${fmtD(uvRem)}${uvStock > 0 ? ` • +${uvStock}h` : ""})` : `🟣 Fito-UV (${stockTag})`));
      document.getElementById("potionShelfCard")?.classList.toggle("uv-lit", uvActive);
    }
    const uvInfoBtn = document.getElementById("btnInfoBoostTv");
    if (uvInfoBtn) uvInfoBtn.classList.toggle("on", uvActive);

    window.PiggyScenes?.drawGarden("gardenSceneSvg", si, atmo, uvActive, mood, gramoActive, darkModeState, st.plant.soil, simH, thunderFlashActive, st.plant.shutterLevel || 0, st.plant.windowLevel || 0, fanActive, gardenOpen, ensureTalismanShop());
    updateRoomChips();
    setHtml("gardenCornerFert", fZ(Math.max(0, st.vaultEarningsTotal)));
    const inv = rD2(st.plant.fertInvested || 0), { totalApy, boostApy, isTicking } = getGardenLiveApy();
    document.getElementById("gardenLiveDot")?.classList.toggle("paused", !isTicking);
    setHtml("plantInvestedDisplay", fZ(inv));
    setHtml("plantYieldDisplay", `+${Number(st.plant.liveEarnedZ || 0).toFixed(6).replace(".", ",")} <span class="sl-z">Z</span>`);
    setTxt("plantBoostLabel", rawWater <= 0 ? "In pausa (Acqua 0%)" : `APY: ${(totalApy * 100).toFixed(1).replace(".", ",")}%${boostApy > 0 ? " ⚡" : ""}`);
    ["Water", "Gum", "Walk", "Care", "Mem", "Radio", "Tv"].forEach(k => document.getElementById("btnAct" + k)?.classList.toggle("done", Boolean(st.plant.usedToday[k.toLowerCase()])));
  }

  onClick("btnOpenFruitSim", () => { rSimulator(); document.getElementById("modalGardenSim")?.classList.add("open"); });
  onClick("closeGardenSim", () => document.getElementById("modalGardenSim")?.classList.remove("open"));
  onClick("closeGardenSimBtn", () => document.getElementById("modalGardenSim")?.classList.remove("open"));

  function makeDefaultBalSim() {
    const ge = window.GardenEngine;
    const baseState = {
      waterLevel: 60, fertLevel: 60, sunLevel: 50, energyLevel: 100,
      internalTempC: 20, darkHours: 0, lightHours: 0,
      windExposure: 0, heatExposure: 0, stressLevel: 0, stageIdx: 1, soilMult: 1.0, fertRecentlyApplied: false
    };
    return {
      initial: { ...baseState },
      state: { ...baseState },
      env: { externalTempC: 20, windSpeedKmh: 10, solarIntensity: 70, cloudCover: 15, humidity: 50, hour: 13, isNight: false, weather: "clear" },
      ctrl: { windowOpenPct: 50, shutterOpenPct: 50 },
      boosts: { elisir: false, integratori: false, gramo: false, fan: false, dew: false, radio: false, uv: false },
      hoursElapsed: 0,
      running: false,
      testResults: null,
      config: ge ? ge.cloneConfig(st.gardenEngineConfig) : {}
    };
  }
  let gBalSim = makeDefaultBalSim();
  let gBalSimTimer = null;

  function stepGardenBalSim(hours) {
    const ge = window.GardenEngine; if (!ge) return;
    const res = ge.stepGardenSimulation(gBalSim.state, gBalSim.env, gBalSim.ctrl, gBalSim.boosts, hours, gBalSim.config);
    gBalSim.state = res.state;
    gBalSim.hoursElapsed = rD2(gBalSim.hoursElapsed + hours);
    rGardenBalSimulator();
  }

  function rGardenBalSimulator() {
    const body = document.getElementById("gardenSimulatorBody"), ge = window.GardenEngine;
    if (!body || !ge || st.activeTab !== "view-plan") return;
    if (document.getElementById("gardenSimulatorCard")?.classList.contains("collapsed")) return;

    const preview = ge.stepGardenSimulation(gBalSim.state, gBalSim.env, gBalSim.ctrl, gBalSim.boosts, 0, gBalSim.config);
    const s = gBalSim.state, ini = gBalSim.initial, m = preview.metrics, stInfo = preview.status;
    const stressFace = preview.stressFace || (ge.getPlantStressEmoji ? ge.getPlantStressEmoji(s, stInfo, gBalSim.config) : { emoji: "😊", discomfort: s.stressLevel || 0 });
    setTxt("gsimStatusPill", `${stressFace.emoji} ${gBalSim.hoursElapsed}h • ${stInfo.label}`);

    const dTemp = rD2(s.internalTempC - ini.internalTempC);
    const dWater = rD2(s.waterLevel - ini.waterLevel);
    const dFert = rD2(s.fertLevel - ini.fertLevel);
    const dEnergy = rD2(s.energyLevel - ini.energyLevel);
    const dSun = rD2(s.sunLevel - ini.sunLevel);
    const fmtDeltaNum = (v, unit = "") => `${v >= 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")}${unit}`;
    const stepBtns = (kind, curVal) => [0, 25, 50, 75, 100].map(v => `<button type="button" class="gsim-step-btn ${curVal === v ? "active" : ""}" data-gsim${kind}="${v}">${v}%</button>`).join("");
    const fThr = Number(gBalSim.config.freezeThresholdC ?? 10), cThr = Number(gBalSim.config.coldThresholdC ?? 16), wThr = Number(gBalSim.config.warmThresholdC ?? 25), hThr = Number(gBalSim.config.heatThresholdC ?? 30);
    const tempCol = s.internalTempC < fThr ? "#38bdf8" : (s.internalTempC < cThr ? "#7dd3fc" : (s.internalTempC > hThr ? "#ff2d55" : (s.internalTempC >= wThr ? "#facc15" : "#4ade80")));
    const maxDarkH = Number(gBalSim.config.maxDarkHoursBeforeStress ?? 16.0);
    const minLightH = Number(gBalSim.config.minLightHoursNeeded ?? 4.0);
    const stressCol = (s.stressLevel || 0) >= 65 ? "#ff2d55" : ((s.stressLevel || 0) >= 35 ? "#fbbf24" : "#4ade80");

    const coefMeta = [
      { k: "tempIndicatorSensitivity", l: "Sensibilità barra Sole", min: 0.5, max: 3.5, step: 0.05 },
      { k: "windPushFanC", l: "Vento Flebile (°C giù)", min: 0, max: 20, step: 0.5 },
      { k: "windPushMediumC", l: "Vento Medio (°C giù)", min: 0, max: 25, step: 0.5 },
      { k: "windPushStrongC", l: "Vento Forte (°C giù)", min: 0, max: 30, step: 0.5 },
      { k: "shutterTempPushC", l: "Spinta Serranda (°C)", min: -15, max: 15, step: 0.5 },
      { k: "windowTempPushC", l: "Spinta Finestra (°C)", min: -15, max: 15, step: 0.5 },
      { k: "windowBaseExchangePerHour", l: "Finestra base (/h)", min: 0.05, max: 3.0, step: 0.05 },
      { k: "windExchangeMultiplier", l: "Molt. vento", min: 0, max: 0.25, step: 0.01 },
      { k: "indoorThermalRate", l: "Velocità termica (/h)", min: 0.2, max: 5.0, step: 0.1 },
      { k: "shutterSolarFactor", l: "Fattore serranda sole", min: 0.2, max: 1.5, step: 0.05 },
      { k: "solarHeatingGainC", l: "Riscaldamento sole (°C)", min: 2, max: 25, step: 0.5 },
      { k: "directSunPlantHeatC", l: "Calore sole diretto (°C)", min: 0, max: 20, step: 0.5 },
      { k: "nightDraftCoolingC", l: "Corrente fredda notte/pioggia", min: 0, max: 15, step: 0.5 },
      { k: "baseWaterDrainPerHour", l: "Consumo acqua base (%/h)", min: 0.2, max: 3.0, step: 0.1 },
      { k: "tempWaterSensitivity", l: "Sensibilità caldo acqua", min: 0.01, max: 0.15, step: 0.005 },
      { k: "fanCoolingC", l: "Raffredd. Ventilatore (°C)", min: 1, max: 28, step: 0.5 },
      { k: "dewShadeCoolingC", l: "Raffresc. Rugiada (°C)", min: 0.5, max: 15, step: 0.5 },
      { k: "dewLensHeatingC", l: "Effetto Lente Rugiada (°C)", min: 1, max: 18, step: 0.5 },
      { k: "freezeThresholdC", l: "Soglia Gelo (°C)", min: -5, max: 14, step: 0.5 },
      { k: "coldThresholdC", l: "Soglia Freddo (°C)", min: 10, max: 20, step: 0.5 },
      { k: "warmThresholdC", l: "Soglia Caldo (°C)", min: 22, max: 30, step: 0.5 },
      { k: "heatThresholdC", l: "Soglia Fuoco (°C)", min: 26, max: 38, step: 0.5 },
      { k: "lowLightThreshold", l: "Soglia Buio (Sole %)", min: 5, max: 30, step: 1 },
      { k: "maxDarkHoursBeforeStress", l: "Ore di buio prima di stare male", min: 2, max: 48, step: 1 },
      { k: "minLightHoursNeeded", l: "Ore di luce per riprendersi", min: 1, max: 24, step: 0.5 },
      { k: "integratoriWaterPerHour", l: "Integratori acqua (%/h)", min: 0.1, max: 3.0, step: 0.1 },
      { k: "integratoriFertReduction", l: "Integratori -concime", min: 0.1, max: 0.9, step: 0.05 },
      { k: "freqStabilizeRate", l: "Stabilizz. Frequenze (/h)", min: 0.05, max: 1.5, step: 0.05 }
    ];

    body.innerHTML = `
      <div class="esub" style="text-align:left;margin:0 0 8px;">Stato di prova isolato: non altera la piantina reale o i tuoi risparmi.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);margin-bottom:8px;">
        <span style="display:inline-flex;align-items:center;gap:6px;font-size:.82rem;font-weight:900;color:#fff;">
          <span style="font-size:1.35rem;line-height:1;">${stressFace.emoji}</span>
          <span>${stInfo.label}</span>
        </span>
        <span style="font-size:.69rem;font-weight:800;color:${stressCol};">Stress: ${Math.round(s.stressLevel || 0)}% • Buio: ${(s.darkHours || 0).toFixed(1)}h/${maxDarkH}h</span>
      </div>
      <div class="gsim-bars">
        <div class="gsim-bar-row"><span class="gsim-bar-name">🌡️ Temp. Int.</span><div class="gsim-bar-track"><div class="gsim-bar-fill" style="width:${clamp(((s.internalTempC + 15) / 55) * 100, 0, 100)}%;background:${tempCol};"></div></div><span class="gsim-bar-val">${s.internalTempC.toFixed(1)}° (${fmtDeltaNum(dTemp, "°")})</span></div>
        <div class="gsim-bar-row"><span class="gsim-bar-name">💧 Acqua</span><div class="gsim-bar-track"><div class="gsim-bar-fill" style="width:${clamp(s.waterLevel, 0, 100)}%;background:#38bdf8;"></div></div><span class="gsim-bar-val">${s.waterLevel.toFixed(1)}% (${fmtDeltaNum(dWater, "%")})</span></div>
        <div class="gsim-bar-row"><span class="gsim-bar-name">☀️ Sole</span><div class="gsim-bar-track"><div class="gsim-bar-fill" style="width:${clamp(s.sunLevel, 0, 100)}%;background:#facc15;"></div></div><span class="gsim-bar-val">${s.sunLevel.toFixed(1)}% (${fmtDeltaNum(dSun, "%")})</span></div>
        <div class="gsim-bar-row"><span class="gsim-bar-name">🌾 Concime</span><div class="gsim-bar-track"><div class="gsim-bar-fill" style="width:${clamp(s.fertLevel, 0, 100)}%;background:#84cc16;"></div></div><span class="gsim-bar-val">${s.fertLevel.toFixed(1)}% (${fmtDeltaNum(dFert, "%")})</span></div>
        <div class="gsim-bar-row"><span class="gsim-bar-name">⚡ Energia</span><div class="gsim-bar-track"><div class="gsim-bar-fill" style="width:${clamp((s.energyLevel / 300) * 100, 0, 100)}%;background:#fb7185;"></div></div><span class="gsim-bar-val">${s.energyLevel.toFixed(1)}h (${fmtDeltaNum(dEnergy, "h")})</span></div>
        <div class="gsim-bar-row"><span class="gsim-bar-name">${stressFace.emoji} Stress</span><div class="gsim-bar-track"><div class="gsim-bar-fill" style="width:${clamp(s.stressLevel || 0, 0, 100)}%;background:${stressCol};"></div></div><span class="gsim-bar-val">${Math.round(s.stressLevel || 0)}%</span></div>
      </div>

      <div class="egrid" style="margin-bottom:8px;">
        <div class="ebox" style="padding:7px;"><div class="elbl">Tassi Orari Previsti</div><div style="font-size:.70rem;font-weight:800;color:#fff;line-height:1.45;">💧 ${fmtDeltaNum(m.netWaterPerHour, "%/h")}<br/>🌾 -${m.fertDrainPerHour.toFixed(2)}%/h • ⚡ -${m.energyDrainPerHour.toFixed(1)}h/h</div></div>
        <div class="ebox" style="padding:7px;"><div class="elbl">Stato &amp; Ricambio Aria</div><div style="font-size:.70rem;font-weight:800;color:var(--cyan);line-height:1.45;">${stInfo.label}<br/>🌬️ ${m.airExchangeRate.toFixed(2)}/h • Eq: ${m.tempEq.toFixed(1)}°C</div></div>
      </div>
      <div class="obs-branch-hint" style="text-align:left;font-size:.69rem;margin-bottom:9px;">
        <strong>Fattori attivi:</strong> ${preview.reasons.length ? preview.reasons.join(" • ") : "Condizioni neutre"}
      </div>

      <div class="gsim-time-row">
        <button type="button" class="mbtn2" data-gsimstep="1">+1h</button>
        <button type="button" class="mbtn2" data-gsimstep="6">+6h</button>
        <button type="button" class="mbtn2" data-gsimstep="12">+12h</button>
        <button type="button" class="mbtn2" data-gsimstep="24">+24h</button>
      </div>
      <div class="fgrid" style="margin-bottom:10px;">
        <button type="button" class="blux ${gBalSim.running ? "danger" : "green"}" id="btnGsimToggleRun" style="margin-top:0;padding:8px;font-size:.74rem;">${gBalSim.running ? "⏸️ Pausa Continua" : "▶️ Avvia Continua"}</button>
        <button type="button" class="blux" id="btnGsimResetSim" style="padding:8px;font-size:.74rem;">🔄 Azzera Sim.</button>
      </div>

      <div class="gsim-grid">
        <div class="gsim-box"><div class="gsim-lbl"><span>🌡️ Temp. Est.</span><strong>${gBalSim.env.externalTempC}°C</strong></div><input type="range" class="gsim-range" data-gsimenv="externalTempC" min="-20" max="45" step="1" value="${gBalSim.env.externalTempC}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>🏠 Temp. Int.</span><strong>${s.internalTempC.toFixed(1)}°C</strong></div><input type="range" class="gsim-range" data-gsimstate="internalTempC" min="-20" max="45" step="1" value="${s.internalTempC}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>💨 Vento</span><strong>${gBalSim.env.windSpeedKmh} km/h</strong></div><input type="range" class="gsim-range" data-gsimenv="windSpeedKmh" min="0" max="60" step="1" value="${gBalSim.env.windSpeedKmh}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>☀️ Sole Est.</span><strong>${gBalSim.env.solarIntensity}%</strong></div><input type="range" class="gsim-range" data-gsimenv="solarIntensity" min="0" max="100" step="5" value="${gBalSim.env.solarIntensity}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>☁️ Nuvole</span><strong>${gBalSim.env.cloudCover}%</strong></div><input type="range" class="gsim-range" data-gsimenv="cloudCover" min="0" max="100" step="5" value="${gBalSim.env.cloudCover}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>💧 Umidità</span><strong>${gBalSim.env.humidity}%</strong></div><input type="range" class="gsim-range" data-gsimenv="humidity" min="10" max="100" step="5" value="${gBalSim.env.humidity}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>🕒 Ora</span><strong>${gBalSim.env.hour}:00</strong></div><input type="range" class="gsim-range" data-gsimenv="hour" min="0" max="23" step="1" value="${gBalSim.env.hour}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>⚡ Energia</span><strong>${Math.round(s.energyLevel)}h</strong></div><input type="range" class="gsim-range" data-gsimstate="energyLevel" min="0" max="300" step="5" value="${s.energyLevel}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>💧 Acqua</span><strong>${Math.round(s.waterLevel)}%</strong></div><input type="range" class="gsim-range" data-gsimstate="waterLevel" min="0" max="150" step="2" value="${s.waterLevel}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>🌾 Concime</span><strong>${Math.round(s.fertLevel)}%</strong></div><input type="range" class="gsim-range" data-gsimstate="fertLevel" min="0" max="100" step="2" value="${s.fertLevel}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>🌑 Buio prima di stare male</span><strong>${maxDarkH}h</strong></div><input type="range" class="gsim-range" data-gsimcfg="maxDarkHoursBeforeStress" min="2" max="48" step="1" value="${maxDarkH}" /></div>
        <div class="gsim-box"><div class="gsim-lbl"><span>☀️ Luce per riprendersi</span><strong>${minLightH}h</strong></div><input type="range" class="gsim-range" data-gsimcfg="minLightHoursNeeded" min="1" max="24" step="0.5" value="${minLightH}" /></div>
      </div>

      <div class="gsim-box" style="margin-bottom:8px;">
        <div class="gsim-lbl" style="margin-bottom:4px;"><span>🪟 Apertura Finestra</span><strong>${gBalSim.ctrl.windowOpenPct}%</strong></div>
        <div class="gsim-step-pills">${stepBtns("win", gBalSim.ctrl.windowOpenPct)}</div>
      </div>
      <div class="gsim-box" style="margin-bottom:8px;">
        <div class="gsim-lbl" style="margin-bottom:4px;"><span>🎚️ Apertura Serranda</span><strong>${gBalSim.ctrl.shutterOpenPct}%</strong></div>
        <div class="gsim-step-pills">${stepBtns("shut", gBalSim.ctrl.shutterOpenPct)}</div>
      </div>

      <div class="gsim-boost-grid">
        <button type="button" class="mbtn2 ${gBalSim.boosts.elisir ? "active" : ""}" data-gsimboost="elisir">🧪 Elisir</button>
        <button type="button" class="mbtn2 ${gBalSim.boosts.integratori ? "active" : ""}" data-gsimboost="integratori">💊 Integratori</button>
        <button type="button" class="mbtn2 ${gBalSim.boosts.gramo ? "active" : ""}" data-gsimboost="gramo">🎵 Grammofono</button>
        <button type="button" class="mbtn2 ${gBalSim.boosts.fan ? "active" : ""}" data-gsimboost="fan">🌀 Ventilatore</button>
        <button type="button" class="mbtn2 ${gBalSim.boosts.dew ? "active" : ""}" data-gsimboost="dew">🍃 Rugiada</button>
        <button type="button" class="mbtn2 ${gBalSim.boosts.radio ? "active" : ""}" data-gsimboost="radio">📻 Frequenze</button>
      </div>

      <details class="gsim-coef-details">
        <summary>🎛️ Modifica Coefficienti Motore (Base Predefinita)</summary>
        <div class="fgrid" style="margin-top:8px;">
          ${coefMeta.map(c => `<div class="fld" style="margin-bottom:0;"><label>${c.l}</label><input type="number" data-gsimcoef="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${gBalSim.config[c.k]}" /></div>`).join("")}
        </div>
        <div class="fgrid" style="margin-top:9px;">
          <button type="button" class="mbtn2" id="btnGsimDefCoefs">↩️ Predefiniti</button>
          <button type="button" class="mbtn2 active" id="btnGsimApplyCoefs">✅ Applica al Gioco</button>
          <button type="button" class="mbtn2" id="btnGsimSavePreset">💾 Salva Test</button>
          <button type="button" class="mbtn2" id="btnGsimLoadPreset">📂 Carica Test</button>
        </div>
      </details>

      <button type="button" class="blux" id="btnGsimRunAllTests" style="margin-top:9px;padding:9px;font-size:.76rem;">🧪 Esegui Tutti i 14 Test Obbligatori</button>
      ${gBalSim.testResults ? `<div class="gsim-test-list">${gBalSim.testResults.map(t => `<div class="gsim-test-item"><strong>#${t.id} ${t.name}</strong><br/>Temp: <strong>${t.initial.internalTempC}° → ${t.final.internalTempC}°C</strong> • Acqua: <strong>${t.initial.waterLevel}% → ${t.final.waterLevel}%</strong> • Conc: ${t.final.fertLevel}% • En: ${t.final.energyLevel}h • Sole: ${t.final.sunLevel}%<br/><span style="color:var(--cyan);">${t.status}</span> — ${t.reasons.join("; ")}</div>`).join("")}</div>` : ""}`;

    body.querySelectorAll("[data-gsimstep]").forEach(b => b.onclick = () => stepGardenBalSim(Number(b.dataset.gsimstep)));
    body.querySelectorAll("[data-gsimwin]").forEach(b => b.onclick = () => { gBalSim.ctrl.windowOpenPct = Number(b.dataset.gsimwin); rGardenBalSimulator(); });
    body.querySelectorAll("[data-gsimshut]").forEach(b => b.onclick = () => { gBalSim.ctrl.shutterOpenPct = Number(b.dataset.gsimshut); rGardenBalSimulator(); });
    body.querySelectorAll("[data-gsimboost]").forEach(b => b.onclick = () => {
      const bk = b.dataset.gsimboost;
      gBalSim.boosts[bk] = !gBalSim.boosts[bk];
      if (bk === "integratori" && gBalSim.boosts.integratori) {
        gBalSim.state.waterLevel = Math.min(150, rD2(gBalSim.state.waterLevel + (gBalSim.config.integratoriActivationWater ?? 6)));
      }
      rGardenBalSimulator();
    });
    body.querySelectorAll("[data-gsimenv]").forEach(inp => inp.oninput = () => {
      const k = inp.dataset.gsimenv; gBalSim.env[k] = Number(inp.value);
      if (k === "hour") gBalSim.env.isNight = gBalSim.env.hour < 6 || gBalSim.env.hour >= 20;
      rGardenBalSimulator();
    });
    body.querySelectorAll("[data-gsimstate]").forEach(inp => inp.oninput = () => {
      gBalSim.state[inp.dataset.gsimstate] = Number(inp.value); rGardenBalSimulator();
    });
    body.querySelectorAll("[data-gsimcfg]").forEach(inp => inp.oninput = () => {
      gBalSim.config[inp.dataset.gsimcfg] = Number(inp.value);
      rGardenBalSimulator();
    });
    body.querySelectorAll("[data-gsimcoef]").forEach(inp => inp.onchange = () => {
      gBalSim.config[inp.dataset.gsimcoef] = Number(inp.value); rGardenBalSimulator();
    });

    onClick("btnGsimToggleRun", () => {
      gBalSim.running = !gBalSim.running;
      clearInterval(gBalSimTimer);
      if (gBalSim.running) gBalSimTimer = setInterval(() => stepGardenBalSim(0.25), 400);
      rGardenBalSimulator();
    });
    onClick("btnGsimResetSim", () => {
      clearInterval(gBalSimTimer);
      const keepCfg = gBalSim.config;
      gBalSim = makeDefaultBalSim();
      gBalSim.config = keepCfg;
      rGardenBalSimulator();
    });
    onClick("btnGsimDefCoefs", () => { gBalSim.config = ge.cloneConfig(); rGardenBalSimulator(); toast("↩️ Coefficienti predefiniti ripristinati!"); });
    onClick("btnGsimApplyCoefs", () => { st.gardenEngineConfig = ge.cloneConfig(gBalSim.config); save(); rGarden(); syncSandboxBtns(); toast("✅ Coefficienti applicati al Garden reale!"); });
    onClick("btnGsimSavePreset", () => {
      try { localStorage.setItem(SIM_PRESET_KEY, JSON.stringify({ env: gBalSim.env, ctrl: gBalSim.ctrl, boosts: gBalSim.boosts, config: gBalSim.config })); toast("💾 Configurazione test salvata!"); } catch (e) {}
    });
    onClick("btnGsimLoadPreset", () => {
      try {
        const raw = localStorage.getItem(SIM_PRESET_KEY);
        if (!raw) { toast("⚠️ Nessuna configurazione salvata!"); return; }
        const p = JSON.parse(raw);
        if (p.env) gBalSim.env = p.env;
        if (p.ctrl) gBalSim.ctrl = p.ctrl;
        if (p.boosts) gBalSim.boosts = p.boosts;
        if (p.config) gBalSim.config = ge.cloneConfig(p.config);
        rGardenBalSimulator(); toast("📂 Configurazione test caricata!");
      } catch (e) {}
    });
    onClick("btnGsimRunAllTests", () => {
      gBalSim.testResults = ge.runMandatoryScenarios(gBalSim.config);
      rGardenBalSimulator();
    });
  }
  onClick("hdrToggleGardenSim", () => {
    document.getElementById("gardenSimulatorCard")?.classList.toggle("collapsed");
    rGardenBalSimulator();
  });

  const TALISMAN_CHEST_TIERS = [
    { tier: 1, name: "Baule Piccolo", cap: 3, cost: 5, ico: "🧰" },
    { tier: 2, name: "Baule Medio", cap: 6, cost: 12, ico: "🧳" },
    { tier: 3, name: "Baule Grande", cap: 99, cost: 25, ico: "👑" }
  ];
  const TALISMAN_PERM_ITEMS = [
    { id: "scarf", name: "Sciarpa di lana", ico: "🧣", cost: 4, desc: "Protegge dal freddo leggero" },
    { id: "hat", name: "Cappellino parasole", ico: "👒", cost: 4, desc: "Protegge dal sole" },
    { id: "greenhouse", name: "Mini serra", ico: "🏡", cost: 10, desc: "Resistenza alle variazioni termiche" },
    { id: "umbrella", name: "Ombrellino", ico: "⛱️", cost: 5, desc: "Protegge dalla pioggia eccessiva" },
    { id: "ladybug", name: "Coccinella portafortuna", ico: "🐞", cost: 6, desc: "Decorazione portafortuna" },
    { id: "birdhouse", name: "Casetta uccellini", ico: "🐦", cost: 8, desc: "Decorazione nel Garden" }
  ];
  const TALISMAN_TEMP_ITEMS = [
    { id: "blanket", name: "Coperta termica", ico: "🔌", cost: 3, charges: 3, desc: "3 usi contro il freddo" },
    { id: "fan", name: "Ventilatore portatile", ico: "🌀", cost: 3, charges: 3, desc: "3 usi contro il caldo" },
    { id: "irrigator", name: "Irrigatore automatico", ico: "💧", cost: 4, charges: 3, desc: "3 giorni di umidità" }
  ];
  function ensureTalismanShop() {
    if (!st.talismanShop || typeof st.talismanShop !== "object") {
      st.talismanShop = { chestTier: 0, permItems: [], tempItems: {} };
    }
    if (!Array.isArray(st.talismanShop.permItems)) st.talismanShop.permItems = [];
    if (!st.talismanShop.tempItems || typeof st.talismanShop.tempItems !== "object") st.talismanShop.tempItems = {};
    return st.talismanShop;
  }
  function getTalismanChestCap(tier) {
    const t = TALISMAN_CHEST_TIERS.find(x => x.tier === tier);
    return t ? t.cap : 0;
  }
  function spendTalismans(cost) {
    const avail = getOxygenBreakdown().totalOxy;
    if (avail + 0.0001 < cost) { toast("⚠️ Talismani insufficienti!"); return false; }
    st.waterSpentByMode.customFree = rD2((Number(st.waterSpentByMode.customFree) || 0) + cost);
    recalcCustomWaterBalances();
    return true;
  }
  function renderVivaioTalismanShop() {
    const shop = ensureTalismanShop();
    const tier = Number(shop.chestTier || 0);
    const maxCap = getTalismanChestCap(tier);
    const usedSlots = shop.permItems.length + Object.values(shop.tempItems).filter(v => v > 0).length;
    setTxt("vivaioChestCapPill", tier === 0 ? "🪵 Nessun Baule" : `🧰 Baule Lv.${tier} (${usedSlots}/${maxCap >= 99 ? "∞" : maxCap})`);

    const chestBox = document.getElementById("vivaioChestBox");
    if (chestBox) {
      const nextTier = TALISMAN_CHEST_TIERS.find(x => x.tier === tier + 1);
      if (nextTier) {
        chestBox.innerHTML = `<button type="button" class="blux" id="btnBuyChestTier" style="width:100%;">${nextTier.ico} ${tier === 0 ? "Acquista" : "Potenzia a"} ${nextTier.name} (${nextTier.cap >= 99 ? "Tutti gli oggetti" : `max ${nextTier.cap} oggetti`}) • 🌀 ${nextTier.cost} Tal</button>`;
        document.getElementById("btnBuyChestTier").onclick = () => {
          if (!spendTalismans(nextTier.cost)) return;
          shop.chestTier = nextTier.tier;
          save(); renderAll(); toast(`🧰 ${nextTier.name} sbloccato!`);
        };
      } else {
        chestBox.innerHTML = `<div class="esub" style="color:var(--green);margin:0;">👑 Baule Grande attivo: puoi custodire tutti gli oggetti!</div>`;
      }
    }

    const permGrid = document.getElementById("vivaioPermShopGrid");
    if (permGrid) {
      permGrid.innerHTML = TALISMAN_PERM_ITEMS.map(it => {
        const owned = shop.permItems.includes(it.id);
        const needChest = tier === 0;
        const fullChest = !owned && usedSlots >= maxCap;
        const lbl = owned ? "✅ Nel Garden" : (needChest ? "🔒 Devi acquistare il baule" : (fullChest ? "🔒 Potenzia il baule" : `🌀 ${it.cost} Tal`));
        return `<button type="button" class="mbtn2 ${owned ? "active" : ""}" data-buyperm="${it.id}" ${(owned || needChest || fullChest) ? "disabled" : ""} style="text-align:left;padding:8px 10px;display:flex;flex-direction:column;gap:2px;">
          <strong>${it.ico} ${it.name}</strong>
          <small style="font-size:.66rem;opacity:.8;">${it.desc}</small>
          <small style="font-size:.68rem;color:${owned ? "var(--green)" : "var(--gold2)"};">${lbl}</small>
        </button>`;
      }).join("");
      permGrid.querySelectorAll("[data-buyperm]").forEach(btn => {
        btn.onclick = () => {
          const it = TALISMAN_PERM_ITEMS.find(x => x.id === btn.dataset.buyperm);
          if (!it || shop.permItems.includes(it.id) || tier === 0 || usedSlots >= maxCap) return;
          if (!spendTalismans(it.cost)) return;
          shop.permItems.push(it.id);
          save(); renderAll(); toast(`${it.ico} ${it.name} aggiunto al Garden!`);
        };
      });
    }

    const tempGrid = document.getElementById("vivaioTempShopGrid");
    if (tempGrid) {
      tempGrid.innerHTML = TALISMAN_TEMP_ITEMS.map(it => {
        const chg = Number(shop.tempItems[it.id] || 0);
        const needChest = tier === 0;
        const fullChest = chg <= 0 && usedSlots >= maxCap;
        const lbl = needChest ? "🔒 Devi acquistare il baule" : (fullChest ? "🔒 Potenzia il baule" : `🌀 ${it.cost} Tal (+${it.charges} usi)`);
        return `<button type="button" class="mbtn2 ${chg > 0 ? "active" : ""}" data-buytemp="${it.id}" ${(needChest || fullChest) ? "disabled" : ""} style="text-align:left;padding:8px 10px;display:flex;flex-direction:column;gap:2px;">
          <strong>${it.ico} ${it.name} ${chg > 0 ? `(${chg} usi)` : ""}</strong>
          <small style="font-size:.66rem;opacity:.8;">${it.desc}</small>
          <small style="font-size:.68rem;color:var(--gold2);">${lbl}</small>
        </button>`;
      }).join("");
      tempGrid.querySelectorAll("[data-buytemp]").forEach(btn => {
        btn.onclick = () => {
          const it = TALISMAN_TEMP_ITEMS.find(x => x.id === btn.dataset.buytemp);
          if (!it || tier === 0 || (Number(shop.tempItems[it.id] || 0) <= 0 && usedSlots >= maxCap)) return;
          if (!spendTalismans(it.cost)) return;
          shop.tempItems[it.id] = Number(shop.tempItems[it.id] || 0) + it.charges;
          save(); renderAll(); toast(`${it.ico} ${it.name} ricaricato (+${it.charges} usi)!`);
        };
      });
    }
  }

  function rVivaio() {
    if (st.activeTab !== "view-vivaio") return;
    const curMode = st.gardenWaterCurrency === "oxygen" ? "oxygen" : "euro";
    const wInfo = getWaterCostAndDelta(curMode), wCostTxt = curMode === "oxygen" ? `${fmtMin(wInfo.cost)} Tal` : fE(wInfo.cost);
    const whW = Math.round(st.warehouse?.water || 0), whF = Math.round(st.warehouse?.fert || 0);
    setTxt("vivaioStockPill", `🪵 Acqua: ${whW}% • Concime: ${whF}%`);
    setTxt("vivaioWaterCostLbl", `+${wInfo.delta}% • ${wCostTxt}`);
    setTxt("vivaioFertCostLbl", "+35% • 10 Z̸");
    setHtml("vivaioZChip", fZ(st.vaultEarningsTotal));
    updateRoomChips();
    document.querySelectorAll("#vivaioCurrencyPills .wep").forEach(b => b.classList.toggle("active", b.dataset.wcur === curMode));
    window.PiggyScenes?.drawVivaio("vivaioSceneSvg", wCostTxt, "10 Z̸", whW, whF);
    renderVivaioTalismanShop();
  }

  function rMagazzino() {
    if (st.activeTab !== "view-magazzino") return;
    const whW = Math.round(st.warehouse?.water || 0), whF = Math.round(st.warehouse?.fert || 0);
    setTxt("magazzinoCapPill", `💧 ${whW}% • 🌾 ${whF}%`);
    setTxt("whWaterVal", `${whW}%`);
    setTxt("whWaterSub", `${Math.ceil(whW / 30)} taniche pronte`);
    setTxt("whFertVal", `${whF}%`);
    setTxt("whFertSub", `${Math.ceil(whF / 35)} sacchi pronti`);
    window.PiggyScenes?.drawMagazzino("magazzinoSceneSvg", whW, whF);
  }

  window.vivaioBuyWater = () => {
    const curMode = st.gardenWaterCurrency === "oxygen" ? "oxygen" : "euro", wInfo = getWaterCostAndDelta(curMode);
    if (curMode === "euro") {
      if (getTotalEuroSpendable() < wInfo.cost) { toast("⚠️ Saldo Euro insufficiente!"); return; }
      askConfirm("💧 Compra Bidone Acqua", `Acquistare <strong>+${wInfo.delta}% d'Acqua</strong> a <strong>${fE(wInfo.cost)}</strong>?`, () => {
        let rem = wInfo.cost;
        for (const m of getBadHabits()) {
          if (rem <= 0.00001 || !isEuroMode(m)) continue;
          const bk = getBalKey(m), bal = Number(st.balances?.[bk] || 0);
          if (bal > 0) {
            const take = Math.min(bal, rem);
            st.balances[bk] = rD4(Math.max(0, bal - take));
            st.waterSpentByMode[bk] = rD4((st.waterSpentByMode[bk] || 0) + take);
            rem = rD4(rem - take);
          }
        }
        st.waterPurchased = rD4((st.waterPurchased || 0) + wInfo.cost);
        st.warehouse.water = Math.min(360, Math.round((st.warehouse.water || 0) + wInfo.delta));
        st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "💧", label: "Acquisto Acqua (Euro)", amountText: `-${fE(wInfo.cost)}` });
        save(); renderAll(); toast("💧 Bidone messo in Magazzino!");
      }, "💧");
    } else {
      if (getOxygenBreakdown().totalOxy < wInfo.cost) { toast("⚠️ Saldo Oxygen insufficiente!"); return; }
      askConfirm("💧 Compra Bidone Acqua", `Acquistare <strong>+${wInfo.delta}% d'Acqua</strong> a <strong>${fmtMin(wInfo.cost)} Oxy</strong>?`, () => {
        let remOxy = wInfo.cost;
        for (const ch of getEnabledCustomHabits()) {
          if (remOxy <= 0.0001) break;
          const bal = Number(ch.balance || 0);
          if (bal > 0) {
            const take = Math.min(bal, remOxy);
            ch.balance = rD2(Math.max(0, bal - take));
            ch.waterSpent = rD2((ch.waterSpent || 0) + take);
            remOxy = rD2(remOxy - take);
          }
        }
        st.warehouse.water = Math.min(360, Math.round((st.warehouse.water || 0) + wInfo.delta));
        st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "💧", label: "Acquisto Acqua (Oxygen)", amountText: `-${fmtMin(wInfo.cost)} Oxy` });
        save(); renderAll(); toast("💧 Bidone messo in Magazzino!");
      }, "💧");
    }
  };

  window.vivaioBuyFert = () => {
    if (st.vaultEarningsTotal < 10) { toast("⚠️ Servono 10 Z̸!"); return; }
    askConfirm("🌾 Compra Sacco Concime", "Acquistare <strong>+35% di Concime</strong> a <strong>10 Z̸</strong>?", () => {
      st.vaultEarningsTotal = rD2(st.vaultEarningsTotal - 10);
      st.fertPurchased = rD2((st.fertPurchased || 0) + 10);
      st.warehouse.fert = Math.min(350, Math.round((st.warehouse.fert || 0) + 35));
      st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "🌾", label: "Acquisto Concime", amountText: "-10 Z̸" });
      save(); renderAll(); toast("🌾 Sacco messo in Magazzino!");
    }, "🌾");
  };
  onClick("btnVivaioBuyWater", window.vivaioBuyWater);
  onClick("btnVivaioBuyFert", window.vivaioBuyFert);
  window.goTab = id => swTab(id);

  function rPotions() {
    const nw = Date.now(), p = st.plant.potions || {}, capMap = st.plant.potionCapMs || {}, inv = st.plant.boostInventory || {};
    const noEnergy = st.plant.seedPurchased && (Number(st.plant.energyLevel) || 0) <= 0;
    const hasMinutes = (Number(st.gardenAccessUntil || 0) - nw) > 0;
    [
      { id: "potCardWater", t: "potWaterTime", b: "potWaterBar", s: "potWaterStock", tp: "water", end: p.waterEnd, endKey: "waterEnd", elec: false },
      { id: "potCardGum", t: "potGumTime", b: "potGumBar", s: "potGumStock", tp: "gum", end: p.gumEnd, endKey: "gumEnd", elec: false },
      { id: "potCardWalk", t: "potWalkTime", b: "potWalkBar", s: "potWalkStock", tp: "walk", end: p.walkEnd, endKey: "walkEnd", elec: true },
      { id: "potCardSun", t: "potSunTime", b: "potSunBar", s: "potSunStock", tp: "care", end: p.sunEnd, endKey: "sunEnd", elec: true },
      { id: "potCardMem", t: "potMemTime", b: "potMemBar", s: "potMemStock", tp: "mem", end: p.memEnd, endKey: "memEnd", elec: false },
      { id: "potCardRadio", t: "potRadioTime", b: "potRadioBar", s: "potRadioStock", tp: "radio", end: p.radioEnd, endKey: "radioEnd", elec: true }
    ].forEach(c => {
      const rem = Math.max(0, (c.end || 0) - nw), isActive = rem > 0 && !(c.elec && noEnergy), stock = Number(inv[c.tp] || 0);
      const capMs = Math.max(3600000, Number(capMap[c.endKey] || 3600000));
      setTxt(c.t, (c.elec && noEnergy && rem > 0) ? "⛔ No Energia" : fmtD(rem));
      setTxt(c.s, BOOST_DEF[c.tp].unit(stock));
      const barEl = document.getElementById(c.b);
      if (barEl) barEl.style.width = ((c.elec && noEnergy) ? 0 : Math.min(100, (rem / capMs) * 100)) + "%";
      const cardEl = document.getElementById(c.id);
      if (cardEl) {
        cardEl.classList.toggle("has-stock", stock > 0);
        cardEl.classList.toggle("boost-running", isActive);
        cardEl.classList.toggle("power-off", c.elec && noEnergy);
        cardEl.classList.toggle("boost-inactive-locked", !hasMinutes && !isActive);
      }
    });
  }
  [["potCardWater", "water"], ["potCardGum", "gum"], ["potCardWalk", "walk"], ["potCardSun", "care"], ["potCardMem", "mem"], ["potCardRadio", "radio"], ["uvLampPill", "tv"]].forEach(([id, tp]) => onClick(id, () => activateBoostFromInventory(tp)));

  let bodySim = { days: null, fitOverride: null, zenOverride: null, smokeOverride: null, soberOverride: null };
  let bodyViewContext = "castle";
  let organLightPreview = false;
  let globalLightPreview = false;
  let selectedLighthouseStage = 0;

  function computeFitnessBurnToday() {
    const dk = st.currentDayKey, sched = isScheduledDay("fitness", dk), doneMin = Math.max(0, Number(st.modeToday?.fitness || 0));
    const planMin = Number(getWeekProgram("fitness", dk).minutes || 45), mins = doneMin > 0 ? doneMin : (sched ? planMin : 0);
    const weight = Math.max(35, Number(st.config?.food?.weightKg || 72));
    return { kcal: Math.round(mins * 7.2 * (weight / 70)), mins, doneMin, isDone: doneMin > 0, isPlanned: sched };
  }

  function computeBiologicalModel(m = st.activeMode || "smoke", scope = "full", opts = {}) {
    const dk = st.currentDayKey, hist = Array.isArray(st.dailyHistory) ? st.dailyHistory : [], now = Date.now();
    const isObsOnly = scope === "obs";
    const allowSim = !isObsOnly && !opts.ignoreSim;
    const isSim = allowSim && bodySim.days !== null;
    const chalTs = isObsOnly ? 0 : getChalStart(m), chalH = chalTs > 0 ? Math.max(0, (now - chalTs) / 3600000) : 0;
    const quitStr = (!isObsOnly && m === "smoke") ? String(st.config?.smokeQuitDate || "").trim() : "";
    const quitMs = quitStr ? new Date(quitStr + "T00:00:00").getTime() : 0;
    const quitDateH = (quitMs > 0 && quitMs <= now) ? (now - quitMs) / 3600000 : 0;
    const abstHours = isObsOnly ? 0 : (isSim ? Math.max(0, bodySim.days * 24) : (m === "smoke" ? Math.max(chalH, quitDateH) : chalH));

    let fitMin14 = hist.slice(-14).reduce((a, d) => a + Math.max(0, Number(d.fitness || 0)), 0) + Math.max(0, Number(st.modeToday?.fitness || 0));
    let zenMin14 = hist.slice(-14).reduce((a, d) => a + Math.max(0, Number(d.zen || 0)), 0) + Math.max(0, Number(st.modeToday?.zen || 0));
    if (allowSim && bodySim.fitOverride === true) fitMin14 = Math.max(fitMin14, 360);
    if (allowSim && bodySim.zenOverride === true) zenMin14 = Math.max(zenMin14, 180);
    const fitPlan = getWeekProgram("fitness", dk), zenPlan = getWeekProgram("zen", dk);
    const fitPlan14 = Math.max(120, Number(fitPlan.minutes || 45) * Math.max(1, Number(fitPlan.sessions || 3)) * 2);
    const zenPlan14 = Math.max(60, Number(zenPlan.minutes || 20) * Math.max(1, Number(zenPlan.sessions || 3)) * 2);
    const fitBoostMax = clamp(fitMin14 / fitPlan14, 0, 1), zenBoostMax = clamp(zenMin14 / zenPlan14, 0, 1);

    let smokeActiveHurt = isBadHabitActive("smoke") && !(getChalStart("smoke") > 0 || (st.config?.smokeQuitDate && new Date(st.config.smokeQuitDate + "T00:00:00").getTime() <= now));
    let soberActiveHurt = isBadHabitActive("sober") && getChalStart("sober") <= 0;
    if (allowSim && bodySim.smokeOverride !== null) smokeActiveHurt = bodySim.smokeOverride;
    if (allowSim && bodySim.soberOverride !== null) soberActiveHurt = bodySim.soberOverride;
    if (isSim && m === "smoke" && bodySim.days > 0) smokeActiveHurt = false;
    if (isSim && m === "sober" && bodySim.days > 0) soberActiveHurt = false;

    const smokePen = smokeActiveHurt ? clamp(((st.config?.avgDailyCigs || 12) * Math.max(1, st.config?.smokeYears || 10)) / 180, 0.2, 1) * 6.0 : 0;
    const soberPen = soberActiveHurt ? clamp(((st.config?.alcohol?.avgMonthlyDrinks || 8) * Math.max(1, st.config?.alcohol?.years || 5)) / 90, 0.2, 1) * 5.0 : 0;
    const fitBurn = computeFitnessBurnToday();

    const recoveryCurveLong = (h, floorPct, fitPlusZen = 0, yearsToFull = 15) => {
      const years = h / (24 * 365);
      const fast1y = clamp(Math.log1p(years * 18) / Math.log1p(18), 0, 1) * 0.48;
      const mid5y = clamp(years / 5, 0, 1) * 0.24;
      const longTail = clamp(years / yearsToFull, 0, 1) * 0.28;
      const progress = clamp(fast1y + mid5y + longTail, 0, 1);
      const baseFloor = Math.max(floorPct, 50);
      return clamp(baseFloor + (96 - baseFloor) * progress + fitPlusZen, floorPct, 100);
    };

    const recoveryCurveStd = (h, floorPct, fitPlusZen = 0) => {
      const days = h / 24;
      const curve1y = clamp(Math.log1p(days * 1.35) / Math.log1p(360 * 1.35), 0, 1);
      const multiYear = days > 365 ? clamp((days - 365) / (365 * 4), 0, 1) * 6.5 : 0;
      return clamp(floorPct + (92.5 - floorPct) * curve1y + fitPlusZen + multiYear, floorPct, 100);
    };

    const chips = [], cross = [];
    let phase1Floor = 25, pct = 25, stat1L = "Carico", stat1V = "--", stat2L = "Recupero", stat2V = "--";
    let organTit = "🧬 Organo", organSub = "", desc = "", milestones = [], clinHtml = "";
    let curStomachScale = 1.0, targetStomachScale = 1.0, participates = true;

    if (m === "smoke") {
      const rawCigs = st.config?.avgDailyCigs;
      if (rawCigs === null || rawCigs === undefined || Number.isNaN(Number(rawCigs))) participates = false;
      const cigs = Math.max(0, Number(rawCigs ?? 12)), yrs = Math.max(0, Number(st.config?.smokeYears ?? 10)), py = rD2((cigs / 20) * yrs);
      const sc = st.config?.smokeClinical || {}, age = Number(sc.age || 0), cough = sc.cough || "none", breath = sc.breath || "none";
      const coughPen = cough === "freq" ? 5.0 : (cough === "mild" ? 2.2 : 0), breathPen = breath === "freq" ? 5.5 : (breath === "mild" ? 2.5 : 0);
      const agePen = age > 45 ? Math.min(5, (age - 45) * 0.16) : 0;
      const clinPen = (sc.fev1Pct && sc.fev1Pct < 80 ? (80 - sc.fev1Pct) * 0.18 : 0) + (sc.spo2Pct && sc.spo2Pct < 95 ? (95 - sc.spo2Pct) * 1.2 : 0);
      const rec7 = hist.slice(-7).concat([{ smoked: st.modeToday.smoke || 0 }]), avgRec = rec7.reduce((a, d) => a + Number(d.smoked || 0), 0) / Math.max(1, rec7.length);
      const redRatio = cigs > 0 ? clamp((cigs - avgRec) / cigs, 0, 1) : 0;
      const redBonus = Math.pow(redRatio, 0.78) * 7.8;
      const fitB = fitBoostMax * 4.2, zenB = zenBoostMax * 3.2;

      const baseOrg = clamp(34.5 - py * 1.05 - yrs * 0.42 - coughPen - breathPen - agePen - clinPen, 5, 38);
      phase1Floor = clamp(baseOrg + redBonus + fitB + zenB - soberPen * 0.55, 4, 49.5);
      const yearsTarget = py >= 15 ? 15 : 10;
      pct = (!isObsOnly && abstHours > 0) ? recoveryCurveLong(abstHours, phase1Floor, fitB * 0.65 + zenB * 0.65, yearsTarget) : phase1Floor;

      chips.push({ t: `🚬 ${py.toFixed(1)} Pack-Years`, cls: "neg" });
      if (redBonus > 0.3 && (isObsOnly || abstHours <= 0)) chips.push({ t: `📉 Riduzione +${redBonus.toFixed(1)}%`, cls: "pos" });
      if (fitB > 0.2) chips.push({ t: `💪 Fitness +${fitB.toFixed(1)}%`, cls: "pos" });
      if (zenB > 0.2) chips.push({ t: `🧘 Yoga/Zen +${zenB.toFixed(1)}%`, cls: "cyan" });
      if (soberPen > 0.4) chips.push({ t: `🍷 Alcol -${(soberPen * 0.55).toFixed(1)}%`, cls: "warn" });
      chips.push(isObsOnly ? { t: "🔭 Solo Riduzione (Max 50%)", cls: "warn" } : (abstHours <= 0 ? { t: "🔒 Tetto 50% (BMJ 2018)", cls: "warn" } : { t: `⏱️ Orizzonte: ${yearsTarget} anni`, cls: "cyan" }));

      if (fitB > 0.2) cross.push({ pos: true, txt: `💪 Fitness (${Math.round(fitMin14)}m/14gg): migliora VO₂ muscolare e tolleranza allo sforzo (+${fitB.toFixed(1)}%), ma non elimina il catrame finché si fuma.` });
      if (zenB > 0.2) cross.push({ pos: true, txt: `🧘 Zen/4-7-8 (${Math.round(zenMin14)}m/14gg): migliora ventilazione diaframmatica e riduce cortisolo (+${zenB.toFixed(1)}%).` });
      if (soberPen > 0.4) cross.push({ pos: false, txt: "🍷 Alcol attivo: aumenta lo stress ossidativo e frena la clearance mucociliare." });

      const dClean = Math.floor(abstHours / 24), yrsClean = (abstHours / (24 * 365));
      organTit = "🫁 Radiografia Polmoni & Bronchi";
      organSub = `${py.toFixed(1)} Pack-Years • ${!isObsOnly && abstHours > 0 ? (yrsClean >= 1 ? `${yrsClean.toFixed(1).replace(".", ",")} anni puliti` : `${dClean}g senza fumo`) : "Solo Riduzione (0–50%)"}`;
      stat1L = "Pack-Years (Reale)"; stat1V = `${py.toFixed(1)} PY`;
      stat2L = sc.spo2Pct ? "SpO₂ Reale" : "Cessazione"; stat2V = sc.spo2Pct ? `${sc.spo2Pct}%` : (!isObsOnly && abstHours > 0 ? (yrsClean >= 1 ? `${yrsClean.toFixed(1)} anni` : `${dClean} gg`) : (isObsOnly ? "Solo Riduzione" : "Non cessato"));
      desc = isObsOnly
        ? "Osservatorio (0–50%): valuta esclusivamente i progressi di riduzione, Fitness e Zen. Finché non smetti del tutto resti bloccato sotto il 50% (BMJ 2018)."
        : "Castello (0–100%): elabora sia riduzione sia cessazione completa. 1 anno dimezza il rischio coronarico; 10–15 anni completano la rigenerazione tissutale.";
      const fevTxt = sc.fev1Pct ? `FEV₁ ${sc.fev1Pct}%` : "Non inserito", fvcTxt = sc.fvcPct ? `FVC ${sc.fvcPct}%` : "--", spoTxt = sc.spo2Pct ? `${sc.spo2Pct}%` : "Non misurato";
      clinHtml = `<div class="sci-box"><div class="sci-box-hdr"><span>🧪 Parametri Clinici &amp; Fonti</span><span>OMS • CDC • BMJ 2018</span></div><div class="sci-kv-row"><span>Esposizione cumulativa</span><strong>${py.toFixed(1)} Pack-Years</strong></div><div class="sci-kv-row"><span>Spirometria (FEV₁ / FVC)</span><strong>${fevTxt} / ${fvcTxt}</strong></div><div class="sci-kv-row"><span>Ossigenazione (SpO₂)</span><strong>${spoTxt}</strong></div><p class="sci-note">La pulizia completa richiede 10–15 anni senza fumo (in base ai Pack-Years).</p></div>`;
      milestones = [
        { l: "0–50% (Riduzione)", t: "Meno CO &amp; Fatica", ok: redRatio >= 0.25 || fitB >= 1.5, src: "BMJ 2018", d: "Meno sigarette e più sport aumentano il fiato, ma il rischio vascolare resta fino a 0 sigarette." },
        { l: "8–72 Ore", t: "Normalizzazione CO &amp; Bronchi", ok: !isObsOnly && abstHours >= 48, src: "OMS / CDC", d: "CO azzerato e flusso bronchiale migliorato." },
        { l: "1–9 Mesi", t: "Ricrescita Ciglia Respiratorie", ok: !isObsOnly && abstHours >= 30 * 24, src: "OMS / ISS", d: "Le ciglia polmonari ricrescono espellendo muco e residui." },
        { l: "1–5 Anni", t: "Rischio Coronarico Dimezzato", ok: !isObsOnly && abstHours >= 365 * 24, src: "CDC / AHA", d: "A 1 anno rischio cardiaco -50%; a 5 anni rischio ictus quasi azzerato." },
        { l: `${yearsTarget} Anni`, t: "Rigenerazione Completa (100%)", ok: !isObsOnly && abstHours >= yearsTarget * 365 * 24, src: "Framingham", d: `Dopo ${yearsTarget} anni il tessuto polmonare raggiunge la massima pulizia.` }
      ];
    } else if (m === "sober") {
      const rawDr = st.config?.alcohol?.avgMonthlyDrinks;
      if (rawDr === null || rawDr === undefined || Number.isNaN(Number(rawDr))) participates = false;
      const yrs = Math.max(0, Number(st.config?.alcohol?.years ?? 5)), avgM = Math.max(0, Number(rawDr ?? 8));
      const bPen = st.config?.alcohol?.binge === "freq" ? 6 : (st.config?.alcohol?.binge === "mild" ? 2.8 : 0);
      const sPen = st.config?.alcohol?.sleep === "poor" ? 4.5 : (st.config?.alcohol?.sleep === "mid" ? 2 : 0);
      const wDr = getSoberWeekTotal(dk), wLim = Math.max(1, Number(getWeekProgram("sober", dk).limit || 2));
      const redB = clamp((1 - wDr / (wLim + 2)) * 7, 0, 7);
      const fitB = fitBoostMax * 2.2, zenB = zenBoostMax * 2.0;
      phase1Floor = clamp(36 - (avgM * Math.max(1, yrs)) / 6.5 - bPen - sPen + redB + fitB + zenB - smokePen * 0.4, 5, 49.5);
      if (!isObsOnly && abstHours > 0) {
        const yrsClean = abstHours / (24 * 365);
        const steatosisP = clamp(yrsClean / 1.0, 0, 1) * 0.50;
        const fibrosisP = yrsClean > 1 ? clamp((yrsClean - 1) / 4.0, 0, 1) * 0.36 : 0;
        const cellularP = yrsClean > 5 ? clamp((yrsClean - 5) / 5.0, 0, 1) * 0.14 : 0;
        const baseF = Math.max(phase1Floor, 50);
        pct = clamp(baseF + (96 - baseF) * clamp(steatosisP + fibrosisP + cellularP, 0, 1) + (fitB + zenB) * 0.65, phase1Floor, 100);
      } else pct = phase1Floor;

      const yrsC = abstHours / (24 * 365);
      chips.push({ t: `🍷 ${avgM} dr/m • ${yrs}a`, cls: "neg" });
      if (fitB > 0.2) chips.push({ t: `💪 Sport +${fitB.toFixed(1)}%`, cls: "pos" });
      if (zenB > 0.2) chips.push({ t: `🧘 Zen +${zenB.toFixed(1)}%`, cls: "cyan" });
      if (smokePen > 0.3) chips.push({ t: `🚬 Fumo -${(smokePen * 0.4).toFixed(1)}%`, cls: "neg" });
      chips.push(isObsOnly ? { t: "🔭 Solo Riduzione (Max 50%)", cls: "warn" } : (abstHours <= 0 ? { t: "🔒 Tetto 50% (Consumo attivo)", cls: "warn" } : { t: yrsC >= 5 ? "✨ Elasticità &amp; Protezione (5–10a)" : (yrsC >= 1 ? "🔍 Rimodellamento Fibrosi (2–5a)" : "⏳ Smaltimento Steatosi (0–1a)"), cls: "cyan" }));
      if (fitB > 0.2) cross.push({ pos: true, txt: "💪 Fitness (supporto): aiuta a smaltire il grasso epatico (steatosi), ma la chiave per il fegato resta ridurre l'alcol." });
      if (zenB > 0.2) cross.push({ pos: true, txt: "🧘 Zen (supporto): riduce cortisolo e voglia serale migliorando il sonno." });
      if (smokePen > 0.3) cross.push({ pos: false, txt: "🚬 Fumo attivo: aumenta lo stress ossidativo epatico." });

      organTit = "🩸 Fegato (Esterno &amp; Sezione Interna)";
      organSub = !isObsOnly && abstHours > 0 ? (yrsC >= 1 ? `${yrsC.toFixed(1).replace(".", ",")} anni senza alcol` : `${Math.floor(abstHours / 24)}g senza alcol`) : "Solo Riduzione (0–50%)";
      stat1L = "Steatosi (Esterno)"; stat1V = `${!isObsOnly && yrsC >= 1 ? "Pulito (92%+)" : `${Math.min(90, Math.round(pct * 1.15))}%`}`;
      stat2L = "Fibrosi &amp; Elasticità"; stat2V = `${!isObsOnly && yrsC >= 5 ? "95–100%" : (!isObsOnly && yrsC >= 1 ? `Metà (${Math.round(50 + ((yrsC - 1) / 4) * 40)}%)` : `${Math.round(pct * 0.65)}%`)}`;
      desc = "Verità Clinica Fegato: a 1 anno smaltisce il grasso e normalizza AST/ALT/GGT, ma dentro la fibrosi è solo a metà! La sezione interna mostra il riassorbimento cicatriziale (2–5 anni) e la protezione cellulare a 10 anni.";
      clinHtml = `<div class="sci-box"><div class="sci-box-hdr"><span>🧬 Fegato • Esterno vs Tessuto Interno</span><span>EASL • Epatologia</span></div><div class="sci-kv-row"><span>1 Anno (Esterno / Esami)</span><strong>Grasso smaltito, transaminasi normali</strong></div><div class="sci-kv-row"><span>2–5 Anni (Interno)</span><strong>Riassorbimento fibrosi &amp; piena elasticità</strong></div><div class="sci-kv-row"><span>5–10 Anni (Lungo termine)</span><strong>Protezione cellulare e ringiovanimento biologico</strong></div></div>`;
      milestones = [
        { l: "Fase 0–50%", t: "Calo Carico Epatico", ok: wDr <= wLim, src: "Epatologia", d: "Meno alcol limita i picchi di acetaldeide." },
        { l: "1 Anno (365g)", t: "Steatosi &amp; AST/ALT Normali", ok: !isObsOnly && abstHours >= 365 * 24, src: "NHS / EASL", d: "Grasso smaltito ed esami normali, ma dentro la rigenerazione è a metà!" },
        { l: "2–5 Anni", t: "Riassorbimento Fibrosi &amp; Elasticità", ok: !isObsOnly && abstHours >= 2 * 365 * 24, src: "Clinica", d: "Il tessuto cicatriziale viene riassorbito recuperando piena elasticità." },
        { l: "10 Anni", t: "Protezione Cellulare Completa", ok: !isObsOnly && abstHours >= 10 * 365 * 24, src: "OMS", d: "Fegato biologicamente giovane e protetto." }
      ];
    } else if (m === "food") {
      if (!st.config?.food?.heightCm || !st.config?.food?.weightKg || !st.config?.food?.age) participates = false;
      const hCm = Math.max(100, Number(st.config?.food?.heightCm || 175)), wKg = Math.max(30, Number(st.config?.food?.weightKg || 72));
      const age = Math.max(14, Number(st.config?.food?.age || 30)), sex = st.config?.food?.sex || "M";
      const bmi = wKg / Math.pow(hCm / 100, 2), bmr = 10 * wKg + 6.25 * hCm - 5 * age + (sex === "M" ? 5 : -161);
      const pal = st.config?.food?.activity === "act" ? 1.65 : (st.config?.food?.activity === "mod" ? 1.45 : 1.25);
      const tdee = Math.round(bmr * pal + fitBurn.kcal), waist = Number(st.config?.food?.waistCm || 0), whtr = waist > 0 ? waist / hCm : 0;
      const whtrPen = whtr > 0.50 ? (whtr - 0.50) * 38 : 0, actB = st.config?.food?.activity === "act" ? 4.5 : (st.config?.food?.activity === "mod" ? 2 : 0);
      const bmiPen = bmi < 18.5 ? (18.5 - bmi) * 3.5 : (bmi > 24.9 ? (bmi - 24.9) * 2.9 : 0);
      const fitB = fitBoostMax * 5.2, zenB = zenBoostMax * 3.0;
      const dispTgFood = getDispTarget("food"), todayK = Number(st.modeToday?.food || 0);
      const recentFoodDays = hist.slice(-7).filter(x => Number(x.food || 0) > 0).map(x => Number(x.food));
      if (todayK > 0) recentFoodDays.push(todayK);
      let adhBonus = 0;
      if (recentFoodDays.length > 0) {
        const okCount = recentFoodDays.filter(kv => kv <= dispTgFood * 1.05).length;
        adhBonus = (okCount / recentFoodDays.length) * 6.0;
      }
      phase1Floor = clamp(35 - bmiPen - whtrPen + actB + adhBonus + fitB + zenB - soberPen * 0.7 - smokePen * 0.35, 6, 49.5);
      pct = (!isObsOnly && abstHours > 0) ? recoveryCurveStd(abstHours, phase1Floor, fitB + zenB) : phase1Floor;

      const mealsSum = getFoodMealsSum(), finalGoal = getFoodFinalGoal();
      const intakeRatio = clamp((todayK > 0 ? todayK : mealsSum) / Math.max(800, tdee), 0.65, 1.45);
      const prog01 = clamp((pct - 10) / 90, 0, 1);
      targetStomachScale = clamp(0.76 + (finalGoal / Math.max(1200, tdee)) * 0.08, 0.74, 0.90);
      const startBig = clamp(1.06 + Math.max(0, bmi - 23) * 0.025 + (intakeRatio > 1 ? (intakeRatio - 1) * 0.16 : 0), 1.05, 1.32);
      curStomachScale = rD2(startBig - (startBig - targetStomachScale) * prog01);

      chips.push({ t: `⚖️ BMI ${bmi.toFixed(1)}`, cls: bmi >= 18.5 && bmi <= 24.9 ? "pos" : "warn" });
      chips.push({ t: `🔥 TDEE ${tdee} kcal`, cls: "cyan" });
      if (adhBonus > 0) chips.push({ t: `🥗 Aderenza +${adhBonus.toFixed(1)}%`, cls: "pos" });
      if (waist > 0) chips.push({ t: `📏 WHtR ${whtr.toFixed(2)}`, cls: whtr < 0.5 ? "pos" : "warn" });
      chips.push({ t: `💪 Burn -${fitBurn.kcal} kcal`, cls: "pos" });
      chips.push({ t: `🧘 Cortisolo +${zenB.toFixed(1)}%`, cls: "cyan" });
      if (fitBurn.kcal > 0) cross.push({ pos: true, txt: `💪 Fitness: -${fitBurn.kcal} kcal oggi (${fitBurn.mins} min) + captazione glucosio GLUT4.` });
      if (soberPen > 0.3) cross.push({ pos: false, txt: "🍷 Alcol attivo: frena l'ossidazione lipidica (7 kcal/g)." });
      if (smokePen > 0.3) cross.push({ pos: false, txt: "🚬 Nicotina attiva: peggiora la sensibilità insulinica." });

      organTit = "🍽️ Stomaco • Riduzione Target";
      organSub = `BMI ${bmi.toFixed(1)} • TDEE ${tdee} kcal • Attuale ${Math.round(curStomachScale * 100)}% vs Target ${Math.round(targetStomachScale * 100)}%`;
      stat1L = "Fabbisogno (TDEE)"; stat1V = `${tdee} kcal`;
      stat2L = "Stomaco vs Target"; stat2V = `${Math.round(curStomachScale * 100)}% / ${Math.round(targetStomachScale * 100)}%`;
      desc = "Obiettivo Dimagrire: lo stomaco attuale mira a ridursi verso il contorno tratteggiato, abbassando il senso di fame.";
      milestones = [
        { l: "Fase 0–50%", t: "Adattamento Grelina/Leptina", ok: fitBurn.kcal > 0 || adhBonus >= 3, src: "Mifflin-St Jeor", d: "Sport e controllo pasti stabilizzano i picchi glicemici e la distensione gastrica." },
        { l: "14–30 Giorni", t: "Rimodellamento Capacità Gastrica", ok: !isObsOnly && abstHours >= 14 * 24, src: "Endocrinologia", d: "La soglia di sazietà si adatta stabilmente ai nuovi volumi." },
        { l: "90–360 Giorni", t: "Equilibrio Metabolico", ok: !isObsOnly && abstHours >= 90 * 24, src: "NICE / OMS", d: "Composizione corporea solida e metabolismo protetto." }
      ];
    } else if (m === "porn") {
      if (st.config?.porn?.avgMonthlyEpisodes === null || st.config?.porn?.avgMonthlyEpisodes === undefined) participates = false;
      const yrs = Math.max(0, Number(st.config?.porn?.years ?? 5)), avgM = Math.max(1, Number(st.config?.porn?.avgMonthlyEpisodes || 12));
      const durPen = st.config?.porn?.duration === "long" ? 5 : (st.config?.porn?.duration === "med" ? 2 : 0), fitB = fitBoostMax * 3.5, zenB = zenBoostMax * 3.5;
      const wP = getPornWeekTotal(dk), wLimP = Math.max(1, Number(getCustomBuiltin("porn") ? getCustomHabitTarget(getCustomBuiltin("porn"), dk) : 3)), redP = clamp((1 - wP / (wLimP + 2)) * 5, 0, 5);
      phase1Floor = clamp(34 - avgM * 0.65 - yrs * 1.1 - durPen + redP + fitB + zenB - smokePen * 0.75 - soberPen * 0.65, 5, 49.5);
      pct = (!isObsOnly && abstHours > 0) ? recoveryCurveStd(abstHours, phase1Floor, fitB * 0.9 + zenB * 0.9) : phase1Floor;
      chips.push({ t: `🧠 ${avgM}/m • ${yrs}a`, cls: "neg" }, { t: `💪 Vascolare +${fitB.toFixed(1)}%`, cls: "pos" }, { t: `🧘 Focus +${zenB.toFixed(1)}%`, cls: "cyan" });
      if (smokePen > 0.3) { chips.push({ t: `🚬 Nicotina -${(smokePen * 0.75).toFixed(1)}%`, cls: "neg" }); cross.push({ pos: false, txt: "🚬 Nicotina: vasocostrizione arteriosa periferica." }); }
      if (soberPen > 0.3) cross.push({ pos: false, txt: "🍷 Alcol: riduce il controllo prefrontale e la risposta endoteliale." });
      if (fitB > 0.2) cross.push({ pos: true, txt: "💪 Fitness: stimola ossido nitrico endoteliale e circolazione." });
      organTit = `🧠 Circuito D2 & Flusso (${st.config?.porn?.anatomy === "female" ? "♀️" : "♂️"})`;
      organSub = !isObsOnly && abstHours > 0 ? `${Math.floor(abstHours / 24)}g di reboot` : "Solo Riduzione (0–50%)";
      stat1L = "Sensibilità D2"; stat1V = `${Math.round(pct)}%`;
      stat2L = "Tono Vascolare"; stat2V = `${Math.round(clamp(40 + pct * 0.6 - smokePen * 3, 10, 100))}%`;
      desc = "Impatto combinato di stimoli visivi, nicotina, alcol, Fitness (ossido nitrico) e Zen (controllo prefrontale).";
      milestones = [
        { l: "Fase 0–50%", t: "Riduzione Stimoli", ok: fitB >= 1, src: "Neurobiologia", d: "Meno sovrastimolazione dopaminergica." },
        { l: "7–30 Giorni", t: "Reset Recettori D2", ok: !isObsOnly && abstHours >= 7 * 24, src: "Neuroscienze", d: "Recupero della sensibilità alle ricompense quotidiane." },
        { l: "90–360 Giorni", t: "Reboot Completo", ok: !isObsOnly && abstHours >= 90 * 24, src: "Clinica", d: "Riconsolidamento del circuito dell'attenzione e della reattività." }
      ];
    } else if (m === "bet") {
      if (st.config?.bet?.avgMonthlyBets === null || st.config?.bet?.avgMonthlyBets === undefined) participates = false;
      const yrs = Math.max(0, Number(st.config?.bet?.years ?? 3)), avgM = Math.max(1, Number(st.config?.bet?.avgMonthlyBets || 8));
      const sPen = st.config?.bet?.stress === "freq" ? 6 : (st.config?.bet?.stress === "mild" ? 2.5 : 0), fitB = fitBoostMax * 2.5, zenB = zenBoostMax * 4.0;
      const wB = getBetWeekTotal(dk), wLimB = Math.max(1, Number(getWeekProgram("bet", dk).limit || 2)), redB2 = clamp((1 - wB / (wLimB + 2)) * 5, 0, 5);
      phase1Floor = clamp(34 - avgM * 0.85 - yrs * 1.4 - sPen + redB2 + fitB + zenB - soberPen * 0.7 - smokePen * 0.3, 5, 49.5);
      pct = (!isObsOnly && abstHours > 0) ? recoveryCurveStd(abstHours, phase1Floor, zenB + fitB * 0.7) : phase1Floor;
      chips.push({ t: `🎰 ${avgM}/m • ${yrs}a`, cls: "neg" }, { t: `🧘 Zen +${zenB.toFixed(1)}%`, cls: "cyan" }, { t: `💪 Sport +${fitB.toFixed(1)}%`, cls: "pos" });
      if (soberPen > 0.3) cross.push({ pos: false, txt: "🍷 Alcol: indebolisce l'inibizione prefrontale dell'impulso." });
      organTit = "🧠 Corteccia Prefrontale & Impulsi";
      organSub = !isObsOnly && abstHours > 0 ? `${Math.floor(abstHours / 24)}g senza gioco` : "Solo Controllo (0–50%)";
      stat1L = "Carico Impulsivo"; stat1V = `${Math.round(100 - pct)}%`;
      stat2L = "Autocontrollo"; stat2V = `${Math.round(pct)}%`;
      desc = "Riequilibrio tra controllo dell'impulso prefrontale, gestione dello stress con lo Zen e sfogo col Fitness.";
      milestones = [
        { l: "Fase 0–50%", t: "Freno all'Impulso", ok: zenB >= 1, src: "Psicobiologia", d: "Budget e respiro calmano la scarica di adrenalina." },
        { l: "7–30 Giorni", t: "Stabilità Dopamina", ok: !isObsOnly && abstHours >= 7 * 24, src: "Neuroscienze", d: "Si attenua la ricerca compulsiva della vincita." },
        { l: "90–360 Giorni", t: "Padronanza Totale", ok: !isObsOnly && abstHours >= 90 * 24, src: "Clinica", d: "Pieno equilibrio emotivo e finanziario." }
      ];
    } else if (m === "fitness") {
      const bpm = Number(st.config?.fitnessBio?.restBpm || 0), bpmB = bpm > 0 ? clamp((75 - bpm) * 0.55, -5, 10) : 0;
      const obsFit = clamp(24 + fitBoostMax * 22 + bpmB * 0.35 - smokePen * 0.65 - soberPen * 0.45, 12, 49.5);
      if (isObsOnly) pct = obsFit;
      else {
        const baseF = clamp(48 + fitBoostMax * 32 + bpmB - smokePen * 0.8 - soberPen * 0.55 + zenBoostMax * 6, 36, 88);
        pct = abstHours > 0 ? clamp(Math.max(baseF, 56) + 38 * clamp(Math.log1p((abstHours / 24) * 0.75) / Math.log1p(360 * 0.75), 0, 1) + zenBoostMax * 6 - smokePen * 0.5, 38, 100) : baseF;
      }
      chips.push({ t: `💪 ${Math.round(fitMin14)}m / ${fitPlan14}m (14gg)`, cls: "pos" }, { t: `🧘 Recupero +${(zenBoostMax * 6).toFixed(1)}%`, cls: "cyan" });
      if (smokePen > 0.3) { chips.push({ t: `🚬 Fumo -${(smokePen * 0.8).toFixed(1)}% VO₂`, cls: "neg" }); cross.push({ pos: false, txt: "🚬 Fumo attivo: limita il trasporto di ossigeno muscolare." }); }
      if (soberPen > 0.3) cross.push({ pos: false, txt: "🍷 Alcol: riduce sintesi proteica e sonno profondo." });
      organTit = "❤️ Cuore & Sistema Vascolare";
      organSub = `VO₂ & Resistenza • ${Math.round(fitMin14)} min/14gg`;
      stat1L = "Battito Riposo"; stat1V = bpm > 0 ? `${bpm} BPM` : "Non ins.";
      stat2L = "Efficienza VO₂"; stat2V = `${Math.round(pct)}%`;
      desc = "Il Fitness è una buona abitudine potenziante: ogni allenamento migliora la capacità cardiaca e fa salire il punteggio globale di tutto il corpo.";
      milestones = [
        { l: "1–14 Giorni", t: "Reclutamento & GLUT4", ok: fitMin14 >= 60, src: "Fisiologia", d: "Migliora l'assorbimento di glucosio." },
        { l: "21–60 Giorni", t: "Biogenesi Mitocondriale", ok: !isObsOnly && abstHours >= 21 * 24, src: "Med. Sportiva", d: "Aumentano mitocondri e capillarizzazione." },
        { l: "180–360 Giorni", t: "Cuore d'Atleta", ok: !isObsOnly && abstHours >= 180 * 24, src: "Cardiologia", d: "Gittata elevata e frequenza basale ridotta." }
      ];
    } else if (m === "zen") {
      const stress = clamp(Number(st.config?.zenBio?.stress ?? 5), 1, 10), sPen = Math.max(0, stress - 5) * 1.8;
      const obsZen = clamp(25 + zenBoostMax * 21 - sPen * 0.5 - soberPen * 0.4 - smokePen * 0.3 + fitBoostMax * 3, 14, 49.5);
      if (isObsOnly) pct = obsZen;
      else {
        const baseZ = clamp(50 + zenBoostMax * 32 - sPen - soberPen * 0.55 - smokePen * 0.4 + fitBoostMax * 6, 38, 90);
        pct = abstHours > 0 ? clamp(Math.max(baseZ, 58) + 36 * clamp(Math.log1p((abstHours / 24) * 0.75) / Math.log1p(360 * 0.75), 0, 1) - soberPen * 0.4, 40, 100) : baseZ;
      }
      chips.push({ t: `🧘 ${Math.round(zenMin14)}m / ${zenPlan14}m (14gg)`, cls: "cyan" }, { t: `😌 Stress ${stress}/10`, cls: stress <= 4 ? "pos" : "warn" }, { t: `💪 Endorfine +${(fitBoostMax * 6).toFixed(1)}%`, cls: "pos" });
      if (soberPen > 0.3) cross.push({ pos: false, txt: "🍷 Alcol: frammenta il sonno REM e alza il cortisolo." });
      if (smokePen > 0.3) cross.push({ pos: false, txt: "🚬 Nicotina: alza la frequenza cardiaca e riduce l'HRV." });
      organTit = "🧘 Nervo Vago & Sistema Nervoso";
      organSub = `Tono Vagale & HRV • ${Math.round(zenMin14)} min/14gg`;
      stat1L = "Cortisolo Stim."; stat1V = `${Math.round(100 - pct)}%`;
      stat2L = "Tono Vagale"; stat2V = `${Math.round(pct)}%`;
      desc = "Lo Zen è una spinta positiva per tutto il corpo: respirazione lenta, onde binaurali e calma aumentano l'HRV e fanno salire la Salute Generale.";
      milestones = [
        { l: "48 Ore", t: "Attivazione Vagale", ok: zenMin14 >= 20, src: "Neuroscienze", d: "Attivazione del tono parasimpatico." },
        { l: "21–60 Giorni", t: "Calo Cortisolo", ok: !isObsOnly && abstHours >= 21 * 24, src: "Mindfulness", d: "Meno reattività dell'amigdala allo stress." },
        { l: "180–360 Giorni", t: "Equilibrio Autonomico", ok: !isObsOnly && abstHours >= 180 * 24, src: "Clinica", d: "Regolazione nervosa stabile e profonda." }
      ];
    } else {
      const fitB = fitBoostMax * 3, zenB = zenBoostMax * 3;
      phase1Floor = clamp(32 + fitB + zenB, 10, 49.5);
      pct = (!isObsOnly && abstHours > 0) ? recoveryCurveStd(abstHours, phase1Floor, fitB * 0.7 + zenB * 0.7) : phase1Floor;
      chips.push({ t: `🌟 Good Habit (${getEnabledCustomHabits().length})`, cls: "cyan" }, { t: `💪 +${fitB.toFixed(1)}%`, cls: "pos" }, { t: `🧘 +${zenB.toFixed(1)}%`, cls: "cyan" });
      organTit = `${getActiveCustomHabit()?.icon || "🌟"} Equilibrio Biologico`;
      organSub = !isObsOnly && abstHours > 0 ? `${Math.floor(abstHours / 24)}g coerenti` : "Solo Riduzione (0–50%)";
      stat1L = "Carico Abitudine"; stat1V = `${Math.round(100 - pct)}%`;
      stat2L = "Recupero"; stat2V = `${Math.round(pct)}%`;
      desc = "Progresso combinato tra coerenza dei Good Habits, Fitness, Zen e Sfida attiva.";
      milestones = [
        { l: "0–50%", t: "Controllo", ok: true, src: "Abitudine", d: "Costanza quotidiana + supporto di corpo e mente." },
        { l: "30–360g", t: "Padronanza", ok: !isObsOnly && abstHours >= 30 * 24, src: "Neuroplasticità", d: "Consolidamento stabile del cambiamento." }
      ];
    }

    pct = rD2(clamp(pct, 1, 100));
    return {
      mode: m, scope, participates, pct, zoomPct: clamp((pct / 50) * 100, 0, 100), abstHours, chips, cross,
      stat1L, stat1V, stat2L, stat2V, organTit, organSub, desc, milestones, clinHtml, fitBurn, fitMin14, zenMin14,
      bmi: (st.config?.food?.weightKg || 72) / Math.pow((st.config?.food?.heightCm || 175) / 100, 2),
      smokeHurt: smokeActiveHurt, soberHurt: soberActiveHurt, fitBonus: fitBoostMax, zenBonus: zenBoostMax,
      curStomachScale, targetStomachScale
    };
  }

  function computeGlobalHealthModel() {
    const activeAll = [...getBadHabits(), "custom", "fitness", "zen"];
    const organsMap = {}, items = [];
    let sum = 0, participatingCount = 0;

    activeAll.forEach(hId => {
      const bio = computeBiologicalModel(hId, "full", { ignoreSim: true });
      const participates = bio.participates !== false && !Number.isNaN(Number(bio.pct));
      organsMap[hId] = {
        pct: participates ? bio.pct : null,
        participates,
        curStomachScale: bio.curStomachScale,
        targetStomachScale: bio.targetStomachScale,
        organTit: bio.organTit,
        organSub: bio.organSub
      };
      if (participates) { sum += bio.pct; participatingCount++; }
      items.push({ id: hId, bio, participates });
    });

    const globalPct = participatingCount > 0 ? rD2(sum / participatingCount) : 0;
    const weightEach = participatingCount > 0 ? rD2(100 / participatingCount) : 0;
    return { globalPct, participatingCount, totalActiveCount: activeAll.length, weightEach, organsMap, items };
  }

  function applyBioBarVisual(fillId, pinId, pctVal) {
    const f = document.getElementById(fillId), p = document.getElementById(pinId), v = clamp(Number(pctVal) || 0, 0, 100);
    if (f) { f.style.width = "100%"; f.style.clipPath = `inset(0 ${(100 - v).toFixed(2)}% 0 0)`; }
    if (p) p.style.left = `${v.toFixed(2)}%`;
  }
  const renderBioChips = arr => arr.map(c => `<span class="bio-chip ${c.cls}">${c.t}</span>`).join("");

  window.openObsBodyView = () => { bodyViewContext = "obs"; bodySim.days = null; organLightPreview = false; swTab("view-body"); };
  window.openCastleBodyView = () => { bodyViewContext = "castle"; organLightPreview = false; swTab("view-body"); };
  window.openCastleModal = window.openCastleBodyView;
  window.openGlobalHealthView = () => { globalLightPreview = false; swTab("view-global-health"); };
  window.openOrganFromGlobal = m => { if (m) st.activeMode = m; bodyViewContext = "global"; organLightPreview = false; save(); swTab("view-body"); };

  onClick("btnBodyBack", () => swTab(bodyViewContext === "obs" ? "view-daily" : (bodyViewContext === "global" ? "view-global-health" : "view-challenge")));
  onClick("btnGlobalBack", () => swTab("view-lighthouse"));
  onClick("btnToggleOrganLight", () => { organLightPreview = !organLightPreview; rBody(); });
  onClick("btnToggleGlobalLight", () => { globalLightPreview = !globalLightPreview; rGlobalHealth(); });
  onClick("hdrToggleBodyData", () => { document.getElementById("bodyDataCollapse")?.classList.toggle("collapsed"); });

  let selectedObsId = null, selectedObsStageIdx = null;
  const OBS_STAGE_DESC = [
    "Partenza: sigilla la giornata ogni volta che rispetti tutti i limiti!",
    "Tappa 1 (7 giorni): Rispetta tutti i limiti attivi per 7 giorni.",
    "Tappa 2 (14 giorni): Rispetta tutti i limiti attivi per 14 giorni.",
    "Tappa 3 (1 Mese): Rispetta tutti i limiti attivi per 30 giorni.",
    "Tappa 4 (3 Mesi): Rispetta tutti i limiti attivi per 90 giorni.",
    "Tappa 5 (6 Mesi): Rispetta tutti i limiti attivi per 180 giorni.",
    "Tappa 6 (1 Anno): Rispetta tutti i limiti attivi per 365 giorni."
  ];
  function getObsBranchesData(dk = st.currentDayKey) {
    const ds = st.dailySanctuary || { branchSteps: {} };
    if (!ds.branchSteps) ds.branchSteps = {};
    const activeAll = [...getBadHabits(), "custom", "fitness", "zen"];
    const metaIco = { smoke: "🚬", sober: "🍷", food: "🥐", bet: "🎰", custom: "🌟", fitness: "💪", zen: "🧘" };
    const metaName = { smoke: "Smoke", sober: "Sober", food: "Food", bet: "Bet", custom: "Good Habit", fitness: "Fitness", zen: "Zen" };
    return activeAll.map(id => {
      const ok = isHabitOkForDay(id, dk);
      const bDays = Number(ds.branchSteps[id] || 0);
      let stage = 0;
      OBS_THRESHOLDS.forEach((req, idx) => { if (bDays >= req) stage = idx + 1; });
      return {
        id, ico: metaIco[id], name: metaName[id], ok,
        status: ok ? ((MODE_META[id].isTime || id === "custom") && !isScheduledDay(id, dk) ? "Riposo ✓" : "Limite OK ✓") : (MODE_META[id].isTime ? "Manca sessione" : "Oltre limite"),
        bDays, stage, nextReq: OBS_THRESHOLDS[Math.min(5, stage)], col: getModeColor(id)
      };
    });
  }

  window.selectObsStage = stgIdx => { selectedObsStageIdx = stgIdx; selectedObsId = null; rDaily(); };
  window.selectObsBranch = id => { selectedObsId = id; selectedObsStageIdx = null; rDaily(); };

  function rDaily() {
    if (st.activeTab !== "view-daily") return;
    const ds = st.dailySanctuary || { streak: 0, sealedDates: [], lastSealedDate: "", branchSteps: {} };
    const dk = st.currentDayKey, isTodaySealed = ds.sealedDates.includes(dk), totalDays = ds.sealedDates.length;
    let overallStage = 0;
    OBS_THRESHOLDS.forEach((req, idx) => { if (totalDays >= req) overallStage = idx + 1; });
    setTxt("obsMilestoneBadge", `Tappa ${overallStage} / 6`);
    setTxt("dailyStreakPill", `Serie attiva: ${ds.streak} gg • ${totalDays} / 365 gg`);
    const fill = document.getElementById("dailyStreakFill");
    if (fill) fill.style.width = `${Math.min(100, (totalDays / 365) * 100)}%`;
    setTxt("dailyTodayStatus", isTodaySealed ? "✓ Sigillata" : "Da sigillare");
    const branches = getObsBranchesData(dk);
    window.PiggyScenes?.drawDailySanctuary?.("dailySceneSvg", totalDays, isTodaySealed, liveMoon, branches, selectedObsStageIdx);

    if (selectedObsStageIdx !== null && selectedObsStageIdx >= 1 && selectedObsStageIdx <= 6) {
      const req = OBS_THRESHOLDS[selectedObsStageIdx - 1];
      setHtml("obsRootDetailHint", `🏁 <strong>${OBS_STAGE_DESC[selectedObsStageIdx]}</strong><br/><span style="font-size:.71rem;">${branches.map(b => `${b.ico} <strong style="color:${b.bDays >= req ? "var(--green)" : "var(--gold2)"};">${Math.min(b.bDays, req)}/${req}g</strong>`).join(" • ")}</span>`);
    } else if (selectedObsId) {
      const sel = branches.find(x => x.id === selectedObsId);
      if (sel) {
        setHtml("obsRootDetailHint", `${sel.ico} <strong>${sel.name}</strong> • Piazzola <strong>${sel.stage}/6</strong> (${OBS_STAGE_LABELS[sel.stage]} • ${sel.bDays}/${sel.nextReq} gg) • <strong style="color:${sel.ok ? "var(--green)" : "var(--red)"};">${sel.status}</strong>`);
      }
    } else {
      setHtml("obsRootDetailHint", branches.map(b => `${b.ico} <strong style="color:${b.ok ? "var(--green)" : "var(--dim)"};">${b.bDays}g</strong>`).join(" &nbsp;•&nbsp; ") + `<br/><small style="color:var(--dim);">Tocca una piazzola o l'Osservatorio (per i calcoli 0–50%)</small>`);
    }

    const claimBtn = document.getElementById("btnClaimDailySeal");
    if (claimBtn) {
      const allOk = branches.every(p => p.ok);
      claimBtn.disabled = isTodaySealed || !allOk;
      claimBtn.textContent = isTodaySealed ? "✅ Osservazione di Oggi Sigillata!" : (allOk ? "🔭 Sigilla la Giornata di Oggi (+15 Z̸)" : "⚠️ Rispetta tutti i limiti attivi");
    }

    const sumBox = document.getElementById("dailyPlanSummary");
    if (sumBox) {
      sumBox.innerHTML = [...getBadHabits(), "custom", "fitness", "zen"].map(id => {
        if (id === "smoke") return `<div class="daily-plan-row"><span>🚬 Limite Smoke oggi</span><strong>${getDispTarget("smoke")} sigarette</strong></div>`;
        if (id === "sober") return `<div class="daily-plan-row"><span>🍷 Limite Sober sett.</span><strong>${getWeekProgram("sober", dk).limit} drink</strong></div>`;
        if (id === "food") return `<div class="daily-plan-row"><span>🥐 Limite Food oggi</span><strong>${getDispTarget("food")} kal</strong></div>`;
        if (id === "bet") return `<div class="daily-plan-row"><span>🎰 Limite Bet sett.</span><strong>${getWeekProgram("bet", dk).limit} giocate</strong></div>`;
        if (id === "custom") return `<div class="daily-plan-row"><span>🌟 Good Habits</span><strong>${getEnabledCustomHabits().map(ch => `${ch.icon} ${ch.inputType === "check" ? (ch.checkState === "yes" ? "✅" : "☑️") : getCustomHabitTarget(ch, dk)}`).join(" • ") || "Nessuno"}</strong></div>`;
        if (id === "fitness") return `<div class="daily-plan-row"><span>💪 Sessione Fitness</span><strong>${getWeekProgram("fitness", dk).minutes} min (${isScheduledDay("fitness", dk) ? "Prevista" : "Riposo"})</strong></div>`;
        return `<div class="daily-plan-row"><span>🧘 Sessione Zen</span><strong>${getWeekProgram("zen", dk).minutes} min (${isScheduledDay("zen", dk) ? "Prevista" : "Riposo"})</strong></div>`;
      }).join("");
    }
  }

  onClick("btnClaimDailySeal", () => {
    const ds = st.dailySanctuary || { streak: 0, sealedDates: [], lastSealedDate: "", branchSteps: {} };
    if (!ds.branchSteps) ds.branchSteps = {};
    const dk = st.currentDayKey;
    if (ds.sealedDates.includes(dk)) return;
    ds.sealedDates.push(dk);
    ds.streak = (ds.streak || 0) + 1;
    ds.lastSealedDate = dk;
    [...getBadHabits(), "custom", "fitness", "zen"].forEach(id => {
      if (isHabitOkForDay(id, dk)) ds.branchSteps[id] = (ds.branchSteps[id] || 0) + 1;
    });
    st.dailySanctuary = ds;
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + 15);
    st.tokenHistory.unshift({ type: "earnings", date: dk, amount: 15, label: "🔭 Osservatorio Sigillato", amountText: "+15 Z̸" });
    save(); rDaily(); toast("🔭 Giornata sigillata! (+15 Z̸)!");
  });

  const LIGHTHOUSE_STAGES = [
    { id: "lh1", req: 35, daysReq: 30,  fzReq: 90, title: "Scogliera della Luce (30gg)", bonus: 15,  desc: "Salute Globale ≥ 35% e almeno il 90% di Fitness & Zen completato per 30 giorni." },
    { id: "lh2", req: 50, daysReq: 90,  fzReq: 90, title: "Soglia del 50% (3 Mesi)",     bonus: 35,  desc: "Salute Globale ≥ 50% e almeno il 90% di Fitness & Zen completato per 3 mesi." },
    { id: "lh3", req: 65, daysReq: 180, fzReq: 90, title: "Torre del Faro (6 Mesi)",     bonus: 60,  desc: "Salute Globale ≥ 65% e almeno il 90% di Fitness & Zen completato per 6 mesi." },
    { id: "lh4", req: 80, daysReq: 300, fzReq: 90, title: "Luce Piena (10 Mesi)",        bonus: 100, desc: "Salute Globale ≥ 80% e almeno il 90% di Fitness & Zen completato per 10 mesi." },
    { id: "lh5", req: 95, daysReq: 365, fzReq: 90, title: "Faro Supremo (1 Anno)",       bonus: 200, desc: "Salute Globale ≥ 95% e almeno il 90% di Fitness & Zen completato per 1 anno." }
  ];

  function getFitZenCompletionStats(daysWindow) {
    const dk = st.currentDayKey, start = st.config?.startDate || dk;
    const activeDays = Math.max(1, dBet(start, dk) + 1);
    const winStart = addD(dk, -(daysWindow - 1)), from = winStart > start ? winStart : start;
    const hm = new Map();
    (st.dailyHistory || []).forEach(x => hm.set(x.date, x));
    let scheduled = 0, done = 0;
    for (let d = from; d <= dk; d = addD(d, 1)) {
      if (isFrozenDay(d)) continue;
      ["fitness", "zen"].forEach(m => {
        if (!isScheduledDay(m, d)) return;
        scheduled++;
        const reqMin = Math.max(5, Number(getWeekProgram(m, d).minutes || 20));
        const logged = d === dk ? Number(st.modeToday?.[m] || 0) : Number(hm.get(d)?.[m] || 0);
        if (logged >= reqMin * 0.9) done++;
      });
    }
    const fzPct = scheduled > 0 ? Math.min(100, Math.round((done / scheduled) * 100)) : 100;
    return { activeDays, fzPct, scheduled, done };
  }

  window.selectLighthouseStage = idx => {
    selectedLighthouseStage = clamp(Number(idx) || 0, 0, 4);
    rLighthouse();
  };

  window.claimLighthouseStage = idx => {
    const stg = LIGHTHOUSE_STAGES[idx]; if (!stg) return;
    if (!Array.isArray(st.lighthouseClaimed)) st.lighthouseClaimed = [];
    if (st.lighthouseClaimed.includes(stg.id)) return;
    const g = computeGlobalHealthModel(), fz = getFitZenCompletionStats(stg.daysReq);
    if (g.globalPct < stg.req || fz.activeDays < stg.daysReq || fz.fzPct < stg.fzReq) return;
    st.lighthouseClaimed.push(stg.id);
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + stg.bonus);
    st.tokenHistory.unshift({
      type: "earnings", date: st.currentDayKey, icon: "🚨",
      amount: stg.bonus, label: `Faro ${stg.title}`, amountText: `+${stg.bonus} Z̸`
    });
    save(); renderAll(); toast(`🚨 Tappa Faro sbloccata! +${stg.bonus} Z̸!`);
  };

  window.lhStarClick = (x, y) => {
    const star = document.querySelector(`.lh-interactive-star[cx="${x}"][cy="${y}"]`);
    if (star) {
      star.style.transform = "scale(1.8)";
      star.style.filter = "drop-shadow(0 0 12px #fff) drop-shadow(0 0 24px #38bdf8)";
      setTimeout(() => { star.style.transform = ""; star.style.filter = ""; }, 300);
    }
    toast("✨ Stella toccata!");
  };

  window.lhSparkleClick = () => {
    const sparkle = document.querySelector(`.lh-interactive-sparkle`);
    if (sparkle) {
      sparkle.style.transform = "scale(2) rotate(180deg)";
      sparkle.style.filter = "drop-shadow(0 0 16px #38bdf8)";
      setTimeout(() => { sparkle.style.transform = ""; sparkle.style.filter = ""; }, 400);
    }
    toast("💫 Scintilla magica!");
  };

  function rLighthouse() {
    if (st.activeTab !== "view-lighthouse") return;
    const g = computeGlobalHealthModel(), pct = g.globalPct, pctStr = pct.toFixed(1).replace(".", ",") + "%";
    setTxt("lhouseScorePill", pctStr);
    setTxt("lhouseTrailPctText", pctStr);

    let reached = 0;
    LIGHTHOUSE_STAGES.forEach((s, i) => {
      const fz = getFitZenCompletionStats(s.daysReq);
      const ok = pct >= s.req && fz.activeDays >= s.daysReq && fz.fzPct >= s.fzReq;
      if (ok) reached++;
      const el = document.getElementById("lhn" + i);
      if (el) {
        el.classList.remove("done", "curr", "selected");
        if (ok) el.classList.add("done");
        else if (i === reached) el.classList.add("curr");
        if (i === selectedLighthouseStage) el.classList.add("selected");
      }
    });

    setTxt("lhouseTrailPosText", `🛡️ Salute Globale • Tappa ${reached} di 5`);
    const tf = document.getElementById("lhouseTrailFill");
    if (tf) tf.style.width = Math.min(94, (reached / 4) * 90) + "%";
    window.PiggyScenes?.drawLighthouse?.("lighthouseSceneSvg", pct, reached, liveMoon, selectedLighthouseStage);

    const selIdx = clamp(selectedLighthouseStage, 0, 4), sel = LIGHTHOUSE_STAGES[selIdx];
    const fzSel = getFitZenCompletionStats(sel.daysReq);
    const pctOk = pct >= sel.req, daysOk = fzSel.activeDays >= sel.daysReq, fzOk = fzSel.fzPct >= sel.fzReq;
    const isReached = pctOk && daysOk && fzOk, isClaimed = (st.lighthouseClaimed || []).includes(sel.id);
    setHtml("lighthouseCampDetail", `<div class="camp-detail-box">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
        <strong style="color:${isReached ? "var(--green)" : "var(--gold2)"};font-size:.88rem;">${isReached ? "✓ Raggiunta" : "🔒 Tappa"}: ${sel.title}</strong>
        <span style="font-size:.74rem;color:var(--cyan);font-weight:800;">Target: ${sel.req}%</span>
      </div>
      <div style="font-size:.74rem;color:var(--dim);margin-bottom:8px;line-height:1.42;">${sel.desc}</div>
      <div style="display:flex;flex-direction:column;gap:4px;font-size:.72rem;margin-bottom:9px;">
        <div>${pctOk ? "✅" : "⏳"} Salute Globale: <strong>${pctStr} / ${sel.req}%</strong></div>
        <div>${daysOk ? "✅" : "⏳"} Giorni trascorsi: <strong>${Math.min(fzSel.activeDays, sel.daysReq)} / ${sel.daysReq} gg</strong></div>
        <div>${fzOk ? "✅" : "⏳"} Fitness &amp; Zen (${sel.daysReq}g): <strong>${fzSel.fzPct}% / ${sel.fzReq}%</strong></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:.75rem;color:var(--gold2);font-weight:800;">Premio: +${sel.bonus} Z̸</span>
        ${(isReached && !isClaimed)
          ? `<button class="bmini" style="border-color:var(--green);color:var(--green);" onclick="window.claimLighthouseStage(${selIdx})">Riscatta +${sel.bonus} Z̸</button>`
          : `<strong style="color:${isClaimed ? "var(--green)" : "var(--dim)"};font-size:.78rem;">${isClaimed ? "✓ Riscattato" : "Requisiti in corso"}</strong>`}
      </div>
    </div>`);
  }

  function rGlobalHealth() {
    if (st.activeTab !== "view-global-health") return;
    const g = computeGlobalHealthModel();
    const dispPct = globalLightPreview ? 100 : g.globalPct;
    const pctStr = dispPct.toFixed(1).replace(".", ",") + "%";

    setTxt("globalScorePill", pctStr);
    setTxt("globalMainPctTxt", pctStr);
    setTxt("globalParticipationSubtitle", `${g.participatingCount} / ${g.totalActiveCount} habit attivi partecipano al calcolo reale`);
    setTxt("globalHabitsCountBadge", `${g.participatingCount} partecipanti`);
    setTxt("globalWeightInfo", g.participatingCount > 0 ? `Media ponderata equa su ${g.participatingCount} habit attivi (peso ${g.weightEach.toFixed(1).replace(".", ",")}% ciascuno)${globalLightPreview ? " • Anteprima Luce 100%" : ""}` : "Nessun habit con dati validi");

    const lBtn = document.getElementById("btnToggleGlobalLight");
    if (lBtn) lBtn.classList.toggle("on", globalLightPreview);

    const fillEl = document.getElementById("globalMainFill"), pinEl = document.getElementById("globalMainPin");
    if (fillEl) fillEl.style.width = `${clamp(100 - dispPct, 0, 100).toFixed(2)}%`;
    if (pinEl) pinEl.style.left = `${clamp(dispPct, 0, 100).toFixed(2)}%`;

    window.PiggyScenes?.drawGlobalBodyHealth?.("globalBodySvg", g.globalPct, g.organsMap, {
      previewFull: globalLightPreview,
      customCol: getModeColor("custom"),
      customIco: getActiveCustomHabit()?.icon || "🌟"
    });

    const listEl = document.getElementById("globalHabitBarsList");
    if (listEl) {
      const labels = {
        smoke: { ico: "🫁", name: "Smoke (Polmoni)" },
        sober: { ico: "🩸", name: "Sober (Fegato)" },
        food: { ico: "🍽️", name: "Food (Stomaco & Intestino)" },
        porn: { ico: "🧠", name: "Porn (Circuito D2)" },
        bet: { ico: "🧠", name: "Bet (Corteccia)" },
        custom: { ico: "🌟", name: "Good Habit" },
        fitness: { ico: "❤️", name: "Fitness (Cuore & VO₂)" },
        zen: { ico: "🧘", name: "Zen (Sistema Nervoso)" }
      };
      listEl.innerHTML = g.items.map(it => {
        const meta = labels[it.id] || { ico: "🧬", name: it.id };
        const col = getModeColor(it.id);
        const val = it.participates ? (globalLightPreview ? 100 : it.bio.pct) : null;
        const valStr = val !== null ? `${val.toFixed(1).replace(".", ",")}%` : "N/D";
        return `<div class="gh-habit-item" onclick="window.openOrganFromGlobal && window.openOrganFromGlobal('${it.id}')">
          <div class="gh-habit-head">
            <span>${meta.ico} ${meta.name}</span>
            <strong style="color:${col};">${valStr}</strong>
          </div>
          <div class="gh-habit-bar"><div class="gh-habit-fill" style="width:${val !== null ? clamp(val, 0, 100) : 0}%;background:${col};box-shadow:0 0 8px ${col};"></div></div>
          <div class="gh-habit-sub" style="margin-top:4px;">${it.participates ? `Impatto Salute • Peso ${g.weightEach.toFixed(0)}% • Tocca per dettagli ▸` : "Dati mancanti — escluso dalla media"}</div>
        </div>`;
      }).join("");
    }

    const paramsEl = document.getElementById("globalParamsGrid");
    if (paramsEl) {
      const py = rD2(((st.config?.avgDailyCigs || 0) / 20) * (st.config?.smokeYears || 0));
      const spo2 = st.config?.smokeClinical?.spo2Pct ? `${st.config.smokeClinical.spo2Pct}% (Reale)` : "Non misurato";
      const bpm = st.config?.fitnessBio?.restBpm ? `${st.config.fitnessBio.restBpm} bpm` : "Non inserito";
      const fitItem = g.items.find(x => x.id === "fitness")?.bio;
      const zenItem = g.items.find(x => x.id === "zen")?.bio;
      paramsEl.innerHTML = `
        <div class="gh-param-box"><div class="gh-param-lbl">Esposizione Fumo</div><div class="gh-param-val">${py.toFixed(1)} PY</div></div>
        <div class="gh-param-box"><div class="gh-param-lbl">Ossigenazione (SpO₂)</div><div class="gh-param-val">${spo2}</div></div>
        <div class="gh-param-box"><div class="gh-param-lbl">Frequenza Riposo</div><div class="gh-param-val">${bpm}</div></div>
        <div class="gh-param-box"><div class="gh-param-lbl">Fitness &amp; Zen (14gg)</div><div class="gh-param-val">${Math.round(fitItem?.fitMin14 || 0)}m / ${Math.round(zenItem?.zenMin14 || 0)}m</div></div>`;
    }

    if (window.PiggyScenes?.getMascotSvg) setHtml("globalAdviceAvatar", window.PiggyScenes.getMascotSvg());
    const badLowest = g.items.filter(x => x.participates && x.id !== "fitness" && x.id !== "zen").sort((a, b) => a.bio.pct - b.bio.pct)[0];
    const fitBio = g.items.find(x => x.id === "fitness")?.bio;
    const zenBio = g.items.find(x => x.id === "zen")?.bio;
    if (!badLowest && !fitBio && !zenBio) {
      setHtml("globalPiggyAdvice", "Inserisci i tuoi dati nei rispettivi habit per attivare i consigli personalizzati!");
    } else if (g.globalPct >= 80) {
      setHtml("globalPiggyAdvice", `Ottimo lavoro! La tua Salute Generale è al <strong>${g.globalPct.toFixed(1).replace(".", ",")}%</strong>. Continua a spingere con Zen &amp; Fitness!`);
    } else if (badLowest) {
      const fzHint = ((fitBio?.fitMin14 || 0) < 60 || (zenBio?.zenMin14 || 0) < 30)
        ? " Inoltre, completando sessioni di <strong>Zen e Fitness</strong> fai salire velocemente l'intero punteggio globale!"
        : "";
      setHtml("globalPiggyAdvice", `L'abitudine che attualmente frena di più il punteggio è <strong>${badLowest.id.toUpperCase()}</strong> (${badLowest.bio.pct.toFixed(1).replace(".", ",")}%).${fzHint}`);
    }
  }

  function rBody() {
    if (st.activeTab !== "view-body") return;
    const isObs = bodyViewContext === "obs";
    const bio = computeBiologicalModel(st.activeMode || "smoke", isObs ? "obs" : "full");
    const m = bio.mode, pctStr = (organLightPreview ? 100 : bio.pct).toFixed(1).replace(".", ",") + "%";
    const isSim = !isObs && bodySim.days !== null;

    ["Smoke", "Sober", "Food", "Porn", "Bet", "Fitness", "Zen"].forEach(k => {
      const el = document.getElementById(`body${k}Inputs`);
      if (el) el.style.display = m === k.toLowerCase() ? "block" : "none";
    });
    const dc = document.getElementById("bodyDataCollapse");
    if (dc) dc.style.display = m === "custom" ? "none" : "block";

    setTxt("bodyMainTitle", isObs ? "🔭 Osservatorio • Riduzione" : "🏰 Castello • Rigenerazione");
    setTxt("btnBodyBack", isObs ? "← Osservatorio" : (bodyViewContext === "global" ? "← Stato del Corpo" : "← Castello"));
    setTxt("bodyLiveBadge", organLightPreview ? "💡 Luce 100%" : (isObs ? "Solo Riduzione (0–50%)" : (isSim ? "🧪 Simulazione" : "Riduz. + Cessaz. (0–100%)")));
    setTxt("bodyModeSubtitle", isObs ? "Calcola esclusivamente i progressi di riduzione (tetto massimo 50%)" : "Elabora sia la riduzione che la cessazione completa fino al 100%");

    const obsBox = document.getElementById("bodyObsBarBox"), casBox = document.getElementById("bodyCastleBarBox");
    const cessGroup = document.getElementById("bodySimCessationGroup"), quitFld = document.getElementById("fieldSmokeQuitDate");
    if (obsBox) obsBox.style.display = isObs ? "flex" : "none";
    if (casBox) casBox.style.display = isObs ? "none" : "flex";
    if (cessGroup) cessGroup.style.display = isObs ? "none" : "block";
    if (quitFld) quitFld.style.display = isObs ? "none" : "flex";

    const lBtn = document.getElementById("btnToggleOrganLight");
    if (lBtn) lBtn.classList.toggle("on", organLightPreview);

    setTxt("bodySimTitle", isObs ? "🧪 Simulatore Sinergie (Riduzione)" : "🧪 Simulatore Temporaneo (10–15 Anni & Sinergie)");
    setTxt("bodySimDescTxt", isObs
      ? "Simula come Fitness, Zen, Fumo o Alcol influenzano il punteggio di riduzione (max 50%) senza alterare i dati reali:"
      : "Simula il recupero biologico o testa come fumo, alcol, fitness e zen modificano gli organi senza alterare i tuoi dati reali:");
    setTxt("bodySimModePill", isObs ? "Riduzione" : (isSim ? (bodySim.days >= 365 ? `${(bodySim.days / 365).toFixed(1).replace(".", ",")} anni` : `${bodySim.days}g`) : "Live"));
    setTxt("bodySimYearsLbl", !isSim ? "Dati Reali (Live)" : (bodySim.days >= 365 ? `${(bodySim.days / 365).toFixed(1).replace(".", ",")} Anni (${bodySim.days}g)` : `${bodySim.days} Giorni`));
    document.querySelectorAll("#bodySimHorizonPills .sim-pbtn").forEach(b => b.classList.toggle("active", (b.dataset.bdays === "live" && !isSim) || (isSim && Number(b.dataset.bdays) === Number(bodySim.days))));
    const simSlider = document.getElementById("inpBodySimDays");
    if (simSlider && document.activeElement !== simSlider) simSlider.value = isSim ? bodySim.days : 0;
    document.getElementById("btnSimToggleFit")?.classList.toggle("active", bodySim.fitOverride === true);
    document.getElementById("btnSimToggleZen")?.classList.toggle("active", bodySim.zenOverride === true);
    document.getElementById("btnSimToggleSmoke")?.classList.toggle("active", bodySim.smokeOverride === true);
    document.getElementById("btnSimToggleSober")?.classList.toggle("active", bodySim.soberOverride === true);

    setHtml("bodyOrganTitle", bio.organTit);
    setTxt("bodyOrganStatus", organLightPreview ? "💡 Anteprima organo al 100% della salute" : bio.organSub);
    const fill = document.getElementById("bodyHealthFill"), dispPct = organLightPreview ? 100 : bio.pct;
    if (fill) {
      fill.style.width = `${dispPct}%`;
      fill.style.background = dispPct >= 70 ? "#4ade80" : (dispPct >= 40 ? "#fb923c" : "#ff2d55");
    }
    setTxt("bodyScoreBadge", pctStr);
    setTxt("bodyZoomPctTxt", `${bio.pct.toFixed(1).replace(".", ",")}% / 50%`);
    setTxt("bodyFullPctTxt", `${pctStr} / 100%`);
    applyBioBarVisual("bodyZoomFill", "bodyZoomPin", bio.zoomPct);
    applyBioBarVisual("bodyFullFill", "bodyFullPin", dispPct);
    setHtml("bodyBreakdownChips", renderBioChips(bio.chips));
    setTxt("bodyStat1Lbl", bio.stat1L);
    setTxt("bodyStat1Val", bio.stat1V);
    setHtml("bodyStat2Lbl", bio.stat2L);
    setTxt("bodyStat2Val", bio.stat2V);

    const sc = st.config.smokeClinical || {};
    setV("inpSmokeYears", st.config.smokeYears ?? 10);
    setV("inpBodySmokeAvg", st.config.avgDailyCigs ?? 12);
    setV("inpSmokeAge", sc.age ?? "");
    setV("inpSmokeQuitDate", st.config.smokeQuitDate || "");
    setV("selSmokeCough", sc.cough || "none");
    setV("selSmokeBreath", sc.breath || "none");
    setV("inpSmokeFev1", sc.fev1Pct ?? "");
    setV("inpSmokeFvc", sc.fvcPct ?? "");
    setV("inpSmokeSpo2", sc.spo2Pct ?? "");
    setV("inpSoberYears", st.config.alcohol?.years ?? 5);
    setV("inpBodySoberAvg", st.config.alcohol?.avgMonthlyDrinks ?? 8);
    setV("selSoberBinge", st.config.alcohol?.binge || "none");
    setV("selSoberSleep", st.config.alcohol?.sleep || "good");
    setV("inpFoodHeight", st.config.food?.heightCm ?? 175);
    setV("inpFoodWeight", st.config.food?.weightKg ?? 72);
    setV("inpFoodAge", st.config.food?.age ?? 30);
    setV("inpFoodWaist", st.config.food?.waistCm ?? "");
    setV("selFoodActivity", st.config.food?.activity || "mod");
    document.getElementById("btnFoodSexM")?.classList.toggle("active", (st.config.food?.sex || "M") === "M");
    document.getElementById("btnFoodSexF")?.classList.toggle("active", st.config.food?.sex === "F");
    if (m === "food") {
      const bmi = bio.bmi;
      setTxt("bodyBmiVal", bmi.toFixed(1).replace(".", ","));
      setTxt("bodyBmiCat", bmi < 18.5 ? "Sottopeso" : (bmi < 25 ? "Normopeso" : (bmi < 30 ? "Sovrappeso" : "Obesità")));
      setTxt("bodyFitBurnVal", bio.fitBurn.kcal > 0 ? `-${bio.fitBurn.kcal} kcal${bio.fitBurn.isDone ? " ✓" : " (prev.)"}` : "Riposo");
    }
    setV("inpPornYears", st.config.porn?.years ?? 5);
    setV("selPornDur", st.config.porn?.duration || "med");
    document.getElementById("btnBodyPornMale")?.classList.toggle("active", (st.config.porn?.anatomy || "male") === "male");
    document.getElementById("btnBodyPornFemale")?.classList.toggle("active", st.config.porn?.anatomy === "female");
    setV("inpBetYears", st.config.bet?.years ?? 3);
    setV("selBetStress", st.config.bet?.stress || "none");
    setV("inpFitRestBpm", st.config.fitnessBio?.restBpm ?? "");
    setV("inpZenStress", st.config.zenBio?.stress ?? 5);

    setHtml("bodyCrossImpacts", bio.cross.map(c => `<div class="body-cross-item ${c.pos ? "pos" : ""}"><span>${c.txt}</span></div>`).join(""));
    setHtml("bodyScienceSummaryBox", `${bio.clinHtml}<div class="sci-box"><div class="sci-box-hdr"><span>⏱️ Tappe Biologiche (${isObs ? "Solo Riduzione" : "Riduzione & Post-Stop"})</span><span>${bio.milestones.filter(x => x.ok).length}/${bio.milestones.length}</span></div><div class="sci-milestone-list">${bio.milestones.map(ms => `<div class="sci-milestone-item ${ms.ok ? "done" : ""}"><div class="sci-milestone-top"><span>${ms.ok ? "✅" : "⏳"} ${ms.l} — ${ms.t}</span><span class="sci-milestone-src">${ms.src}</span></div><div style="color:var(--dim);">${ms.d}</div></div>`).join("")}</div></div>`);
    setTxt("bodyDescText", bio.desc);
    window.PiggyScenes?.drawBodyHealth?.("bodySceneSvg", m, bio.pct, {
      previewFull: organLightPreview,
      anatomy: st.config?.porn?.anatomy || "male",
      isGain: false,
      isStable: false,
      smokeHurt: bio.smokeHurt,
      soberHurt: bio.soberHurt,
      fitnessBurn: bio.fitBurn.kcal,
      fitBonus: bio.fitBonus,
      zenBonus: bio.zenBonus,
      curStomachScale: bio.curStomachScale,
      targetStomachScale: bio.targetStomachScale,
      customCol: getModeColor("custom")
    });
  }

  onClick("hdrToggleBodySim", () => { document.getElementById("bodySimCard")?.classList.toggle("collapsed"); });
  document.querySelectorAll("#bodySimHorizonPills .sim-pbtn").forEach(b => {
    b.onclick = () => { bodySim.days = b.dataset.bdays === "live" ? null : Number(b.dataset.bdays); rBody(); };
  });
  document.getElementById("inpBodySimDays")?.addEventListener("input", e => { bodySim.days = Number(e.target.value) || 0; rBody(); });
  onClick("btnSimToggleFit", () => { bodySim.fitOverride = bodySim.fitOverride === true ? null : true; rBody(); });
  onClick("btnSimToggleZen", () => { bodySim.zenOverride = bodySim.zenOverride === true ? null : true; rBody(); });
  onClick("btnSimToggleSmoke", () => { bodySim.smokeOverride = bodySim.smokeOverride === true ? null : true; rBody(); });
  onClick("btnSimToggleSober", () => { bodySim.soberOverride = bodySim.soberOverride === true ? null : true; rBody(); });
  onClick("btnBodySimReset", () => {
    bodySim = { days: null, fitOverride: null, zenOverride: null, smokeOverride: null, soberOverride: null };
    organLightPreview = false;
    rBody();
    toast("🔄 Ripristinati dati reali!");
  });

  const bindBodyInp = (id, fn) => {
    const e = document.getElementById(id);
    if (e) {
      e.addEventListener(e.tagName === "SELECT" || e.type === "date" ? "change" : "input", ev => {
        fn(ev.target.value);
        save();
        rBody();
        rGlobalHealth();
        rLighthouse();
      });
    }
  };
  bindBodyInp("inpSmokeYears", v => { st.config.smokeYears = v === "" ? 0 : Math.max(0, Math.min(80, Math.round(Number(v) || 0))); });
  bindBodyInp("inpBodySmokeAvg", v => {
    if (v === "") return;
    const n = Math.max(0, Math.min(120, Math.round(Number(v) || 0)));
    st.config.avgDailyCigs = n;
    if (n >= 1) st.planTargets = buildGradualSmokeWeeks(n, Math.max(1, Math.ceil((st.planTargets?.length || 4) / 4)));
    rPlan(); rWeeks(); rHome();
  });
  bindBodyInp("inpSmokeQuitDate", v => { st.config.smokeQuitDate = v || ""; });
  bindBodyInp("inpSmokeAge", v => { st.config.smokeClinical.age = v === "" ? null : Math.max(14, Math.min(110, Math.round(Number(v) || 0))); });
  bindBodyInp("selSmokeCough", v => { st.config.smokeClinical.cough = v; });
  bindBodyInp("selSmokeBreath", v => { st.config.smokeClinical.breath = v; });
  bindBodyInp("inpSmokeFev1", v => { st.config.smokeClinical.fev1Pct = v === "" ? null : Math.max(10, Math.min(150, Math.round(Number(v) || 0))); });
  bindBodyInp("inpSmokeFvc", v => { st.config.smokeClinical.fvcPct = v === "" ? null : Math.max(10, Math.min(150, Math.round(Number(v) || 0))); });
  bindBodyInp("inpSmokeSpo2", v => { st.config.smokeClinical.spo2Pct = v === "" ? null : Math.max(50, Math.min(100, Math.round(Number(v) || 0))); });
  bindBodyInp("inpSoberYears", v => { st.config.alcohol.years = Math.max(0, Math.min(70, Math.round(Number(v) || 0))); });
  bindBodyInp("inpBodySoberAvg", v => {
    const m = Math.max(0, Math.min(500, Math.round(Number(v) || 0)));
    st.config.alcohol.avgMonthlyDrinks = m;
    st.config.alcohol.avgDailyDrinks = rD4(m / 30);
    st.weekPrograms.sober = buildGradualWeeklyLimits(m, Math.max(1, Math.ceil((st.weekPrograms.sober?.length || 8) / 4)));
    rPlan(); rHome();
  });
  bindBodyInp("selSoberBinge", v => { st.config.alcohol.binge = v; });
  bindBodyInp("selSoberSleep", v => { st.config.alcohol.sleep = v; });
  bindBodyInp("inpFoodHeight", v => { st.config.food.heightCm = Math.max(100, Math.min(240, Math.round(Number(v) || 175))); });
  bindBodyInp("inpFoodWeight", v => { st.config.food.weightKg = Math.max(30, Math.min(260, Number(v) || 72)); });
  bindBodyInp("inpFoodAge", v => { st.config.food.age = Math.max(14, Math.min(100, Math.round(Number(v) || 30))); });
  bindBodyInp("inpFoodWaist", v => { st.config.food.waistCm = v === "" ? null : Math.max(45, Math.min(200, Math.round(Number(v) || 0))); });
  bindBodyInp("selFoodActivity", v => { st.config.food.activity = v; });
  onClick("btnFoodSexM", () => { st.config.food.sex = "M"; save(); rBody(); rGlobalHealth(); rLighthouse(); });
  onClick("btnFoodSexF", () => { st.config.food.sex = "F"; save(); rBody(); rGlobalHealth(); rLighthouse(); });
  bindBodyInp("inpPornYears", v => { st.config.porn.years = Math.max(0, Math.min(60, Math.round(Number(v) || 0))); });
  bindBodyInp("selPornDur", v => { st.config.porn.duration = v; });
  onClick("btnBodyPornMale", () => { st.config.porn.anatomy = "male"; save(); rBody(); });
  onClick("btnBodyPornFemale", () => { st.config.porn.anatomy = "female"; save(); rBody(); });
  bindBodyInp("inpBetYears", v => { st.config.bet.years = Math.max(0, Math.min(60, Math.round(Number(v) || 0))); });
  bindBodyInp("selBetStress", v => { st.config.bet.stress = v; });
  bindBodyInp("inpFitRestBpm", v => { st.config.fitnessBio.restBpm = v === "" ? null : Math.max(35, Math.min(130, Math.round(Number(v) || 0))); });
  bindBodyInp("inpZenStress", v => { st.config.zenBio.stress = Math.max(1, Math.min(10, Math.round(Number(v) || 5))); });

  function rGarage() {
    setHtml("garageCornerBalance", fZ(st.vaultEarningsTotal));
    window.PiggyScenes?.drawGarage("garageSceneSvg", { bike: st.garage.bike.owned, moto: st.garage.moto.owned, car: st.garage.car.owned });
    let fleetVal = 0;
    GARAGE_DEF.forEach(v => { if (st.garage[v.id].owned) fleetVal += getVehicleValue(v, st.garage[v.id]); });
    setHtml("garageProfitSummary", `Valore Flotta: ${fZ(fleetVal)}`);
    const list = document.getElementById("garageVehicleList"); if (!list) return;
    const now = Date.now();
    list.innerHTML = GARAGE_DEF.map(v => {
      const g = st.garage[v.id], curVal = getVehicleValue(v, g), bonus = curVal - v.cost, p = g.progress || 0, d = g.daysActive || 0;
      const streakTxt = (g.owned && !g.selling) ? (p < v.objs[0].req ? `⏳ Giorno ${d}/7` : (p < v.objs[1].req ? `⏳ Giorno ${d}/14` : (p < v.objs[2].req ? `⏳ Giorno ${d}/30` : "🏆 Max!"))) : "";
      const objHtml = v.objs.map(o => `<div class="obj-item"><div class="obj-row ${p >= o.req ? "done" : ""}"><span>${p >= o.req ? "✅" : "🎯"} ${o.label}</span><span>+${fZPlain(o.bonus)} (${Math.min(p, o.req)}/${o.req})</span></div><div class="obj-track"><div class="obj-fill" style="width:${Math.min(100, Math.round((p / o.req) * 100))}%"></div></div></div>`).join("");
      const act = !g.owned
        ? `<div class="v-actions"><span class="v-sub">Prezzo: <strong style="color:var(--gold2);">${fZ(v.cost)}</strong></span><button class="blux" style="width:auto;padding:8px 14px;" onclick="window.buyVehicle('${v.id}')">🛒 Compra</button></div>`
        : (g.selling
          ? `<div class="v-selling-box">⏳ In vendita per <strong>${fZ(g.sellPrice || curVal)}</strong> • ${Math.floor(Math.max(0, g.sellTargetTs - now) / 86400000)}g</div>`
          : `<div class="v-actions"><span class="v-sub">Valore: <strong style="color:var(--green);">${fZ(curVal)}</strong></span><button class="blux green" style="width:auto;padding:8px 14px;" onclick="window.sellVehicle('${v.id}')">🤝 Vendi</button></div>`);
      return `<div class="v-card ${g.selling ? "selling" : (g.owned ? "owned" : "")}"><div class="v-top"><div class="v-ico">${v.ico}</div><div class="v-meta"><div class="v-name">${v.name}</div><div class="v-sub">${v.desc}</div>${streakTxt ? `<span class="v-streak-pill">${streakTxt}</span>` : ""}</div><div class="v-price-col"><div class="v-cur-price">${fZ(curVal)}</div><div class="v-delta">${bonus > 0 ? `+${fZPlain(bonus)}` : `Base ${fZPlain(v.cost)}`}</div></div></div><div class="obj-list">${objHtml}</div>${act}</div>`;
    }).join("");
  }
  window.buyVehicle = id => {
    const v = GARAGE_DEF.find(x => x.id === id);
    if (!v || st.garage[id].owned) return;
    if (st.vaultEarningsTotal < v.cost) { toast(`⚠️ Servono ${fZPlain(v.cost)}!`); return; }
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal - v.cost);
    st.garage[id] = { owned: true, progress: 0, daysActive: 0, selling: false, sellTargetTs: 0, sellPrice: v.cost };
    st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: v.ico, label: `Acquisto ${v.name}`, amountText: `-${fZPlain(v.cost)}` });
    save(); renderAll(); toast(`${v.ico} ${v.name} nel Garage!`);
  };
  window.sellVehicle = id => {
    const v = GARAGE_DEF.find(x => x.id === id), g = st.garage[id];
    if (!v || !g?.owned || g.selling) return;
    g.selling = true;
    g.sellPrice = getVehicleValue(v, g);
    g.sellTargetTs = Date.now() + (1 + Math.floor(Math.random() * 7)) * 86400000;
    save(); renderAll(); toast(`🤝 ${v.name} in vendita!`);
  };

  function rWallet() {
    const activeBad = getBadHabits(), sf = st.walletSavedFilters || { smoke: true }, df = st.walletDedicatedFilters || { fitness: true, zen: false };
    const selectedSaved = [...activeBad, "custom"].filter(b => sf[b]);
    let savedEuroSum = 0;
    selectedSaved.forEach(b => { if (isEuroMode(b)) savedEuroSum += getModeBalance(b); });
    if (selectedSaved.length === 0) { setTxt("statsSavedTotal", "0,00 €"); setTxt("statsSavedPending", "Nessuno"); setTxt("savedStatsHeading", "💰 Seleziona"); }
    else if (selectedSaved.length === 1) {
      const b = selectedSaved[0];
      setHtml("statsSavedTotal", b === "custom" ? `🫧 ${fOxy(getOxygenBreakdown().totalOxy)}` : fmtModeVal(getModeBalance(b), b, true));
      setTxt("statsSavedPending", `Solo ${b === "custom" ? "Good Habit" : b}`);
      setTxt("savedStatsHeading", `Stats ${b === "custom" ? "GOOD HABIT" : b.toUpperCase()}`);
    } else {
      setHtml("statsSavedTotal", fE(rD4(savedEuroSum)));
      setTxt("statsSavedPending", selectedSaved.map(x => x === "custom" ? "Good" : x[0].toUpperCase() + x.slice(1)).join(" + "));
      setTxt("savedStatsHeading", "💰 Risparmiato");
    }
    WALLET_SAVED_MODES.forEach(bh => document.getElementById(`walletShow${bh[0].toUpperCase() + bh.slice(1)}`)?.classList.toggle("active", !!sf[bh]));
    const fitMin = Math.max(0, Number(st.balances.fitness) || 0), zenMin = Math.max(0, Number(st.balances.zen) || 0);
    if (df.fitness && df.zen) { setTxt("walletDedicatedMinutes", `${fmtMin(rD2(fitMin + zenMin))} min`); setTxt("walletMinutesBreakdown", "Fitness + Zen"); setTxt("dedicatedStatsHeading", "⏳ Fitness + Zen"); }
    else if (df.fitness) { setTxt("walletDedicatedMinutes", `${fmtMin(rD2(fitMin))} min`); setTxt("walletMinutesBreakdown", "Solo Fitness"); setTxt("dedicatedStatsHeading", "💪 Stats Fitness"); }
    else if (df.zen) { setTxt("walletDedicatedMinutes", `${fmtMin(rD2(zenMin))} min`); setTxt("walletMinutesBreakdown", "Solo Zen"); setTxt("dedicatedStatsHeading", "🧘 Stats Zen"); }
    else { setTxt("walletDedicatedMinutes", "0 min"); setTxt("walletMinutesBreakdown", "Nessuno"); setTxt("dedicatedStatsHeading", "⏳ Seleziona"); }
    document.getElementById("walletShowFitness")?.classList.toggle("active", !!df.fitness);
    document.getElementById("walletShowZen")?.classList.toggle("active", !!df.zen);
    setHtml("statsEarnedTotal", fZ(st.vaultEarningsTotal));
    setTxt("statsEarnedPending", `+${fZNum(st.todayVideoEarnings)} Z oggi`);
    document.querySelectorAll(".rbtn").forEach(b => b.classList.toggle("active", Number(b.dataset.range) === st.statsRange));
    document.getElementById("cardContoRisparmiato")?.classList.toggle("selected", st.activeStatsPanel === "saved");
    document.getElementById("cardContoDedicato")?.classList.toggle("selected", st.activeStatsPanel === "dedicated");
    document.getElementById("cardContoGuadagnato")?.classList.toggle("selected", st.activeStatsPanel === "earned");
    document.getElementById("panelStatsSaved")?.classList.toggle("open", st.activeStatsPanel === "saved");
    document.getElementById("panelStatsDedicated")?.classList.toggle("open", st.activeStatsPanel === "dedicated");
    document.getElementById("panelStatsEarned")?.classList.toggle("open", st.activeStatsPanel === "earned");

    const s = getSeries(st.statsRange || 7);
    let sp = 0, av = 0, ts = 0;
    const avgD = (st.config.alcohol?.avgMonthlyDrinks || 8) / 30;
    s.forEach(d => {
      if (sf.smoke) { sp += Math.max(0, d.savedCigs || 0); av += Math.max(0, (st.config.avgDailyCigs || 1) - (d.smoked || 0)); ts += d.smoked || 0; }
      if (sf.sober) { const lim = d.soberTarget ?? rD2(getWeekProgram("sober").limit / 7); sp += Math.max(0, lim - (d.sober || 0)); av += Math.max(0, avgD - (d.sober || 0)); ts += d.sober || 0; }
      if (sf.bet) { const lim = d.betTarget ?? rD2(getWeekProgram("bet").limit / 7); sp += Math.max(0, lim - (d.bet || 0)); av += Math.max(0, lim - (d.bet || 0)); ts += d.bet || 0; }
      if (sf.custom) { const lim = d.customTarget ?? getSavingBaseTarget("custom"); sp += Math.max(0, lim - (d.custom || 0)); ts += d.custom || 0; }
      if (sf.food) ts += d.food || 0;
    });
    setTxt("statSavedPlanCigs", rD2(sp));
    setTxt("statAvoidedCigs", rD2(av));
    setTxt("statAvgCigsDay", (ts / Math.max(1, s.length)).toFixed(1).replace(".", ","));
    setTxt("statWaterBoughtLbl", selectedSaved.length === 1 ? `Totale ${selectedSaved[0] === "custom" ? "Oxy" : selectedSaved[0]}` : "Totale € Attivi");
    setHtml("statWaterBought", selectedSaved.length === 1 ? (selectedSaved[0] === "custom" ? fOxy(getOxygenBreakdown().totalOxy) : fmtModeVal(getModeBalance(selectedSaved[0]), selectedSaved[0], true)) : fE(rD4(savedEuroSum)));
    const fitPlan = getWeekProgram("fitness", st.currentDayKey), zenPlan = getWeekProgram("zen", st.currentDayKey);
    const planDay = (df.fitness ? (fitPlan.minutes * Math.max(1, fitPlan.sessions)) / 7 : 0) + (df.zen ? (zenPlan.minutes * Math.max(1, zenPlan.sessions)) / 7 : 0);
    setTxt("statDedAvail", `${fmtMin(rD2((df.fitness ? fitMin : 0) + (df.zen ? zenMin : 0)))} min`);
    setTxt("statDedPlan", `${fmtMin(Math.round(planDay * 10) / 10)} min`);
    setTxt("statDedPeriod", `${fmtMin(s.reduce((acc, d) => acc + (df.fitness ? Number(d.fitness || 0) : 0) + (df.zen ? Number(d.zen || 0) : 0), 0))} min`);
    setTxt("statDedSessions", String((df.fitness ? ((st.monthSessionCounts?.fitness || 0) + (st.sessionsToday?.fitness || 0)) : 0) + (df.zen ? ((st.monthSessionCounts?.zen || 0) + (st.sessionsToday?.zen || 0)) : 0)));
    setHtml("statEarnedTotal", fZ(st.vaultEarningsTotal));
    setHtml("statFertBought", fZ(st.fertPurchased || 0));
    setHtml("statBunkerTotal", fZ(st.bunker.totalDeposited || 0));
    setHtml("statWithdrawnTotal", fZ(st.withdrawnTotal || 0));
    let totalAllEuro = 0;
    activeBad.forEach(bh => { if (isEuroMode(bh)) totalAllEuro += getModeBalance(bh); });
    setTxt("genTotalHeader", fE(rD4(totalAllEuro + (st.vaultEarningsTotal * 0.01))));
    if (document.getElementById("savedChartWrap")) document.getElementById("savedChartWrap").style.display = selectedSaved.length > 0 ? "block" : "none";
    if (document.getElementById("dedicatedChartWrap")) document.getElementById("dedicatedChartWrap").style.display = (df.fitness || df.zen) ? "block" : "none";
    if (st.activeStatsPanel === "saved" && selectedSaved.length > 0) drawSaved(s, sf);
    if (st.activeStatsPanel === "dedicated" && (df.fitness || df.zen)) drawDedicatedMinutes(s, df);
    if (st.activeStatsPanel === "earned") drawEarned(s);
    drawGen(s); renderProgressRing(sp);
    document.querySelectorAll(".hfilter-btn").forEach(b => b.classList.toggle("active", b.dataset.filter === (st.historyFilter || "all")));
    const lg = document.getElementById("tokenLog");
    if (lg) {
      const filtered = st.tokenHistory.filter(t => st.historyFilter === "in"
        ? (t.type === "earnings" || (t.type === "tobacco" && t.amount > 0) || (t.type === "purchase" && String(t.amountText).startsWith("+")))
        : (st.historyFilter === "out" ? ((t.type === "purchase" && !String(t.amountText).startsWith("+")) || (t.type === "tobacco" && t.amount < 0)) : true));
      lg.innerHTML = !filtered.length
        ? `<div style="text-align:center;color:var(--dim);font-size:.8rem;padding:10px;">Nessun movimento.</div>`
        : filtered.map(t => {
          if (t.type === "earnings") return `<div class="titem earn"><div><strong>🫙 ${dShort(t.date)}</strong> • ${t.label || `Video (${t.videosCount || 0})`}</div><strong style="color:var(--green);">+${fZ(t.amount)}</strong></div>`;
          if (t.type === "purchase") { const ip = String(t.amountText).startsWith("+"); return `<div class="titem ${ip ? "earn" : "neg"}"><div><strong>${t.icon || "🛒"} ${dShort(t.date)}</strong> • ${t.label}</div><strong style="color:${ip ? "var(--green)" : "var(--blue)"};">${t.amountText}</strong></div>`; }
          const neg = t.amount < 0;
          return `<div class="titem ${neg ? "neg" : ""}"><div><strong>🐷 ${dShort(t.date)}</strong> • ${neg ? `${Math.abs(t.savedCigs)} oltre` : `${t.savedCigs} risp.`}</div><strong style="color:${neg ? "var(--red)" : "var(--gold2)"};">${neg ? "" : "+"}${fEG(t.amount)}</strong></div>`;
        }).join("");
    }
  }
  function drawDedicatedMinutes(data, df = { fitness: true, zen: false }) {
    const svg = document.getElementById("dedicatedMinutesChartSvg"), tip = document.getElementById("dedicatedMinutesChartTip"), leg = document.getElementById("dedicatedChartLegend");
    if (!svg) return;
    svg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg", W = 340, H = 170, L = 30, R = 10, T = 12, B = 24, pw = W - L - R, ph = H - T - B;
    const fitPlan = getWeekProgram("fitness", st.currentDayKey), zenPlan = getWeekProgram("zen", st.currentDayKey);
    const plannedTotal = (df.fitness ? (fitPlan.minutes * Math.max(1, fitPlan.sessions)) / 7 : 0) + (df.zen ? (zenPlan.minutes * Math.max(1, zenPlan.sessions)) / 7 : 0);
    const vals = data.map(d => ({ label: dShort(d.date), fit: Math.max(0, Number(d.fitness || 0)), zen: Math.max(0, Number(d.zen || 0)), plan: plannedTotal }));
    const max = Math.max(10, ...vals.map(x => Math.max(x.plan, df.fitness ? x.fit : 0, df.zen ? x.zen : 0))) * 1.15;
    const x = i => L + (vals.length <= 1 ? pw / 2 : pw * i / (vals.length - 1)), y = v => T + ph - (v / max) * ph;
    for (let i = 0; i <= 4; i++) {
      const yy = T + ph * i / 4, ln = document.createElementNS(ns, "line");
      ln.setAttribute("x1", L); ln.setAttribute("x2", W - R); ln.setAttribute("y1", yy); ln.setAttribute("y2", yy);
      ln.setAttribute("stroke", "rgba(255,255,255,.09)"); ln.setAttribute("stroke-dasharray", "3 3");
      svg.appendChild(ln);
    }
    const drawL = (fn, col, dash) => {
      if (!vals.length) return;
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", vals.length === 1 ? `M ${L} ${y(fn(vals[0]))} L ${W - R} ${y(fn(vals[0]))}` : vals.map((v, i) => `${i ? "L" : "M"} ${x(i)} ${y(fn(v))}`).join(" "));
      p.setAttribute("fill", "none"); p.setAttribute("stroke", col); p.setAttribute("stroke-width", dash ? "1.8" : "2.6");
      if (dash) p.setAttribute("stroke-dasharray", "5 4");
      svg.appendChild(p);
      if (!dash) vals.forEach((v, i) => {
        const dot = document.createElementNS(ns, "circle");
        dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(fn(v))); dot.setAttribute("r", "4"); dot.setAttribute("fill", col);
        dot.onclick = () => { if (tip) tip.textContent = `${v.label}: ${fmtMin(fn(v))} min`; };
        svg.appendChild(dot);
      });
    };
    drawL(v => v.plan, "#a78bfa", true);
    if (df.fitness) drawL(v => v.fit, MODE_COLORS.fitness.col);
    if (df.zen) drawL(v => v.zen, MODE_COLORS.zen.col);
    if (leg) leg.innerHTML = `<span><i class="ldot" style="background:#a78bfa;"></i>Piano</span>${df.fitness ? `<span><i class="ldot" style="background:${MODE_COLORS.fitness.col};"></i>Fitness</span>` : ""}${df.zen ? `<span><i class="ldot" style="background:${MODE_COLORS.zen.col};"></i>Zen</span>` : ""}`;
  }
  function renderProgressRing(savedUnits) {
    const pct = Math.min(100, Math.round(((Math.min(1, getModeBalance("smoke") / 10) + Math.min(1, savedUnits / 20) + Math.min(1, st.vaultEarningsTotal / 100)) / 3) * 100));
    document.getElementById("ringArc")?.setAttribute("stroke-dashoffset", String(251.2 - (251.2 * pct) / 100));
    setTxt("ringPctText", pct + "%");
    setHtml("ringList", `<div>${getModeBalance("smoke") >= 10 ? "✅" : "🟡"} 10 € (${fE(Math.min(10, Math.max(0, getModeBalance("smoke"))))})</div><div>${savedUnits >= 20 ? "✅" : "🔵"} 20 unità (${Math.min(20, Math.round(savedUnits))}/20)</div><div>${st.vaultEarningsTotal >= 100 ? "✅" : "🟢"} 100 <span class="sl-z">Z</span></div>`);
  }
  function drawSaved(data, sf = { smoke: true, sober: false }) {
    const svg = document.getElementById("savedChartSvg"), tip = document.getElementById("savedChartTip");
    if (!svg) return;
    svg.innerHTML = "";
    const val = d => (sf.smoke ? (d.smoked || 0) : 0) + (sf.sober ? (d.sober || 0) : 0) + (sf.bet ? (d.bet || 0) : 0) + (sf.custom ? (d.custom || 0) : 0) + (sf.food ? ((d.food || 0) / 100) : 0);
    const target = d => (sf.smoke ? (d.target || 0) : 0) + (sf.sober ? (d.soberTarget ?? rD2(getWeekProgram("sober").limit / 7)) : 0) + (sf.bet ? (d.betTarget ?? rD2(getWeekProgram("bet").limit / 7)) : 0) + (sf.custom ? (d.customTarget ?? getSavingBaseTarget("custom")) : 0) + (sf.food ? (getDispTarget("food") / 100) : 0);
    const W = 340, H = 190, pL = 28, pR = 34, pT = 14, pB = 26, pW = W - pL - pR, pH = H - pT - pB, ns = "http://www.w3.org/2000/svg";
    const gX = i => data.length <= 1 ? pL + pW / 2 : pL + (pW * i) / (data.length - 1), mxC = Math.max(4, Math.ceil(data.reduce((m, d) => Math.max(m, val(d), target(d)), 5) * 1.15)), gYC = v => pT + pH - (v / mxC) * pH;
    const bld = fn => data.map((d, i) => (i === 0 ? "M " : " L ") + `${gX(i)} ${fn(d)}`).join(""), pt = document.createElementNS(ns, "path");
    pt.setAttribute("d", data.length === 1 ? `M ${pL} ${gYC(target(data[0]))} L ${W - pR} ${gYC(target(data[0]))}` : bld(d => gYC(target(d))));
    pt.setAttribute("fill", "none"); pt.setAttribute("stroke", "#c056be"); pt.setAttribute("stroke-width", "1.8"); pt.setAttribute("stroke-dasharray", "5 4");
    svg.appendChild(pt);
    if (data.length > 1) {
      const ps = document.createElementNS(ns, "path");
      ps.setAttribute("d", bld(d => gYC(val(d))));
      ps.setAttribute("fill", "none"); ps.setAttribute("stroke", "#38bdf8"); ps.setAttribute("stroke-width", "2.8");
      svg.appendChild(ps);
    }
    data.forEach((d, i) => {
      const dc = document.createElementNS(ns, "circle");
      dc.setAttribute("cx", gX(i)); dc.setAttribute("cy", gYC(val(d))); dc.setAttribute("r", "5");
      dc.setAttribute("fill", "#05030b"); dc.setAttribute("stroke", "#38bdf8"); dc.setAttribute("stroke-width", "2.2");
      dc.onclick = () => { if (tip) tip.textContent = `${dShort(d.date)}: ${rD2(val(d))}/${rD2(target(d))}`; };
      svg.appendChild(dc);
    });
  }
  function drawEarned(data) {
    let r = 0;
    const pts = data.map(d => { const g = rD4((d.videoEarnings || 0) * 0.01); r = rD4(r + g); return { label: dShort(d.date), day: g, cum: r }; });
    drawAreaChart(document.getElementById("earnedChartSvg"), document.getElementById("earnedChartTip"), pts, "#38bdf8", p => `${p.label}: ${fE(p.cum)}`);
  }
  function drawGen(data) {
    let r = 0;
    const pts = data.map(d => { const sobE = ((d.soberTarget ?? rD2(getWeekProgram("sober").limit / 7)) - (d.sober || 0)) * soberDrinkValue(), g = rD4((d.tokenValue || 0) + sobE + ((d.videoEarnings || 0) * 0.01)); r = rD4(r + g); return { label: dShort(d.date), day: g, cum: r }; });
    drawAreaChart(document.getElementById("generalChartSvg"), document.getElementById("generalChartTip"), pts, "#38bdf8", p => `${p.label}: Totale ${fE(p.cum)}`);
  }
  function drawAreaChart(svg, tip, pts, cCol, tipFn) {
    if (!svg) return;
    svg.innerHTML = "";
    const W = 340, H = 190, pL = 38, pR = 14, pT = 14, pB = 26, pW = W - pL - pR, pH = H - pT - pB, ns = "http://www.w3.org/2000/svg";
    const gX = i => pts.length <= 1 ? pL + pW / 2 : pL + (pW * i) / (pts.length - 1);
    let mn = Math.min(0, pts.reduce((m, p) => Math.min(m, p.cum, p.day), 0)), mx = Math.max(0.05, pts.reduce((m, p) => Math.max(m, p.cum, p.day), 0) * 1.2);
    if (mx === mn) mx = mn + 0.1;
    const gY = v => pT + pH - ((v - mn) / (mx - mn)) * pH;
    if (pts.length > 1) {
      const pc = document.createElementNS(ns, "path");
      pc.setAttribute("d", pts.map((p, i) => (i === 0 ? "M " : " L ") + `${gX(i)} ${gY(p.cum)}`).join(""));
      pc.setAttribute("fill", "none"); pc.setAttribute("stroke", cCol); pc.setAttribute("stroke-width", "3");
      svg.appendChild(pc);
    }
    pts.forEach((p, i) => {
      const dt = document.createElementNS(ns, "circle");
      dt.setAttribute("cx", gX(i)); dt.setAttribute("cy", gY(p.cum)); dt.setAttribute("r", "5");
      dt.setAttribute("fill", "#05030b"); dt.setAttribute("stroke", cCol); dt.setAttribute("stroke-width", "2.4");
      dt.onclick = () => { if (tip) tip.textContent = tipFn(p); };
      svg.appendChild(dt);
    });
  }

  const getBunkerValue = () => rD2((st.bunker.base || 0) * (1 + ((st.bunker.daysAged || 0) * 0.001)));
  const CAMPS = [
    { id: "8h", n: "Tappa 1: CO dimezzato (8h)", h: 8, pct: 0.05, meter: "80m", bonus: "5% Bunker", medShort: "Carbossiemoglobina -50%", medFull: "Dopo 8 ore il monossido di carbonio (CO) si dimezza liberando ossigeno." },
    { id: "24h", n: "Tappa 2: Clearance CO (24h)", h: 24, pct: 0.10, meter: "180m", bonus: "10% Bunker", medShort: "CO azzerato", medFull: "A 24 ore il monossido di carbonio è eliminato completamente dal sangue." },
    { id: "48h", n: "Tappa 3: Recettori (48h)", h: 48, pct: 0.15, meter: "320m", bonus: "15% Bunker", medShort: "Olfatto e gusto", medFull: "A 48 ore la nicotina crolla e i recettori sensoriali si rigenerano." },
    { id: "72h", n: "Tappa 4: Bronchi (72h)", h: 72, pct: 0.20, meter: "500m", bonus: "20% Bunker", medShort: "Broncodilatazione", medFull: "A 72 ore i bronchi si rilassano aumentando la capacità respiratoria." },
    { id: "30d", n: "Tappa 5: Ciglia (30g)", h: 720, pct: 0.50, meter: "1.200m", bonus: "50% Rimanente", medShort: "Epitelio ciliato", medFull: "In 30 giorni le ciglia respiratorie ricrescono migliorando la rimozione del muco." },
    { id: "360d", n: "Cima: Cuore (360g)", h: 8640, pct: 1.00, meter: "3.600m", bonus: "100% Bunker!", medShort: "Rischio cardiaco -50%", medFull: "A 1 anno il rischio coronarico si dimezza rispetto a chi continua a fumare." }
  ];
  function getRequiredSessionsForCamp(mode, hours) {
    if (!MODE_META[mode]?.isTime) return 0;
    const perWeek = Math.max(1, Number(getWeekProgram(mode, st.currentDayKey).sessions) || 3), days = hours / 24;
    return days < 7 ? Math.max(1, Math.round((days / 7) * perWeek)) : Math.max(1, Math.floor(days / 7) * perWeek);
  }
  function getModeCamps() {
    const base = CAMPS.map(x => ({ ...x })), m = st.activeMode || "smoke";
    if (m === "smoke") return base.map(c => ({ ...c, reqSessions: 0 }));
    const sets = {
      sober: [
        { h: 24, n: "Tappa 1: Etanolo (24h)", meter: "100m", medShort: "Smaltimento etanolo", medFull: "Il fegato completa ADH/ALDH." },
        { h: 72, n: "Tappa 2: GABA (72h)", meter: "240m", medShort: "Stabilità cerebrale", medFull: "I recettori GABA-A si riequilibrano." },
        { h: 168, n: "Tappa 3: REM (7g)", meter: "450m", medShort: "Sonno profondo", medFull: "Si ripristina il ciclo NREM/REM." },
        { h: 720, n: "Tappa 4: Fegato (30g)", meter: "1.200m", medShort: "Calo lipidi epatici", medFull: "Migliorano le transaminasi." },
        { h: 2160, n: "Tappa 5: D2 (90g)", meter: "2.200m", medShort: "Tono dopaminergico", medFull: "I recettori D2 recuperano autocontrollo." },
        { h: 8640, n: "Cima: Protezione (360g)", meter: "3.600m", medShort: "Rimodellamento", medFull: "Un anno senza alcol protegge cuore e fegato." }
      ],
      food: [
        { h: 24, n: "Tappa 1: Glicemia (24h)", meter: "100m", medShort: "Picchi glicemici", medFull: "Si stabilizzano i picchi di insulina." },
        { h: 72, n: "Tappa 2: Sazietà (72h)", meter: "240m", medShort: "Leptina & Grelina", medFull: "Si riequilibra il segnale di sazietà." },
        { h: 168, n: "Tappa 3: Microbiota (7g)", meter: "450m", medShort: "Digestione", medFull: "Meno gonfiore e flora più equilibrata." },
        { h: 720, n: "Tappa 4: Insulina (30g)", meter: "1.200m", medShort: "Sensibilità insulinica", medFull: "Migliora la risposta metabolica." },
        { h: 2160, n: "Tappa 5: Metabolismo (90g)", meter: "2.200m", medShort: "Composizione", medFull: "Adattamento stabile del metabolismo." },
        { h: 8640, n: "Cima: Equilibrio (360g)", meter: "3.600m", medShort: "Longevità", medFull: "Un anno di nutrizione consapevole." }
      ],
      porn: [
        { h: 24, n: "Tappa 1: Calma (24h)", meter: "100m", medShort: "Reset impulso", medFull: "Si spezza il loop dopaminergico immediato." },
        { h: 72, n: "Tappa 2: Prefrontale (72h)", meter: "240m", medShort: "Autocontrollo", medFull: "Cala la sovrastimolazione visiva." },
        { h: 168, n: "Tappa 3: Lucidità (7g)", meter: "450m", medShort: "Energia mentale", medFull: "Maggiore focus e reattività naturale." },
        { h: 720, n: "Tappa 4: Recettori (30g)", meter: "1.200m", medShort: "Recettori D2", medFull: "Si ristabilisce la sensibilità al piacere reale." },
        { h: 2160, n: "Tappa 5: Reboot (90g)", meter: "2.200m", medShort: "Neuroplasticità", medFull: "Nuove vie neurali consolidate." },
        { h: 8640, n: "Cima: Libertà (360g)", meter: "3.600m", medShort: "Padronanza", medFull: "Pieno controllo dell'attenzione." }
      ],
      bet: [
        { h: 24, n: "Tappa 1: Distacco (24h)", meter: "100m", medShort: "Stop all'impulso", medFull: "Si interrompe la ricerca compulsiva." },
        { h: 72, n: "Tappa 2: Adrenalina (72h)", meter: "240m", medShort: "Calma nervosa", medFull: "Diminuisce il picco adrenergico." },
        { h: 168, n: "Tappa 3: Budget (7g)", meter: "450m", medShort: "Chiarezza finanziaria", medFull: "Prima settimana protetta." },
        { h: 720, n: "Tappa 4: D2 (30g)", meter: "1.200m", medShort: "Reset dopamina", medFull: "Torna il piacere per obiettivi reali." },
        { h: 2160, n: "Tappa 5: Stabilità (90g)", meter: "2.200m", medShort: "Nuove abitudini", medFull: "Controllo solido dello stress." },
        { h: 8640, n: "Cima: Libertà (360g)", meter: "3.600m", medShort: "Padronanza totale", medFull: "Un anno libero dal gioco." }
      ],
      custom: [
        { h: 24, n: "Tappa 1: 24h", meter: "100m", medShort: "Consapevolezza", medFull: "Prime 24 ore." },
        { h: 72, n: "Tappa 2: 72h", meter: "240m", medShort: "Controllo", medFull: "Superato il picco iniziale." },
        { h: 168, n: "Tappa 3: 7g", meter: "450m", medShort: "Prima settimana", medFull: "Nuovo equilibrio." },
        { h: 720, n: "Tappa 4: 30g", meter: "1.200m", medShort: "Nuova normalità", medFull: "Un mese intero." },
        { h: 2160, n: "Tappa 5: 90g", meter: "2.200m", medShort: "Forza mentale", medFull: "Tre mesi stabili." },
        { h: 8640, n: "Cima: 360g", meter: "3.600m", medShort: "Vittoria annuale", medFull: "Un anno di coerenza." }
      ],
      fitness: [
        { h: 72, n: "Tappa 1: GLUT4 (72h)", meter: "120m", medShort: "Glucosio muscolare", medFull: "Aumentano GLUT4 e mTOR." },
        { h: 168, n: "Tappa 2: Motorio (7g)", meter: "300m", medShort: "Coordinazione", medFull: "Migliore reclutamento motorio." },
        { h: 504, n: "Tappa 3: Mitocondri (21g)", meter: "700m", medShort: "Biogenesi PGC-1α", medFull: "Nuovi mitocondri muscolari." },
        { h: 1440, n: "Tappa 4: VO2 Max (60g)", meter: "1.400m", medShort: "Capillarizzazione", medFull: "Aumenta la densità capillare." },
        { h: 4320, n: "Tappa 5: Ipertrofia (180g)", meter: "2.500m", medShort: "Tendini e ossa", medFull: "Rinforzo di massa magra e ossea." },
        { h: 8640, n: "Cima: Cuore d'Atleta (360g)", meter: "3.600m", medShort: "Longevità", medFull: "Frequenza basale ridotta e cuore forte." }
      ],
      zen: [
        { h: 48, n: "Tappa 1: Nervo Vago (48h)", meter: "100m", medShort: "Tono parasimpatico", medFull: "Sale la HRV con il respiro lento." },
        { h: 168, n: "Tappa 2: Asse HPA (7g)", meter: "280m", medShort: "Calo cortisolo", medFull: "Meno reattività allo stress serale." },
        { h: 504, n: "Tappa 3: Amigdala (21g)", meter: "680m", medShort: "Meno allerta", medFull: "Cala l'iperattività dell'amigdala." },
        { h: 1440, n: "Tappa 4: Corteccia (60g)", meter: "1.400m", medShort: "Focus esecutivo", medFull: "Più spessore prefrontale." },
        { h: 4320, n: "Tappa 5: DMN (180g)", meter: "2.500m", medShort: "Meno rimuginio", medFull: "Stabilità emotiva profonda." },
        { h: 8640, n: "Cima: Equilibrio (360g)", meter: "3.600m", medShort: "Resilienza Zen", medFull: "Regolazione autonomica permanente." }
      ]
    };
    return base.map((x, i) => {
      const item = { ...x, ...(sets[m]?.[i] || {}), id: x.id, pct: x.pct, bonus: x.bonus };
      item.reqSessions = getRequiredSessionsForCamp(m, item.h);
      return item;
    });
  }

  function rChallenge() {
    const m = st.activeMode || "smoke", bio = computeBiologicalModel(m, "full", { ignoreSim: true });
    setTxt("chalQuickBioPill", `Castello • ${bio.pct.toFixed(1).replace(".", ",")}%`);
    const isTimeMode = MODE_META[m]?.isTime, valNow = getBunkerValue(), accrued = rD2(Math.max(0, valNow - (st.bunker.base || 0)));
    setHtml("chalCornerFert", fZ(st.vaultEarningsTotal));
    setHtml("bunkerAvailZ", fZ(st.vaultEarningsTotal));
    setHtml("chalBunkerChip", `${window.PiggyScenes?.getVaultIconSvg?.(16) || "🏦"} <span>${fZ(st.bunker.base)} (+${fZNum(accrued)})</span>`);
    setHtml("hnVault", window.PiggyScenes?.getVaultIconSvg?.(26) || "🏦");
    setTxt("chalModeSubtitle", `Tocca il Castello sulla vetta per la radiografia (${MODE_META[m].title} • 0–100%)`);
    const startBtn = document.getElementById("btnStartChallenge"), failBtn = document.getElementById("btnFailChallenge"), statusPill = document.getElementById("chalStatusPill"), timerDisplay = document.getElementById("chalLiveTimer"), timerCard = document.getElementById("chalTimerCard"), camps = getModeCamps();
    if (failBtn) failBtn.textContent = { smoke: "🚬 HO CEDUTO", sober: "🍷 HO BEVUTO", food: "🥐 HO SGARRATO", porn: "💓 HO CEDUTO", bet: "🎰 HO GIOCATO", custom: "🌟 HO CEDUTO", fitness: "💪 HO INTERROTTO", zen: "🧘 HO PERSO LA ROUTINE" }[m] || "🚬 HO CEDUTO";
    const labels = document.querySelector(".hlabels");
    if (labels && st.activeTab === "view-challenge") labels.innerHTML = camps.map(c => `<span>${c.h >= 24 ? Math.round(c.h / 24) + "g" : c.h + "h"}</span>`).join("");
    const startTs = getChalStart(m), now = Date.now(), isRunning = startTs > 0;
    if (!isRunning) {
      if (startBtn) startBtn.style.display = "block";
      if (failBtn) failBtn.style.display = "none";
      if (statusPill) { statusPill.textContent = "Non Avviata"; statusPill.style.color = "var(--dim)"; }
      if (timerDisplay) { timerDisplay.textContent = "00g 00h 00m 00s"; timerDisplay.style.color = "#64748b"; timerDisplay.style.textShadow = "none"; }
      if (timerCard) timerCard.style.borderColor = "var(--bgl)";
    } else {
      if (startBtn) startBtn.style.display = "none";
      if (failBtn) failBtn.style.display = "block";
      if (statusPill) { statusPill.textContent = "In Corso 🔥"; statusPill.style.color = "var(--green)"; }
      const diffSec = Math.max(0, Math.floor((now - startTs) / 1000)), d = Math.floor(diffSec / 86400), h = Math.floor((diffSec % 86400) / 3600), min = Math.floor((diffSec % 3600) / 60), sec = diffSec % 60;
      if (timerDisplay) timerDisplay.textContent = `${String(d).padStart(2, "0")}g ${String(h).padStart(2, "0")}h ${String(min).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`;
      const p = Math.min(1, diffSec / (360 * 86400));
      if (timerDisplay) timerDisplay.style.color = `rgb(${Math.round(100 + 155 * p)},${Math.round(116 + 139 * p)},${Math.round(139 + 116 * p)})`;
      if (timerCard) timerCard.style.borderColor = `rgba(255,255,255,${(0.10 + p * 0.80).toFixed(2)})`;
    }
    const dc = isRunning ? Math.floor((now - startTs) / 86400000) : 0, hc = isRunning ? Math.floor((now - startTs) / 3600000) : 0, sessDone = isTimeMode ? Math.max(0, Number(st.challengeSessions?.[m] || 0)) : 0, savedCamps = getChalSavedCamps(m);
    let reached = 0;
    camps.forEach((c, idx) => {
      const ok = isRunning && hc >= c.h && (!isTimeMode || sessDone >= c.reqSessions || savedCamps.includes(c.id));
      if (ok) reached++;
      const el = idx === 5 ? document.querySelector(".hvault-door") : document.getElementById("hn" + idx);
      if (el) {
        el.classList.remove("done", "curr", "selected");
        if (ok) el.classList.add("done");
        else if (idx === reached) el.classList.add("curr");
        if (idx === st.selectedCampIdx) el.classList.add("selected");
      }
    });
    window.PiggyScenes?.drawMountain("mountainSceneSvg", reached, liveMoon);
    const hf = document.getElementById("htrailFill");
    if (hf) hf.style.width = Math.min(94, (reached / 5) * 90) + "%";
    setTxt("htrailPosText", `🚩 Posizione • Tappa ${reached} di 6`);
    setTxt("htrailMeterText", `${Math.min(3600, dc * 10)}m`);
    const used = getChalClovers(m);
    let firstAvailClover = -1;
    for (let i = 0; i < 5; i++) if (isRunning && reached >= (i + 1) && !used.includes(i)) { firstAvailClover = i; break; }
    const sel = camps[Math.min(5, st.selectedCampIdx || 0)], selTimeOk = isRunning && hc >= sel.h, selSessOk = !isTimeMode || sessDone >= sel.reqSessions || savedCamps.includes(sel.id), isR = selTimeOk && selSessOk, isC = st.bunker.unlockedCamps.includes(sel.id), detail = document.getElementById("mountainCampList");
    if (detail) {
      const sessLine = isTimeMode ? `<div style="font-size:.73rem;margin-bottom:8px;color:${selSessOk ? "var(--green)" : "var(--gold2)"};font-weight:800;">${m === "fitness" ? "💪" : "🧘"} Sessioni: <strong>${Math.min(sessDone, sel.reqSessions)} / ${sel.reqSessions}</strong></div>` : "";
      const cloverBtn = (isTimeMode && selTimeOk && !selSessOk && firstAvailClover >= 0) ? `<button class="bmini" style="border-color:var(--green);color:#bbf7d0;background:rgba(74,222,128,.16);margin-bottom:8px;width:100%;" onclick="window.useCloverForCamp('${m}','${sel.id}',${firstAvailClover})">🍀 Usa Quadrifoglio (T${firstAvailClover + 1})</button>` : "";
      detail.innerHTML = `<div class="camp-detail-box"><div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong style="color:${isR ? "var(--green)" : "var(--gold2)"};font-size:.88rem;">${isR ? "✓ Raggiunta" : "🔒 Tappa"}: ${sel.n}</strong><span style="font-size:.72rem;color:var(--dim);font-weight:700;">${sel.meter}</span></div>${sessLine}${cloverBtn}<button class="health-link-btn" type="button" onclick="window.openCampHealth('${sel.id}')"><span>🩺 ${sel.medShort}</span><span style="color:var(--cyan);">Approfondisci ▸</span></button><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:.73rem;color:var(--gold2);font-weight:800;">${sel.bonus}</span>${(isR && !isC) ? `<button class="bmini" style="border-color:var(--green);color:var(--green);" onclick="window.claimCamp('${sel.id}')">Sblocca ${Math.round(sel.pct * 100)}%</button>` : `<strong style="color:${isC ? "var(--green)" : "var(--dim)"};font-size:.78rem;">${isC ? "✓ Riscattato" : (selTimeOk && !selSessOk ? `Mancano ${sel.reqSessions - sessDone} sess.` : "Bloccata")}</strong>`}</div></div>`;
    }
    const clRow = document.getElementById("challengeCloverRow");
    let availClovers = 0, clHtml = "";
    for (let i = 0; i < 5; i++) {
      const isUsed = used.includes(i), isUnlocked = isRunning && reached >= (i + 1);
      if (isUnlocked && !isUsed) availClovers++;
      clHtml += isUsed ? `<div class="clover-card used"><div class="clover-ico">🍀</div><div class="clover-lbl">Usata ✓</div></div>` : (isUnlocked ? `<button type="button" class="clover-card unlocked" onclick="window.useChallengeClover(${i})"><div class="clover-ico">🍀</div><div class="clover-lbl">T${i + 1} • Usa</div></button>` : `<div class="clover-card locked"><div class="clover-ico">🔒</div><div class="clover-lbl">Tappa ${i + 1}</div></div>`);
    }
    if (clRow) clRow.innerHTML = clHtml;
    setTxt("cloverCountTxt", `${availClovers} / 5 Pronte`);
    setHtml("bunkerBaseDisplay", fZ(st.bunker.base));
    setHtml("bunkerValueDisplay", fZ(rD2(st.bunker.base * 1.36)));
    setTxt("bunkerDaysLabel", `${st.bunker.daysAged || 0} gg (+${fZNum(accrued)} Z̸)`);
  }
  window.useCloverForCamp = (mode, campId, cloverIdx) => {
    const used = getChalClovers(mode), saved = getChalSavedCamps(mode);
    if (used.includes(cloverIdx)) return;
    askConfirm("🍀 Sblocca Tappa", `Usare il Quadrifoglio <strong>Tappa ${cloverIdx + 1}</strong>?`, () => {
      used.push(cloverIdx); if (!saved.includes(campId)) saved.push(campId); save(); rChallenge(); toast("🍀 Tappa sbloccata!");
    }, "🍀");
  };
  window.useChallengeClover = idx => {
    const m = st.activeMode || "smoke", used = getChalClovers(m);
    if (used.includes(idx)) return;
    askConfirm("🍀 Usa Quadrifoglio", `Usare il Quadrifoglio <strong>Tappa ${idx + 1}</strong> per proteggere <strong>${MODE_META[m].title}</strong>?`, () => {
      used.push(idx); save(); rChallenge(); toast("🍀 Sfida protetta!");
    }, "🍀");
  };
  window.openCampHealth = id => {
    const c = getModeCamps().find(x => x.id === id); if (!c) return;
    setTxt("healthInfoTitle", c.n); setTxt("healthInfoSub", "Spiegazione fisiologica:"); setTxt("healthInfoBody", c.medFull);
    document.getElementById("modalHealthInfo")?.classList.add("open");
  };
  onClick("closeHealthInfo", () => document.getElementById("modalHealthInfo")?.classList.remove("open"));
  onClick("closeHealthInfoBtn", () => document.getElementById("modalHealthInfo")?.classList.remove("open"));
  window.selectCamp = idx => { st.selectedCampIdx = idx; rChallenge(); };
  window.openBunkerDepositModal = () => { setHtml("bunkerAvailZ", fZ(st.vaultEarningsTotal)); document.getElementById("modalBunkerDeposit")?.classList.add("open"); };
  window.claimCamp = id => {
    const camp = getModeCamps().find(c => c.id === id);
    if (!camp || st.bunker.unlockedCamps.includes(id)) return;
    st.bunker.unlockedCamps.push(id);
    const val = getBunkerValue(), rel = rD2(val * camp.pct), bRel = rD2(st.bunker.base * camp.pct);
    if (rel > 0) {
      st.bunker.base = rD2(Math.max(0, st.bunker.base - bRel));
      st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + rel);
      st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "🔓", label: `Sblocco ${Math.round(camp.pct * 100)}% Bunker`, amountText: `+${fZPlain(rel)}` });
      toast(`🏰 Sbloccati ${fZPlain(rel)}!`);
    } else toast("✓ Tappa completata!");
    save(); renderAll();
  };

  let drumInt = null, drumOn = false, tratakaInt = null, tratakaSec = 120, reactState = "idle", reactTimer = null, reactStart = 0, pulseTaps = [];
  function stopGadgetResources() { clearInterval(drumInt); drumOn = false; clearInterval(tratakaInt); clearTimeout(reactTimer); }
  onClick("closeGadget", () => { stopGadgetResources(); document.getElementById("modalGadget")?.classList.remove("open"); });
  function playDrumBeat() {
    try {
      const C = window.AudioContext || window.webkitAudioContext, ctx = new C(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(92, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.18);
      g.gain.setValueAtTime(0.35, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.26);
    } catch (e) {}
  }
  function openGadgetModal() {
    if (!st.gadgetsUnlocked) { toast("🔒 Oggetto misterioso bloccato!"); return; }
    stopGadgetResources();
    const m = st.activeMode || "smoke", mod = document.getElementById("modalGadget"), body = document.getElementById("gadgetModalBody");
    if (!mod || !body) return;
    if (m === "zen") {
      setTxt("gadgetModalTitle", "🥁 Tamburo & Trataka");
      tratakaSec = 120;
      body.innerHTML = `<div class="candle-stage"><svg width="160" height="200" viewBox="0 0 160 200"><circle cx="80" cy="64" r="56" fill="rgba(249,115,22,0.22)"/><g class="candle-flame"><path d="M80 28 C92 48,94 68,80 76 C66 68,68 48,80 28 Z" fill="#f97316"/><path d="M80 38 C87 52,88 66,80 73 C72 66,73 52,80 38 Z" fill="#fef08a"/></g><rect x="60" y="84" width="40" height="96" rx="6" fill="#fef3c7" stroke="#e5c17b"/></svg></div><div style="text-align:center;font-size:1.4rem;font-weight:900;color:var(--gold2);margin-bottom:8px;" id="tratakaTimerTxt">02:00</div><div class="fgrid"><button class="blux" id="btnStartTrataka" type="button">🕯️ Avvia 2 min</button><button class="blux plum" id="btnToggleDrum" type="button">🥁 Tamburo: OFF</button></div>`;
      mod.classList.add("open");
      onClick("btnToggleDrum", () => {
        drumOn = !drumOn;
        setTxt("btnToggleDrum", drumOn ? "🥁 Tamburo: ON" : "🥁 Tamburo: OFF");
        clearInterval(drumInt);
        if (drumOn) { playDrumBeat(); drumInt = setInterval(playDrumBeat, 850); }
      });
      onClick("btnStartTrataka", () => {
        clearInterval(tratakaInt);
        tratakaSec = 120;
        tratakaInt = setInterval(() => {
          if (tratakaSec > 0) {
            tratakaSec--;
            setTxt("tratakaTimerTxt", `${String(Math.floor(tratakaSec / 60)).padStart(2, "0")}:${String(tratakaSec % 60).padStart(2, "0")}`);
          } else {
            clearInterval(tratakaInt);
            st.gadgets.zenTrataka = (st.gadgets.zenTrataka || 0) + 1;
            save(); toast("🕯️ Trataka completato!");
          }
        }, 1000);
      });
    } else if (m === "fitness") {
      setTxt("gadgetModalTitle", "📸 Album Fitness");
      const renderAlb = () => (st.gadgets.fitnessPhotos || []).length ? st.gadgets.fitnessPhotos.map(ph => `<div class="album-item"><img src="${ph.img}" alt="Foto"/><div style="font-size:.66rem;color:var(--gold2);margin-top:4px;font-weight:800;">${dShort(ph.date)} • ${fmtMin(ph.mins)} min</div></div>`).join("") : `<div style="grid-column:1/-1;color:var(--dim);font-size:.78rem;text-align:center;padding:12px;">Nessuna foto salvata.</div>`;
      body.innerHTML = `<input type="file" id="inpFitPhoto" accept="image/*" capture="environment" style="display:none;" /><button class="blux green" id="btnAddFitPhoto" type="button">📷 Carica Foto Progresso</button><div class="album-grid" id="fitAlbumGrid">${renderAlb()}</div>`;
      mod.classList.add("open");
      onClick("btnAddFitPhoto", () => document.getElementById("inpFitPhoto")?.click());
      const inp = document.getElementById("inpFitPhoto");
      if (inp) inp.onchange = e => {
        const f = e.target.files?.[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = ev => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas"), sc = Math.min(1, 420 / img.width);
            c.width = img.width * sc; c.height = img.height * sc;
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            st.gadgets.fitnessPhotos.unshift({ date: st.currentDayKey, mins: st.balances.fitness || 0, img: c.toDataURL("image/jpeg", 0.68) });
            save(); setHtml("fitAlbumGrid", renderAlb());
          };
          img.src = ev.target.result;
        };
        rd.readAsDataURL(f);
      };
    } else if (m === "sober" || m === "bet") {
      setTxt("gadgetModalTitle", "🎈 Riflessi & Stroop");
      const avgMs = st.gadgets.soberReactions.length ? Math.round(st.gadgets.soberReactions.reduce((a, b) => a + b.ms, 0) / st.gadgets.soberReactions.length) : 0;
      const stroopColors = [{ n: "ROSSO", c: "#ef4444" }, { n: "BLU", c: "#3b82f6" }, { n: "VERDE", c: "#22c55e" }, { n: "GIALLO", c: "#eab308" }];
      body.innerHTML = `<p style="font-size:.76rem;color:var(--dim);margin:0 0 8px;">Media: <strong style="color:var(--cyan);" id="soberReactAvg">${avgMs ? avgMs + " ms" : "--"}</strong></p><div class="reaction-box idle" id="reactBox">🎈 Tocca per Test Reazione</div><div id="stroopWord" style="font-size:1.6rem;font-weight:900;text-align:center;margin:8px 0;">ROSSO</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;" id="stroopBtns">${stroopColors.map(sc => `<button class="mbtn2" data-cname="${sc.n}" type="button" style="border-color:${sc.c};color:${sc.c};">${sc.n}</button>`).join("")}</div><div class="fb" id="stroopRes"></div>`;
      mod.classList.add("open");
      const rBox = document.getElementById("reactBox");
      reactState = "idle";
      if (rBox) rBox.onclick = () => {
        if (reactState === "idle") {
          reactState = "wait"; rBox.className = "reaction-box wait"; rBox.textContent = "⏳ Attendi il VERDE...";
          reactTimer = setTimeout(() => {
            reactState = "go"; reactStart = performance.now(); rBox.className = "reaction-box go"; rBox.textContent = "⚡ TOCCA!";
          }, 1400 + Math.random() * 2400);
        } else if (reactState === "wait") {
          clearTimeout(reactTimer); reactState = "idle"; rBox.className = "reaction-box idle"; rBox.textContent = "❌ Troppo presto!";
        } else {
          const ms = Math.round(performance.now() - reactStart);
          reactState = "idle"; rBox.className = "reaction-box idle"; rBox.textContent = `⚡ ${ms} ms!`;
          st.gadgets.soberReactions.unshift({ date: st.currentDayKey, ms }); save();
          setTxt("soberReactAvg", `${Math.round(st.gadgets.soberReactions.reduce((a, b) => a + b.ms, 0) / st.gadgets.soberReactions.length)} ms`);
        }
      };
      let targetInk = "BLU", stStart = performance.now();
      const nextS = () => {
        const w = stroopColors[Math.floor(Math.random() * 4)], ink = stroopColors[Math.floor(Math.random() * 4)];
        targetInk = ink.n; stStart = performance.now();
        const sw = document.getElementById("stroopWord");
        if (sw) { sw.textContent = w.n; sw.style.color = ink.c; }
      };
      nextS();
      document.querySelectorAll("#stroopBtns button").forEach(btn => {
        btn.onclick = () => {
          const ms = Math.round(performance.now() - stStart), ok = btn.dataset.cname === targetInk;
          setTxt("stroopRes", ok ? `✅ ${ms} ms!` : `❌ Era ${targetInk}`);
          if (ok) { st.gadgets.soberStroop.unshift({ date: st.currentDayKey, ms }); save(); }
          nextS();
        };
      });
    } else {
      setTxt("gadgetModalTitle", "💓 Battito & Cardio AI");
      const bpms = st.gadgets.smokeBpms || [], avgBpm = bpms.length ? Math.round(bpms.reduce((a, b) => a + b.bpm, 0) / bpms.length) : 0, sc = avgBpm > 0 ? Math.max(10, Math.min(100, Math.round(135 - avgBpm * 0.75))) : 0;
      body.innerHTML = `<div class="egrid" style="margin-bottom:10px;"><div class="ebox"><div class="elbl">Media Battito</div><div class="eval" style="color:#fb7185;" id="bpmAvgVal">${avgBpm ? avgBpm + " BPM" : "--"}</div></div><div class="ebox"><div class="elbl">Punteggio AI</div><div class="eval" style="color:var(--green);" id="bpmScoreVal">${sc ? sc + "/100" : "--"}</div></div></div><div class="bpm-ring" id="btnTapPulse"><div style="font-size:1.9rem;">❤️</div><div style="font-size:.74rem;font-weight:900;color:#fff;" id="pulseTapTxt">TOCCA A RITMO</div></div><div style="display:flex;gap:6px;margin-top:8px;"><input type="number" id="inpManualBpm" min="40" max="180" placeholder="BPM" style="flex:1;padding:8px;border-radius:10px;border:1px solid var(--bgl);background:#000;color:#fff;font-weight:800;" /><button class="blux green" id="btnSaveBpm" type="button" style="width:auto;padding:8px 12px;">Salva</button></div>`;
      mod.classList.add("open"); pulseTaps = [];
      const saveBpm = val => {
        const v = Math.round(Number(val)); if (v < 40 || v > 180) return;
        st.gadgets.smokeBpms.unshift({ date: st.currentDayKey, bpm: v }); save();
        const a = Math.round(st.gadgets.smokeBpms.reduce((x, y) => x + y.bpm, 0) / st.gadgets.smokeBpms.length), s2 = Math.max(10, Math.min(100, Math.round(135 - a * 0.75)));
        setTxt("bpmAvgVal", `${a} BPM`); setTxt("bpmScoreVal", `${s2}/100`);
      };
      onClick("btnTapPulse", () => {
        pulseTaps.push(performance.now());
        if (pulseTaps.length >= 2) {
          const d = []; for (let i = 1; i < pulseTaps.length; i++) d.push(pulseTaps[i] - pulseTaps[i - 1]);
          const bpm = Math.round(60000 / (d.reduce((a, b) => a + b, 0) / d.length));
          setTxt("pulseTapTxt", `${bpm} BPM (${pulseTaps.length}/8)`);
          if (pulseTaps.length >= 8) { saveBpm(bpm); pulseTaps = []; }
        } else setTxt("pulseTapTxt", "Continua...");
      });
      onClick("btnSaveBpm", () => saveBpm(document.getElementById("inpManualBpm")?.value));
    }
  }
  window.openGadgetByMode = m => { st.activeMode = m; save(); renderAll(); openGadgetModal(); };

  function syncSaldiBtnLabels() {
    [["btnToggleHomeSaldi", "homeSaldiWrap"], ["btnToggleJarSaldi", "jarSaldiWrap"], ["btnToggleGardenSaldi", "gardenSaldiWrap"], ["btnToggleChalSaldi", "chalSaldiWrap"]].forEach(([b, w]) => {
      const btn = document.getElementById(b), wrap = document.getElementById(w);
      if (btn && wrap) btn.textContent = wrap.classList.contains("open") ? "💰 Valute ▴" : "💰 Valute ▾";
    });
  }
  function closeAllSaldi(exceptId = null) {
    document.querySelectorAll(".saldi-wrap.open").forEach(w => { if (w.id !== exceptId) w.classList.remove("open"); });
    syncSaldiBtnLabels();
  }
  [["btnToggleHomeSaldi", "homeSaldiWrap"], ["btnToggleJarSaldi", "jarSaldiWrap"], ["btnToggleGardenSaldi", "gardenSaldiWrap"], ["btnToggleChalSaldi", "chalSaldiWrap"]].forEach(([b, w]) => {
    onClick(b, e => {
      e.stopPropagation();
      const el = document.getElementById(w), open = el ? !el.classList.contains("open") : false;
      closeAllSaldi();
      if (el && open) el.classList.add("open");
      syncSaldiBtnLabels();
    });
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(".saldi-wrap") && !e.target.closest(".vivaio-saldi-bar")) {
      closeAllSaldi();
      document.getElementById("vivaioEuroSub")?.classList.remove("open");
      document.getElementById("vivaioOxygenSub")?.classList.remove("open");
    }
    if (!e.target.closest("#bottomNav")) closeBnavSubs();
  });
  function bindGardenCollapse(hdrId, key) {
    onClick(hdrId, () => {
      const hasMin = (Number(st.gardenAccessUntil || 0) - Date.now()) > 0;
      if ((st.plant.energyLevel || 0) <= 0 && key !== "boost") return;
      if (!hasMin && key === "nutri") return;
      if (!st.gardenCollapsed) st.gardenCollapsed = { dedicate: false, nutri: false, boost: false };
      st.gardenCollapsed[key] = !st.gardenCollapsed[key];
      save(); rGarden();
    });
  }
  bindGardenCollapse("hdrToggleDedicateCard", "dedicate");
  bindGardenCollapse("hdrToggleNutriCard", "nutri");
  bindGardenCollapse("hdrToggleBoostCard", "boost");

  function applyStepsUpdate(newSteps) {
    const steps = Math.max(0, Math.round(Number(newSteps) || 0));
    st.stepsToday = steps;
    const earnedTotal = Math.floor(steps / 100), prevCredited = Number(st.stepsCreditedMinToday || 0), deltaMin = earnedTotal - prevCredited;
    if (deltaMin !== 0) {
      st.modeToday.fitness = Math.max(0, rD2((Number(st.modeToday.fitness) || 0) + deltaMin));
      if (st.sessionWeek?.fitness) st.sessionWeek.fitness.earned = Math.max(0, rD2((Number(st.sessionWeek.fitness.earned) || 0) + deltaMin));
      if (st.sessionValidatedToday?.fitness && deltaMin > 0) {
        creditSessionMinutesNow("fitness", deltaMin, "Passi Fitness");
      }
      st.stepsCreditedMinToday = earnedTotal;
    }
    save(); rHome();
  }
  onClick("btnConnectHealth", async () => {
    st.healthConnect = { connected: !st.healthConnect?.connected, lastSyncTs: Date.now() };
    save(); rHome(); toast(st.healthConnect.connected ? "🟢 Health Connect collegato!" : "🔴 Scollegato");
  });
  onClick("btnSyncHealthSteps", () => {
    if (!st.healthConnect?.connected) { toast("🔗 Prima collega Health Connect!"); return; }
    const inc = 1000 + Math.floor(Math.random() * 1500);
    applyStepsUpdate((st.stepsToday || 0) + inc);
    toast(`🔄 +${inc.toLocaleString("it-IT")} passi!`);
  });
  onClick("testAddSteps500", () => {
    applyStepsUpdate((st.stepsToday || 0) + 500);
    toast("👟 +500 passi!");
  });

  const openAiPanel = () => { closeD(); document.getElementById("piggyAiPanel")?.classList.add("open"); document.getElementById("piggyAiBackdrop")?.classList.add("open"); rAi(); };
  const closeAiPanel = () => { document.getElementById("piggyAiPanel")?.classList.remove("open"); document.getElementById("piggyAiBackdrop")?.classList.remove("open"); };
  onClick("piggyAiBackdrop", closeAiPanel); onClick("btnCloseAiPanel", closeAiPanel); onClick("btnDrawerOpenAi", openAiPanel);
  onClick("btnToggleAiStory", () => { document.getElementById("aiStoryBox")?.classList.toggle("open"); });
  onClick("piggyAiBookmark", openAiPanel);
  function buildLocalAiReply(q) {
    const m = st.activeMode || "smoke", t = q.toLowerCase(), bio = computeBiologicalModel(m, "full", { ignoreSim: true });
    if (t.includes("punta") || t.includes("analisi")) return computePeakInsight(m).body.replace(/<[^>]+>/g, "");
    if (t.includes("garden")) return !st.plant.seedPurchased ? "Compra il Seme a 50 Z̸!" : `Energia: ${Math.round(st.plant.energyLevel || 0)}h • Acqua: ${Math.round(st.plant.waterLevel)}% • Temp: ${Number(st.plant.internalTempC ?? 20).toFixed(1)}°C (${st.plant.lastStatusLabel || ""})`;
    return `Modalità ${m.toUpperCase()}: oggi ${st.modeToday[m]}/${getDispTarget(m)} • Stato Biologico: ${bio.pct.toFixed(1).replace(".", ",")}%`;
  }
  function rAi() {
    const box = document.getElementById("aiChatBox"); if (!box) return;
    box.innerHTML = (st.aiChats.smoke || []).map(msg => `<div class="ai-msg ${msg.role === "user" ? "user" : "bot"}">${msg.text.replace(/\n/g, "<br/>")}</div>`).join("");
    box.scrollTop = box.scrollHeight;
    setV("inpAiKey", st.aiKey || "");
  }
  async function sendAiMessage(text) {
    const msg = (text || "").trim(); if (!msg) return;
    if (!st.aiChats.smoke) st.aiChats.smoke = [];
    st.aiChats.smoke.push({ role: "user", text: msg }, { role: "bot", text: buildLocalAiReply(msg) });
    save(); rAi();
  }
  onClick("btnSendAi", () => { const i = document.getElementById("inpAiPrompt"); if (i?.value.trim()) { const v = i.value; i.value = ""; sendAiMessage(v); } });
  document.getElementById("inpAiPrompt")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("btnSendAi")?.click(); } });
  document.querySelectorAll(".ai-chip").forEach(b => { b.onclick = () => sendAiMessage(b.dataset.aiprompt); });
  onClick("btnClearAiChat", () => { st.aiChats.smoke = [defState().aiChats.smoke[0]]; save(); rAi(); });
  onClick("btnSaveAiKey", () => { st.aiKey = document.getElementById("inpAiKey")?.value.trim() || ""; save(); toast("✓ API Key salvata!"); });

  function renderSessionPlan() {
    ["fitness", "zen"].forEach(m => {
      const plan = getWeekProgram(m, st.currentDayKey), w = st.sessionWeek[m] || { count: 0 };
      setTxt(m + "SessionsDone", `${w.count || 0}/${Math.max(1, plan.sessions)}`);
      setTxt(m + "MonthlyPlan", `${monthlySessionGoal(m, st.currentDayKey)} ${m === "fitness" ? "allenamenti" : "sessioni"} al mese`);
    });
    setTxt("sessionRewardInfo", "Dopo la sessione: +5 min (+0,5)");
  }

  function creditSessionMinutesNow(m, addMins, label) {
    const mins = rD2(Math.max(0, addMins)); if (mins <= 0) return;
    st.balances[m] = rD2((Number(st.balances[m]) || 0) + mins);
    st.sessionCreditedMinToday[m] = rD2((Number(st.sessionCreditedMinToday?.[m]) || 0) + mins);
    if (m === "fitness") {
      st.plant.energyLevel = Math.min(ENERGY_MAX, (Number(st.plant.energyLevel) || 0) + mins);
      if (st.plant.energyLevel > 0) { st.plant.energyZeroSinceTs = null; st.plant.energyZeroHours = 0; }
    }
    st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: m === "fitness" ? "💪" : "🧘", label: label || `Accredito ${m === "fitness" ? "Fitness" : "Zen"}`, amountText: `+${fmtMin(mins)} min` });
  }

  function completeModeSession(m) {
    ensurePeriods(); if (isFrozenDay(st.currentDayKey)) return;
    const activeWeek = weekKey(st.currentDayKey), plan = getWeekProgram(m, st.currentDayKey);
    if (!st.sessionWeek[m] || st.sessionWeek[m].weekKey !== activeWeek) st.sessionWeek[m] = { count: 0, earned: 0, bonusPaid: false, weekKey: activeWeek };
    const cur = st.sessionWeek[m], mins = Math.max(5, Math.round(Number(plan.minutes) || 5)), weeklyTarget = Math.max(1, Number(plan.sessions) || 3), alreadyDoneToday = (st.sessionsToday?.[m] || 0) >= 1 || (Number(st.modeToday?.[m]) || 0) >= mins;
    if (alreadyDoneToday || (cur.count || 0) >= weeklyTarget) {
      st.modeToday[m] = (Number(st.modeToday[m]) || 0) + 5;
      cur.earned = (Number(cur.earned) || 0) + 5;
      st.modeExtraFiveCount[m] = (st.modeExtraFiveCount[m] || 0) + 1;
      addSoilObject(m, 0.5);
      st.soilAddedToday[m === "fitness" ? "pebbles" : "shells"] = rD2((st.soilAddedToday[m === "fitness" ? "pebbles" : "shells"] || 0) + 0.5);
      creditSessionMinutesNow(m, 5, `+5 min extra ${m === "fitness" ? "Fitness" : "Zen"}`);
      save(); renderAll(); triggerIconEffect(m); return;
    }
    const curToday = Number(st.modeToday?.[m] || 0), toAdd = curToday > 0 && curToday < mins ? (mins - curToday) : mins;
    st.modeToday[m] = curToday + toAdd;
    st.sessionsToday[m] = 1;
    addSoilObject(m, 1);
    st.soilAddedToday[m === "fitness" ? "pebbles" : "shells"] = rD2((st.soilAddedToday[m === "fitness" ? "pebbles" : "shells"] || 0) + 1);
    if (getChalStart(m) > 0) st.challengeSessions[m] = (st.challengeSessions[m] || 0) + 1;
    if (curToday === 0) cur.count = Math.max(0, Number(cur.count) || 0) + 1;
    cur.earned = (Number(cur.earned) || 0) + toAdd;
    st.weekSessions[m] = cur.count;
    st.weekCounts[m] = cur.count;
    creditSessionMinutesNow(m, toAdd, `Sessione ${m === "fitness" ? "Fitness" : "Zen"}`);
    save(); renderSessionPlan(); renderAll(); triggerIconEffect(m);
  }
  function undoModeSession(m) {
    if (!isScheduledDay(m, st.currentDayKey)) return;
    if (st.sessionValidatedToday?.[m]) { toast("🔒 Sessione convalidata: non puoi cancellarla!"); return; }
    const plan = getWeekProgram(m, st.currentDayKey), mins = Math.max(5, Math.round(Number(plan.minutes) || 5)), cur = st.sessionWeek[m], doneToday = Number(st.sessionsToday?.[m] || 0), curMin = Number(st.modeToday?.[m] || 0);
    if (curMin <= 0) return;
    const soilKey = m === "fitness" ? "pebbles" : "shells";
    if ((st.modeExtraFiveCount?.[m] || 0) > 0) {
      st.modeToday[m] = Math.max(0, curMin - 5);
      if (cur) cur.earned = Math.max(0, (cur.earned || 0) - 5);
      st.modeExtraFiveCount[m]--;
      addSoilObject(m, -0.5);
      st.soilAddedToday[soilKey] = Math.max(0, rD2((st.soilAddedToday[soilKey] || 0) - 0.5));
      save(); renderAll(); return;
    }
    if (doneToday > 0) {
      st.modeToday[m] = Math.max(0, curMin - mins);
      st.sessionsToday[m] = 0;
      addSoilObject(m, -1);
      st.soilAddedToday[soilKey] = Math.max(0, rD2((st.soilAddedToday[soilKey] || 0) - 1));
      if (getChalStart(m) > 0 && st.challengeSessions?.[m] > 0) st.challengeSessions[m]--;
      if (cur) {
        cur.count = Math.max(0, cur.count - 1);
        cur.earned = Math.max(0, (cur.earned || 0) - mins);
        st.weekSessions[m] = cur.count;
        st.weekCounts[m] = cur.count;
      }
      save(); renderSessionPlan(); renderAll();
    }
  }
  onClick("btnAnticipateSession", () => {
    const m = st.activeMode || "smoke", dk = st.currentDayKey;
    if (!MODE_META[m].isTime || isScheduledDay(m, dk)) return;
    const ov = st.scheduleOverrides[m], wEnd = addD(weekKey(dk), 6);
    let mf = null;
    for (let d = addD(dk, 1); d <= wEnd; d = addD(d, 1)) if (isScheduledDay(m, d)) { mf = d; break; }
    ov.skipped = ov.skipped.filter(x => x !== dk);
    if (!ov.added.includes(dk)) ov.added.push(dk);
    if (mf) {
      ov.added = ov.added.filter(x => x !== mf);
      if (!ov.skipped.includes(mf)) ov.skipped.push(mf);
    }
    save(); renderAll();
  });
  onClick("btnPostponeSession", () => {
    const m = st.activeMode || "smoke", dk = st.currentDayKey;
    if (!MODE_META[m].isTime || !isScheduledDay(m, dk) || (st.modeToday?.[m] || 0) > 0 || st.sessionValidatedToday?.[m]) return;
    const ov = st.scheduleOverrides[m];
    let td = null;
    for (let i = 1; i <= 7; i++) {
      const c = addD(dk, i);
      if (!isScheduledDay(m, c)) { td = c; break; }
    }
    if (!td) return;
    ov.added = ov.added.filter(x => x !== dk);
    if (!ov.skipped.includes(dk)) ov.skipped.push(dk);
    ov.skipped = ov.skipped.filter(x => x !== td);
    if (!ov.added.includes(td)) ov.added.push(td);
    save(); renderAll();
  });

  function distributeSessionPlan(mode) {
    const sp = st.sessionPlan?.[mode] || { perWeek: 3, minutes: mode === "fitness" ? 45 : 20 };
    const perW = Math.min(7, Math.max(1, Math.round(Number(sp.perWeek) || 3)));
    const baseMin = Math.min(300, Math.max(5, Math.round(Number(sp.minutes) || 20)));
    const days = DEFAULT_DAY_POOL.slice(0, perW);
    if (!Array.isArray(st.weekPrograms[mode]) || !st.weekPrograms[mode].length) {
      st.weekPrograms[mode] = mode === "fitness" ? defFitnessProgression() : defZenProgression();
    }
    st.weekPrograms[mode] = st.weekPrograms[mode].map((_, idx) => {
      const mIdx = Math.floor(idx / 4);
      return { minutes: Math.min(300, baseMin + mIdx * 5), sessions: perW, days: [...days] };
    });
  }
  function syncSessionPlanFromWeeks(mode) {
    const rows = st.weekPrograms?.[mode] || [];
    if (!rows.length) return;
    let sumMin = 0, sumSess = 0;
    rows.forEach(r => {
      sumMin += Math.max(5, Number(r.minutes || 20));
      sumSess += normalizeDays(r.days, r.sessions ?? 3).length;
    });
    st.sessionPlan[mode].minutes = Math.max(5, Math.round(sumMin / rows.length));
    st.sessionPlan[mode].perWeek = Math.max(1, Math.min(7, Math.round(sumSess / rows.length)));
    updatePlanTopBannersOnly(mode);
  }

  function syncMonth1Summary(mode) {
    if (mode === "smoke") {
      if (st.planTargets.length > 0) st.config.avgDailyCigs = Math.max(1, Math.round(Number(st.planTargets[0]) || 1));
    } else if (mode === "sober" || mode === "bet") {
      const arr = st.weekPrograms?.[mode] || [];
      let sum = 0;
      for (let i = 0; i < Math.min(4, arr.length); i++) sum += Number(arr[i]?.limit || 0);
      if (mode === "sober") { st.config.alcohol.avgMonthlyDrinks = Math.round(sum); st.config.alcohol.avgDailyDrinks = rD4(sum / 30); }
      if (mode === "bet") st.config.bet.avgMonthlyBets = Math.round(sum);
    } else if (mode === "food") {
      const arr = st.weekPrograms?.food || [];
      let sum = 0, cnt = Math.min(4, arr.length);
      for (let i = 0; i < cnt; i++) sum += Number(arr[i]?.kcal || 2000);
      if (cnt > 0) st.config.food.avgDailyKcal = Math.round(sum / cnt);
    } else if (mode === "custom") {
      const ch = getActiveCustomHabit(), arr = ch?.planWeeks || [];
      if (ch && arr.length > 0) {
        if (ch.builtin === "food") {
          let sum = 0, cnt = Math.min(4, arr.length);
          for (let i = 0; i < cnt; i++) sum += Number(arr[i] || 2000);
          if (cnt > 0) ch.avgAmount = Math.round(sum / cnt);
        } else if (ch.freq === "daily") {
          ch.avgAmount = Math.max(1, Math.round(Number(arr[0]) || 1));
        } else {
          let sum = 0;
          for (let i = 0; i < Math.min(4, arr.length); i++) sum += Number(arr[i] || 0);
          ch.avgAmount = Math.max(1, Math.round(sum));
        }
      }
    } else if (mode === "fitness" || mode === "zen") {
      syncSessionPlanFromWeeks(mode);
    }
    updatePlanTopBannersOnly(mode);
  }

  function updatePlanTopBannersOnly(mode) {
    if (mode === "smoke") {
      const c = st.config, u = unitP();
      setV("inpAvgSigs", c.avgDailyCigs || 1);
      setV("inpGramsPerDay", rD4((c.avgDailyCigs || 1) * c.gramsPerCig));
      setTxt("calcUnitVal", fE(u));
      setTxt("calcMonthCost", fE((+c.avgDailyCigs || 0) * u * 30));
      setTxt("calcMonthGrams", Math.round((+c.avgDailyCigs || 0) * (+c.gramsPerCig || 0) * 30) + " g");
    } else if (mode === "sober") {
      const m = st.config.alcohol.avgMonthlyDrinks, p = soberDrinkValue();
      setV("inpAvgDrinks", m);
      setTxt("calcDayDrinks", fmtMin(m));
      setTxt("calcMonthAlcoholCost", fE(m * p));
    } else if (mode === "bet") {
      const m = st.config.bet?.avgMonthlyBets ?? 8, p = betUnitPrice();
      setV("inpAvgBets", m);
      setTxt("calcUnitBet", fE(p));
      setTxt("calcDayBets", fmtMin(m));
      setTxt("calcMonthBetCost", fE(m * p));
    } else if (mode === "food") {
      const sum = getFoodMealsSum(), t = getFoodFinalGoal(), p = foodUnitPrice();
      setV("inpTargetKcal", t);
      setV("inpFoodPrice", p);
      setTxt("foodMealsSumBadge", `${sum} kcal`);
      setTxt("calcFoodMealsCount", String(getActiveFoodMeals().length));
      setTxt("calcDayKcal", String(st.config.food.avgDailyKcal || sum));
      setTxt("calcMonthFoodVal", fECal(Math.max(0, sum - t) / 100 * p * 30));
    } else if (mode === "custom") {
      const ch = getActiveCustomHabit();
      if (!ch) return;
      const isCheck = ch.inputType === "check", isMin = !isCheck && ch.countUnit === "minutes", freq = ch.freq || "daily";
      setV("inpCustomAvg", ch.avgAmount);
      const avgInp = document.getElementById("inpCustomAvg");
      if (avgInp) {
        avgInp.min = "1";
        avgInp.max = isCheck ? (freq === "weekly" ? "7" : (freq === "monthly" ? "28" : "500")) : "500";
      }
      setTxt("lblCustomAvg", ch.builtin === "porn"
        ? (freq === "weekly" ? "Episodi abituali a settimana" : (freq === "monthly" ? "Episodi abituali al mese" : "Episodi abituali al giorno"))
        : (isCheck
          ? (freq === "weekly" ? "Giorni a settimana (1–7)" : (freq === "monthly" ? "Giorni al mese (1–28)" : "Volte abituali al giorno"))
          : (freq === "weekly" ? "Volte abituali a settimana" : (freq === "monthly" ? "Volte abituali al mese" : "Volte abituali al giorno"))));
      setTxt("lblCustomBanner1", "Ricompensa");
      setTxt("calcUnitCustom", "🫧 +1 Oxy");
      if (isCheck) {
        const cw = ensureCustomCheckWeeks(ch);
        const m1Days = cw.slice(0, 4).reduce((a, w) => a + (w?.days?.length || 0), 0);
        setTxt("lblCustomBanner2", freq === "daily" ? "Spunta" : (freq === "weekly" ? "Settimana" : "Mese 1"));
        setTxt("calcAvgCustom", freq === "daily" ? "Tutti i gg" : (freq === "weekly" ? `${Math.min(7, ch.avgAmount)} gg/sett.` : `${m1Days} gg/mese`));
      } else if (isMin) {
        setTxt("lblCustomBanner2", "Sessione");
        setTxt("calcAvgCustom", `${ch.minsPerSess || 20} min`);
      } else {
        setTxt("lblCustomBanner2", "Media");
        setTxt("calcAvgCustom", `${ch.avgAmount} / ${freq === "daily" ? "gg" : (freq === "weekly" ? "sett" : "mese")}`);
      }
      setTxt("lblCustomBanner3", "Accredito");
      setTxt("calcMonthCustom", (freq === "daily" || isCheck) && ch.builtin !== "porn" ? "🌙 00:00" : "📅 Dom.");
    } else if (mode === "fitness" || mode === "zen") {
      const sp = st.sessionPlan?.[mode] || { perWeek: 3, minutes: mode === "fitness" ? 45 : 20 };
      const wMin = sp.perWeek * sp.minutes;
      if (mode === "fitness") {
        setV("inpFitSessPerWeek", sp.perWeek); setV("inpFitMinsPerSess", sp.minutes);
        setTxt("fitCalcWeekMin", `${wMin} min`); setTxt("fitCalcMonthSess", `${sp.perWeek * 4}`); setTxt("fitCalcMonthMin", `${wMin * 4} min`);
      } else {
        setV("inpZenSessPerWeek", sp.perWeek); setV("inpZenMinsPerSess", sp.minutes);
        setTxt("zenCalcWeekMin", `${wMin} min`); setTxt("zenCalcMonthSess", `${sp.perWeek * 4}`); setTxt("zenCalcMonthMin", `${wMin * 4} min`);
      }
    }
  }

  function applyDifficultyToPair(mode, pairIdx, diffVal) {
    if (!st.difficultySliders[mode]) st.difficultySliders[mode] = {};
    st.difficultySliders[mode][pairIdx] = diffVal;
    const d = clamp(Number(diffVal) || 0, -100, 100) / 100;
    const exp = d >= 0 ? (1 - d * 0.46) : (1 + Math.abs(d) * 1.35);
    const startIdx = pairIdx * 8;

    if (mode === "smoke") {
      const rows = st.planTargets, endIdx = pairIdx === 0 ? rows.length - 1 : Math.min(rows.length - 1, startIdx + 7);
      if (endIdx <= startIdx) return;
      const avg = Math.max(1, Number(st.config.avgDailyCigs) || Number(rows[0]) || 1);
      const prevW = startIdx > 0 ? Math.max(1, Number(rows[startIdx - 1]) || 1) : avg;
      let startVal = pairIdx === 0 ? avg : Math.max(prevW, Number(rows[startIdx]) || 1);
      let endTarget = 1;
      if (pairIdx > 0) {
        if (d < 0) {
          const softCeiling = Math.max(2, Math.round(avg * (0.28 + 0.34 * Math.abs(d)) / Math.max(1, pairIdx * 0.7)));
          startVal = Math.max(startVal, softCeiling);
          endTarget = Math.max(1, Math.round(startVal * (0.45 + 0.40 * Math.abs(d))));
        } else {
          startVal = Math.max(1, prevW);
          endTarget = 1;
        }
        rows[startIdx] = startVal;
      } else {
        endTarget = Math.max(1, Math.round(startVal * (d >= 0 ? (0.52 - 0.36 * d) : (0.68 + 0.24 * Math.abs(d)))));
      }
      const span = endIdx - startIdx;
      for (let i = 1; i <= span; i++) {
        let val = Math.max(1, Math.round(startVal - (startVal - endTarget) * Math.pow(i / span, exp)));
        if (val > rows[startIdx + i - 1]) val = rows[startIdx + i - 1];
        rows[startIdx + i] = val;
      }
    } else if (mode === "food") {
      const rows = st.weekPrograms.food, endIdx = pairIdx === 0 ? rows.length - 1 : Math.min(rows.length - 1, startIdx + 7);
      if (endIdx <= startIdx) return;
      const goal = getFoodFinalGoal();
      const anchor = pairIdx > 0 ? Number(rows[startIdx - 1]?.kcal ?? rows[startIdx]?.kcal ?? getFoodMealsSum()) : Number(rows[0]?.kcal ?? getFoodMealsSum());
      if (pairIdx > 0) rows[startIdx].kcal = Math.max(500, Math.round((anchor + (goal - anchor) * (0.12 + 0.15 * Math.max(0, d))) / 50) * 50);
      const span = endIdx - startIdx, sA = Number(rows[startIdx].kcal);
      for (let i = 1; i <= span; i++) {
        rows[startIdx + i].kcal = Math.max(500, Math.round((sA + (goal - sA) * Math.pow(i / span, exp)) / 50) * 50);
      }
    } else if (mode === "custom") {
      const ch = getActiveCustomHabit(), rows = ch.planWeeks, endIdx = pairIdx === 0 ? rows.length - 1 : Math.min(rows.length - 1, startIdx + 7);
      if (endIdx <= startIdx) return;
      if (ch.builtin === "food") {
        const goal = ch.goal === "gain" ? Number(ch.targetKcal || 2500) : getFoodMealsSum(ch);
        const sA = Number(rows[startIdx] || getFoodMealsSum(ch)), span = endIdx - startIdx;
        for (let i = 1; i <= span; i++) {
          rows[startIdx + i] = Math.max(500, Math.round((sA + (goal - sA) * Math.pow(i / span, exp)) / 50) * 50);
        }
      } else {
        const avg = Math.max(1, Number(ch.avgAmount) || 3), prevW = startIdx > 0 ? Math.max(0, Number(rows[startIdx - 1]) || 0) : avg;
        let startVal = pairIdx === 0 ? Math.max(0, Number(rows[0]) || avg) : Math.max(prevW, Number(rows[startIdx]) || 0);
        if (pairIdx > 0 && d < 0) startVal = Math.max(startVal, Math.max(2, Math.round(avg * (0.35 + 0.3 * Math.abs(d)))));
        if (pairIdx > 0) rows[startIdx] = startVal;
        const span = endIdx - startIdx, endT = Math.max(0, Math.round(startVal * (d >= 0 ? 0.25 : 0.72)));
        for (let i = 1; i <= span; i++) rows[startIdx + i] = Math.max(0, Math.round(startVal - (startVal - endT) * Math.pow(i / span, exp)));
      }
    } else {
      const rows = st.weekPrograms[mode], endIdx = pairIdx === 0 ? rows.length - 1 : Math.min(rows.length - 1, startIdx + 7);
      if (endIdx <= startIdx) return;
      const monthlyRef = mode === "sober" ? (st.config.alcohol.avgMonthlyDrinks / 4) : (st.config.bet.avgMonthlyBets / 4);
      const prevW = startIdx > 0 ? Math.max(0, Number(rows[startIdx - 1]?.limit ?? 0)) : Math.max(0, Number(rows[0]?.limit ?? 2));
      let startVal = pairIdx === 0 ? Math.max(0, Number(rows[0]?.limit ?? 2)) : Math.max(prevW, Number(rows[startIdx]?.limit ?? 0));
      if (pairIdx > 0 && d < 0) startVal = Math.max(startVal, Math.max(1, Math.round(monthlyRef * (0.4 + 0.45 * Math.abs(d)))));
      if (pairIdx > 0) rows[startIdx].limit = startVal;
      const span = endIdx - startIdx, endT = Math.max(0, Math.round(startVal * (d >= 0 ? 0.25 : 0.72)));
      for (let i = 1; i <= span; i++) rows[startIdx + i].limit = Math.max(0, Math.round(startVal - (startVal - endT) * Math.pow(i / span, exp)));
    }
    save();
    if (pairIdx === 0) syncMonth1Summary(mode);
    else updatePlanTopBannersOnly(mode);
    rHome();
  }
  function createDiffSliderEl(mode, pairIdx, mStart, mEnd) {
    const val = Number(st.difficultySliders?.[mode]?.[pairIdx] ?? 0), box = document.createElement("div"); box.className = "diff-slider-box";
    box.innerHTML = `<div class="diff-slider-head"><span>🎚️ Difficoltà Mese ${mStart}${mEnd > mStart ? " & " + mEnd : ""}</span><strong class="diff-val-lbl">${val === 0 ? "⚖️ Normale" : (val < 0 ? `😌 Morbida (${val})` : `🔥 Intensa (+${val})`)}</strong></div><div class="diff-slider-track-wrap"><div class="diff-center-tick"></div><input type="range" class="diff-slider" min="-100" max="100" step="5" value="${val}" /></div>`;
    const sl = box.querySelector("input"), lbl = box.querySelector(".diff-val-lbl");
    sl.oninput = e => {
      const nv = Number(e.target.value);
      if (lbl) lbl.textContent = nv === 0 ? "⚖️ Normale" : (nv < 0 ? `😌 Morbida (${nv})` : `🔥 Intensa (+${nv})`);
      applyDifficultyToPair(mode, pairIdx, nv);
      const pg = box.previousElementSibling;
      if (pg) pg.querySelectorAll("input[data-widx]").forEach(wi => {
        const ii = Number(wi.dataset.widx);
        wi.value = mode === "smoke" ? st.planTargets[ii] : (mode === "food" ? st.weekPrograms.food[ii]?.kcal : (mode === "custom" ? getActiveCustomHabit().planWeeks[ii] : st.weekPrograms[mode][ii]?.limit));
      });
    };
    sl.onchange = () => { if (mode === "smoke") rWeeks(); else renderWeeklyProgramList(mode); };
    return box;
  }
  function renderFoodMealsList() {
    const box = document.getElementById("foodMealsList"); if (!box || box.querySelector("input:focus")) return; box.innerHTML = "";
    st.config.food.meals.forEach((meal, idx) => {
      const row = document.createElement("div"); row.className = "food-meal-row" + (meal.enabled ? "" : " off");
      row.innerHTML = `<button type="button" class="food-meal-toggle"><span>${meal.enabled ? "✅" : "➕"} ${meal.name}</span></button><input type="number" class="food-meal-kcal" min="50" max="3000" step="25" value="${meal.kcal}" /><button type="button" class="food-meal-del">✕</button>`;
      row.querySelector(".food-meal-toggle").onclick = () => {
        if (meal.enabled && getActiveFoodMeals().length <= 1) return;
        meal.enabled = !meal.enabled;
        st.config.food.avgDailyKcal = getFoodMealsSum();
        st.weekPrograms.food = buildFoodProgram(st.config.food.avgDailyKcal, getFoodFinalGoal(), "lose", Math.max(1, Math.ceil(st.weekPrograms.food.length / 4)));
        save(); rPlan(); rHome();
      };
      row.querySelector(".food-meal-del").onclick = () => {
        if (st.config.food.meals.length <= 1) return;
        st.config.food.meals.splice(idx, 1);
        st.config.food.avgDailyKcal = getFoodMealsSum();
        save(); rPlan(); rHome();
      };
      row.querySelector("input").onchange = e => {
        meal.kcal = Math.max(50, Math.round(Number(e.target.value) || 50));
        st.config.food.avgDailyKcal = getFoodMealsSum();
        save(); rPlan(); rHome();
      };
      box.appendChild(row);
    });
  }
  onClick("btnAddFoodMeal", () => {
    const ni = document.getElementById("inpNewFoodMealName"), ki = document.getElementById("inpNewFoodMealKcal");
    st.config.food.meals.push({ id: "m" + Date.now(), name: (ni?.value || "").trim() || `Pasto ${st.config.food.meals.length + 1}`, enabled: true, kcal: clamp(Math.round(Number(ki?.value) || 300), 50, 3000) });
    if (ni) ni.value = "";
    st.config.food.avgDailyKcal = getFoodMealsSum();
    save(); rPlan(); rHome();
  });

  const fmtDelta = (v, unit = "") => {
    const iv = Math.round(Number(v) || 0);
    return `${iv > 0 ? "+" : ""}${iv}${unit}`;
  };

  function renderWeeklyProgramList(mode) {
    const list = document.getElementById(mode + "WeekPlanList"); if (!list || list.querySelector("input:focus")) return; list.innerHTML = "";
    const activeCh = mode === "custom" ? getActiveCustomHabit() : null;
    if (mode === "custom" && (!activeCh || activeCh.enabled === false)) return;
    const isCustomCheck = Boolean(mode === "custom" && activeCh && activeCh.inputType === "check");
    const isGoodFood = Boolean(mode === "custom" && activeCh && activeCh.builtin === "food");
    const rows = isCustomCheck
      ? ensureCustomCheckWeeks(activeCh)
      : (mode === "custom" ? (activeCh.planWeeks || []) : (st.weekPrograms?.[mode] || []));

    let weekOffset = 0;
    if ((mode === "fitness" || mode === "zen") && st.planWeekOffset) {
      weekOffset = st.planWeekOffset[mode] || 0;
    }

    const currentWeekIdx = weekProgramIndex(st.currentDayKey);
    const activeMonth = Math.floor((currentWeekIdx + weekOffset) / 4);
    const totalMonths = Math.max(1, Math.ceil(rows.length / 4));
    const isPaired = mode !== "fitness" && mode !== "zen" && !isCustomCheck;
    const genPlan = st.sessionPlan?.[mode] || { perWeek: 3, minutes: mode === "fitness" ? 45 : 20 };
    const genWeekTot = Math.max(1, Number(genPlan.perWeek) || 3) * Math.max(5, Number(genPlan.minutes) || 20);
    const baseFood = isGoodFood ? getFoodMealsSum(activeCh) : getFoodMealsSum();
    const baseLimitWeek = mode === "sober"
      ? ((st.config.alcohol?.avgMonthlyDrinks || 8) / 4)
      : (mode === "bet"
        ? ((st.config.bet?.avgMonthlyBets || 8) / 4)
        : (activeCh ? (activeCh.freq === "daily" ? activeCh.avgAmount : activeCh.avgAmount / 4) : 5));

    if ((mode === "fitness" || mode === "zen") && weekOffset !== 0) {
      const indicator = document.getElementById(mode === "fitness" ? "fitPlanWeekIndicator" : "zenPlanWeekIndicator");
      if (indicator) {
        const targetWeek = Math.max(0, currentWeekIdx + weekOffset);
        const targetMonth = Math.floor(targetWeek / 4) + 1;
        const targetWeekInMonth = (targetWeek % 4) + 1;
        indicator.textContent = `Mese ${targetMonth}, Settimana ${targetWeekInMonth}`;
        indicator.style.color = "var(--gold)";
      }
    } else if (mode === "fitness" || mode === "zen") {
      const indicator = document.getElementById(mode === "fitness" ? "fitPlanWeekIndicator" : "zenPlanWeekIndicator");
      if (indicator) {
        indicator.textContent = "Settimana corrente";
        indicator.style.color = "var(--dim)";
      }
    }

    const buildM = mIdx => {
      const mBox = document.createElement("div"), colKey = `${mode}_${activeCh ? activeCh.id + (isCustomCheck ? "_chk_" : "_") : ""}${mIdx}`;
      const isCol = st.collapsedMonths?.[colKey] !== undefined ? st.collapsedMonths[colKey] : (isPaired ? Math.floor(mIdx / 2) !== Math.floor(activeMonth / 2) : mIdx !== activeMonth);
      mBox.className = "month-box" + (mIdx === activeMonth ? " active-month" : "") + (isCol ? " collapsed" : "");

      let mSum = 0;
      for (let w = 0; w < 4; w++) {
        const it = rows[mIdx * 4 + w]; if (it === undefined || it === null) continue;
        if (isCustomCheck) mSum += Array.isArray(it.days) ? it.days.length : 0;
        else if (mode === "fitness" || mode === "zen") mSum += Number(it.minutes || 0) * normalizeDays(it.days, it.sessions ?? 3).length;
        else if (mode === "food") mSum += Number(it.kcal || 0);
        else if (mode === "custom") mSum += Number(it || 0);
        else mSum += Number(it.limit || 0);
      }
      let mDeltaVal = 0, mNeg = false, mTxt = "";
      if (isCustomCheck) {
        mNeg = false; mTxt = `${Math.round(mSum)} gg`;
      } else if (mode === "fitness" || mode === "zen") {
        mDeltaVal = Math.round(mSum - genWeekTot * 4); mNeg = mDeltaVal < 0; mTxt = fmtDelta(mDeltaVal, "m");
      } else if (mode === "food" || isGoodFood) {
        mDeltaVal = Math.round(mSum / 4 - baseFood); mNeg = isGoodFood ? mDeltaVal < 0 : mDeltaVal > 0; mTxt = fmtDelta(mDeltaVal, "/gg");
      } else {
        mDeltaVal = Math.round(mSum - baseLimitWeek * 4); mNeg = (mode === "custom" && activeCh?.goal === "gain") ? mDeltaVal < 0 : mDeltaVal > 0; mTxt = fmtDelta(mDeltaVal);
      }

      const hdr = document.createElement("div"); hdr.className = "month-head";
      hdr.innerHTML = `<div class="month-head-left"><span class="month-chev">▾</span><span>Mese ${mIdx + 1}</span></div><div class="month-head-right"><span class="month-delta ${mNeg ? "neg" : ""}">${mTxt}</span></div>`;
      hdr.onclick = () => { st.collapsedMonths[colKey] = !mBox.classList.contains("collapsed"); save(); mBox.classList.toggle("collapsed"); };
      mBox.appendChild(hdr); const ww = document.createElement("div"); ww.className = "month-weeks";
      for (let w = 0; w < 4; w++) {
        const idx = mIdx * 4 + w, item = rows[idx]; if (item === undefined || item === null) continue;
        const row = document.createElement("div"); row.className = "prow week-plan-row";
        if (isCustomCheck) {
          const curDays = Array.isArray(item.days) ? item.days : [...WEEKDAY_ORDER];
          const dayBtns = WEEKDAY_ORDER.map(wd => `<button type="button" class="day-pill ${curDays.includes(wd) ? "active" : ""}" data-cwd="${wd}">${WEEKDAY_SHORT[wd]}</button>`).join("");
          row.innerHTML = `<div><span>Sett. ${w + 1}</span><span class="week-delta ${curDays.length === 0 ? "zero" : ""}">${curDays.length}/7 gg</span></div><div class="day-pills">${dayBtns}</div>`;
          row.querySelectorAll(".day-pill").forEach(btn => {
            btn.onclick = e => {
              e.stopPropagation();
              const ch = getActiveCustomHabit();
              const cw = ensureCustomCheckWeeks(ch);
              const wd = Number(btn.dataset.cwd);
              const cur = Array.isArray(cw[idx]?.days) ? [...cw[idx].days] : [];
              const pos = cur.indexOf(wd);
              if (pos >= 0) cur.splice(pos, 1); else cur.push(wd);
              cw[idx].days = cur;
              save(); renderAll();
            };
          });
        } else if (mode === "fitness" || mode === "zen") {
          const curDays = normalizeDays(item.days, item.sessions ?? 3), dayBtns = WEEKDAY_ORDER.map(wd => `<button type="button" class="day-pill ${curDays.includes(wd) ? "active" : ""}" data-wd="${wd}">${WEEKDAY_SHORT[wd]}</button>`).join("");
          const wTotMin = Number(item.minutes || 0) * curDays.length, diffW = Math.round(wTotMin - genWeekTot), diffS = Math.round(Number(item.minutes || 0) - Number(genPlan.minutes || 20));
          const dCls = diffW === 0 ? "zero" : (diffW < 0 ? "neg" : "");
          row.innerHTML = `<div><span>Sett. ${w + 1}</span><span class="week-delta ${dCls}">${fmtDelta(diffW, "m")}${diffS !== 0 ? ` (${fmtDelta(diffS, "m")}/s)` : ""}</span></div><input type="number" data-widx="${idx}" min="5" max="600" value="${item.minutes}" /><div class="day-pills">${dayBtns}</div>`;
          row.querySelector("input").onchange = e => {
            st.weekPrograms[mode][idx].minutes = Math.max(5, Math.round(Number(e.target.value) || 5));
            syncSessionPlanFromWeeks(mode); save(); rHome(); renderWeeklyProgramList(mode);
          };
          row.querySelectorAll(".day-pill").forEach(btn => {
            btn.onclick = () => {
              btn.blur();
              const wd = Number(btn.dataset.wd), nd = normalizeDays(st.weekPrograms[mode][idx].days, 3), pos = nd.indexOf(wd);
              if (pos >= 0) { if (nd.length <= 1) return; nd.splice(pos, 1); } else nd.push(wd);
              st.weekPrograms[mode][idx].days = nd;
              st.weekPrograms[mode][idx].sessions = nd.length;
              syncSessionPlanFromWeeks(mode); save(); renderAll();
            };
          });
        } else {
          const val = mode === "food" ? item.kcal : (mode === "custom" ? Number(item) : item.limit);
          const wDelta = (mode === "food" || isGoodFood) ? Math.round(val - baseFood) : Math.round(val - baseLimitWeek);
          const wNeg = isGoodFood ? (wDelta < 0) : (mode === "food" ? (wDelta > 0) : ((mode === "custom" && activeCh?.goal === "gain") ? wDelta < 0 : wDelta > 0));
          const wCls = wDelta === 0 ? "zero" : (wNeg ? "neg" : "");
          row.innerHTML = `<div><span>S${w + 1}</span><span class="week-delta ${wCls}">${fmtDelta(wDelta)}</span></div><input type="number" data-widx="${idx}" min="0" value="${val}" />`;
          row.querySelector("input").onchange = e => {
            const v = Math.max(0, Math.round(Number(e.target.value) || 0));
            if (mode === "food") st.weekPrograms.food[idx].kcal = Math.max(500, v);
            else if (mode === "custom") activeCh.planWeeks[idx] = isGoodFood ? Math.max(500, v) : v;
            else st.weekPrograms[mode][idx].limit = v;
            syncMonth1Summary(mode); save(); renderWeeklyProgramList(mode); rHome();
          };
        }
        ww.appendChild(row);
      }
      mBox.appendChild(ww); return mBox;
    };
    if (isPaired) {
      for (let mIdx = 0; mIdx < totalMonths; mIdx += 2) {
        const pair = document.createElement("div"); pair.className = "months-pair-grid";
        pair.appendChild(buildM(mIdx));
        if (mIdx + 1 < totalMonths) pair.appendChild(buildM(mIdx + 1));
        list.appendChild(pair);
      }
      list.appendChild(createDiffSliderEl(mode, 0, 1, totalMonths));
    } else for (let mIdx = 0; mIdx < totalMonths; mIdx++) list.appendChild(buildM(mIdx));
  }

  function renderCustomConfigPickers() {
    ensureCustomHabits();
    const fBuiltin = getCustomBuiltin("food"), pBuiltin = getCustomBuiltin("porn");
    const fBtn = document.getElementById("ghToggleFoodBtn"), pBtn = document.getElementById("ghTogglePornBtn");
    if (fBtn && fBuiltin) {
      const on = fBuiltin.enabled !== false;
      fBtn.classList.toggle("active", on);
      fBtn.textContent = `🍌 Food: ${on ? "ON" : "OFF"}`;
    }
    if (pBtn && pBuiltin) {
      const on = pBuiltin.enabled !== false;
      pBtn.classList.toggle("active", on);
      pBtn.textContent = `💓 Porn: ${on ? "ON" : "OFF"}`;
    }

    const enabledList = getEnabledCustomHabits();
    const userHabits = getUserCustomHabits();
    const chipsBar = document.getElementById("customHabitsChipBar");
    const cust = getActiveCustomHabit();

    if (chipsBar) {
      chipsBar.innerHTML = enabledList.map(ch => {
        const isSel = cust && ch.id === cust.id;
        const selStyle = isSel
          ? `border-color:${ch.color};background:${ch.color}28;box-shadow:0 0 12px ${ch.color}66;color:#fff;`
          : "";
        return `<button type="button" class="custom-habit-chip ${isSel ? "active" : ""}" data-selch="${ch.id}" style="${selStyle}">${ch.icon} ${ch.title}${ch.reminderTime ? ` (${ch.reminderTime})` : ""}</button>`;
      }).join("");
      chipsBar.querySelectorAll("[data-selch]").forEach(btn => {
        btn.onclick = () => { st.activeCustomEditId = btn.dataset.selch; save(); rPlan(); };
      });
    }

    const addBtn = document.getElementById("btnAddCustomHabit"), delBtn = document.getElementById("btnDelCustomHabit");
    const hasEnabled = enabledList.length > 0 && cust && cust.enabled !== false;
    const isBuiltin = Boolean(cust?.builtin);
    if (addBtn) addBtn.disabled = userHabits.length >= MAX_CUSTOM_HABITS;
    if (delBtn) delBtn.disabled = !hasEnabled || isBuiltin;

    const showEl = (id, show) => { const e = document.getElementById(id); if (e) e.style.display = show ? "" : "none"; };
    if (!hasEnabled) {
      ["customTitleReminderWrap", "customTypeInputWrap", "customSchedDaysWrap", "fieldCustomIcon", "fieldCustomColor", "customFoodSettings", "fieldCustomFreq", "fieldCustomAvg", "customMainBanner", "customWeekPlanList", "btnAddCustomMonth", "btnConfirmCustomData"].forEach(id => showEl(id, false));
      return;
    }

    const isFoodHabit = cust.builtin === "food";
    const isPornHabit = cust.builtin === "porn";
    const isUserHabit = !isBuiltin;

    showEl("customTitleReminderWrap", isUserHabit);
    showEl("fieldCustomReminder", isUserHabit);
    showEl("customTypeInputWrap", isUserHabit);
    showEl("customSchedDaysWrap", isUserHabit);
    showEl("fieldCustomIcon", isUserHabit);
    showEl("fieldCustomColor", isUserHabit);
    showEl("customFoodSettings", isFoodHabit);
    showEl("fieldCustomFreq", !isFoodHabit);
    showEl("fieldCustomAvg", !isFoodHabit && cust.countUnit !== "minutes");
    showEl("customMainBanner", !isFoodHabit);
    showEl("customWeekPlanList", true);
    showEl("btnAddCustomMonth", true);
    showEl("btnConfirmCustomData", true);

    if (isUserHabit) {
      setV("inpCustomTitle", cust.title || "Good Habit");
      setV("inpCustomReminder", cust.reminderTime || "");
      document.getElementById("customTypeCounterBtn")?.classList.toggle("active", cust.inputType !== "check" && cust.countUnit !== "minutes");
      document.getElementById("customTypeMinutesBtn")?.classList.toggle("active", cust.inputType !== "check" && cust.countUnit === "minutes");
      document.getElementById("customTypeCheckBtn")?.classList.toggle("active", cust.inputType === "check");
      const minsWrap = document.getElementById("fieldCustomMinsPerSess");
      if (minsWrap) minsWrap.style.display = (cust.inputType !== "check" && cust.countUnit === "minutes") ? "block" : "none";
      setV("inpCustomMinsPerSess", cust.minsPerSess || 20);

      const schedRow = document.getElementById("customScheduledDaysRow");
      if (schedRow) {
        const sd = Array.isArray(cust.scheduledDays) ? cust.scheduledDays : [...WEEKDAY_ORDER];
        schedRow.innerHTML = WEEKDAY_ORDER.map(wd => `<button type="button" class="day-pill ${sd.includes(wd) ? "active" : ""}" data-csched="${wd}">${WEEKDAY_SHORT[wd]}</button>`).join("");
        schedRow.querySelectorAll("[data-csched]").forEach(btn => {
          btn.onclick = e => {
            e.stopPropagation();
            const ch = getActiveCustomHabit();
            const curSd = Array.isArray(ch.scheduledDays) ? ch.scheduledDays : [...WEEKDAY_ORDER];
            const wd = Number(btn.dataset.csched), cur = [...curSd], pos = cur.indexOf(wd);
            if (pos >= 0) { if (cur.length <= 1) return; cur.splice(pos, 1); } else cur.push(wd);
            ch.scheduledDays = cur;
            if (ch.inputType === "check") ensureCustomCheckWeeks(ch).forEach(row => { row.days = [...cur]; });
            save(); renderAll();
          };
        });
      }

      const ip = document.getElementById("customIconPicker");
      if (ip) {
        ip.innerHTML = CUSTOM_ICONS.map(ic => `<button type="button" class="pchip ${cust.icon === ic ? "active" : ""}" data-cico="${ic}">${ic}</button>`).join("");
        ip.querySelectorAll("button").forEach(b => b.onclick = e => {
          e.stopPropagation();
          getActiveCustomHabit().icon = b.dataset.cico;
          save(); renderAll();
        });
      }
      const cp = document.getElementById("customColorPicker");
      if (cp) {
        cp.innerHTML = CUSTOM_COLORS.map(c => `<button type="button" class="custom-col-chip ${cust.color === c.hex ? "active" : ""}" style="background:${c.hex};" data-ccol="${c.hex}"></button>`).join("");
        cp.querySelectorAll("button").forEach(b => b.onclick = e => {
          e.stopPropagation();
          getActiveCustomHabit().color = b.dataset.ccol;
          save(); renderAll();
        });
      }
    }

    if (isFoodHabit) {
      document.getElementById("customFoodGoalStableBtn")?.classList.toggle("active", cust.goal !== "gain");
      document.getElementById("customFoodGoalGainBtn")?.classList.toggle("active", cust.goal === "gain");
      const tgtWrap = document.getElementById("fieldCustomFoodTarget");
      if (tgtWrap) tgtWrap.style.display = cust.goal === "gain" ? "block" : "none";
      setV("customFoodTargetKcal", cust.targetKcal || 2500);
      renderCustomFoodMealsList();
    }

    const hintEl = document.getElementById("customPlanHint");
    if (hintEl) {
      hintEl.textContent = isFoodHabit
        ? "Obiettivi settimanali di calorie per mantenere o aumentare peso (premio in 🫧 Oxygen)."
        : (cust.inputType === "check"
          ? "Segna i giorni della settimana (Lun–Dom) in ogni settimana di Mese 1, Mese 2+ come su Fitness e Zen."
          : "Scheda giornaliera o settimanale/mensile generata in base al tuo obiettivo (premio in 🫧 Oxygen).");
    }

    document.getElementById("customFreqDaily")?.classList.toggle("active", (cust.freq || "daily") === "daily");
    document.getElementById("customFreqWeekly")?.classList.toggle("active", cust.freq === "weekly");
    document.getElementById("customFreqMonthly")?.classList.toggle("active", cust.freq === "monthly");
    updatePlanTopBannersOnly("custom");
    wireCustomScheduleModalOnce();
  }

  function renderCustomFoodMealsList() {
    const list = document.getElementById("customFoodMealsList"); if (!list || list.querySelector("input:focus")) return;
    const cust = getCustomBuiltin("food"); if (!cust) return;
    if (!Array.isArray(cust.foodMeals) || !cust.foodMeals.length) cust.foodMeals = defMeals();
    const meals = cust.foodMeals;
    list.innerHTML = "";
    meals.forEach((meal, idx) => {
      const row = document.createElement("div");
      row.className = "food-meal-row" + (meal.enabled ? "" : " off");
      row.innerHTML = `<button type="button" class="food-meal-toggle"><span>${meal.enabled ? "✅" : "➕"} ${meal.name}</span></button><input type="number" class="food-meal-kcal" min="50" max="3000" step="25" value="${meal.kcal}" /><button type="button" class="food-meal-del">✕</button>`;
      row.querySelector(".food-meal-toggle").onclick = () => {
        if (meal.enabled && meals.filter(m => m.enabled).length <= 1) return;
        meal.enabled = !meal.enabled;
        const sum = getFoodMealsSum(cust);
        cust.avgAmount = sum;
        cust.planWeeks = buildFoodProgram(sum, cust.goal === "gain" ? cust.targetKcal : sum, cust.goal, Math.max(1, Math.ceil((cust.planWeeks?.length || 8) / 4))).map(x => x.kcal);
        save(); rPlan(); rHome();
      };
      row.querySelector(".food-meal-del").onclick = () => {
        if (meals.length <= 1) return;
        meals.splice(idx, 1);
        const sum = getFoodMealsSum(cust);
        cust.avgAmount = sum;
        cust.planWeeks = buildFoodProgram(sum, cust.goal === "gain" ? cust.targetKcal : sum, cust.goal, Math.max(1, Math.ceil((cust.planWeeks?.length || 8) / 4))).map(x => x.kcal);
        save(); rPlan(); rHome();
      };
      row.querySelector("input").onchange = e => {
        meal.kcal = Math.max(50, Math.round(Number(e.target.value) || 50));
        const sum = getFoodMealsSum(cust);
        cust.avgAmount = sum;
        cust.planWeeks = buildFoodProgram(sum, cust.goal === "gain" ? cust.targetKcal : sum, cust.goal, Math.max(1, Math.ceil((cust.planWeeks?.length || 8) / 4))).map(x => x.kcal);
        save(); rPlan(); rHome();
      };
      list.appendChild(row);
    });
    const sum = getFoodMealsSum(cust);
    cust.avgAmount = sum;
    setTxt("customFoodMealsSumBadge", `${sum} kcal`);
    setTxt("customFoodMealsCount", String(meals.filter(m => m.enabled).length));
    setTxt("customFoodDayKcal", String(sum));
    const oxyMaxMonth = cust.goal === "gain"
      ? Math.max(30, Math.round(((Math.max(0, (cust.targetKcal || 2500) - sum)) / CAL_PER_OXY) * 30))
      : 30;
    setTxt("customFoodMonthVal", `${oxyMaxMonth} Oxy`);
  }

  function renderCustomScheduleModal() {
    const ch = getActiveCustomHabit();
    if (!ch) return;
    const smode = ch.schedMode || "weekly";
    document.querySelectorAll("#schedModeTabs [data-smode]").forEach(b => b.classList.toggle("active", b.dataset.smode === smode));
    const wp = document.getElementById("schedWeeklyPanel"), mp = document.getElementById("schedMonthlyPanel"), rp = document.getElementById("schedRepeatPanel");
    if (wp) wp.style.display = smode === "weekly" ? "block" : "none";
    if (mp) mp.style.display = smode === "monthly" ? "block" : "none";
    if (rp) rp.style.display = smode === "repeat" ? "block" : "none";

    const useTimes = Boolean(ch.schedUseTimesPerWeek);
    document.getElementById("schedSubPickDays")?.classList.toggle("active", !useTimes);
    document.getElementById("schedSubTimesWeek")?.classList.toggle("active", useTimes);
    const dpWrap = document.getElementById("schedDaysPickerWrap"), twWrap = document.getElementById("schedTimesWeekWrap");
    if (dpWrap) dpWrap.style.display = useTimes ? "none" : "block";
    if (twWrap) twWrap.style.display = useTimes ? "block" : "none";

    const sd = Array.isArray(ch.scheduledDays) && ch.scheduledDays.length ? ch.scheduledDays : [...WEEKDAY_ORDER];
    const grid = document.getElementById("schedWeekDaysGrid");
    if (grid) {
      grid.innerHTML = WEEKDAY_ORDER.map(wd => `<button type="button" class="sched-day-circle ${sd.includes(wd) ? "active" : ""}" data-sday="${wd}">${WEEKDAY_SHORT[wd].slice(0, 2)}</button>`).join("");
      grid.querySelectorAll("[data-sday]").forEach(b => {
        b.onclick = () => {
          b.blur();
          const wd = Number(b.dataset.sday), cur = [...sd], pos = cur.indexOf(wd);
          if (pos >= 0) { if (cur.length <= 1) return; cur.splice(pos, 1); } else cur.push(wd);
          ch.scheduledDays = cur;
          ch.schedUseTimesPerWeek = false;
          if (ch.inputType === "check") ensureCustomCheckWeeks(ch).forEach(r => { r.days = [...cur]; });
          save(); renderCustomScheduleModal(); renderAll();
        };
      });
    }
    const isAll = WEEKDAY_ORDER.every(d => sd.includes(d));
    const isWeekdays = [1, 2, 3, 4, 5].every(d => sd.includes(d)) && sd.length === 5;
    const isWeekend = [6, 0].every(d => sd.includes(d)) && sd.length === 2;
    document.getElementById("schedQuickAll")?.classList.toggle("active", !useTimes && isAll);
    document.getElementById("schedQuickWeekdays")?.classList.toggle("active", !useTimes && isWeekdays);
    document.getElementById("schedQuickWeekend")?.classList.toggle("active", !useTimes && isWeekend);
    setTxt("schedTimesWeekVal", String(Math.max(1, Math.min(7, Number(ch.schedTimesPerWeek) || sd.length || 3))));
    setTxt("schedSummaryTxt", useTimes ? `${ch.schedTimesPerWeek || 3} volte a settimana` : (isAll ? "Ogni giorno" : `${sd.length} giorni a settimana: ${WEEKDAY_ORDER.filter(d => sd.includes(d)).map(d => WEEKDAY_SHORT[d]).join(", ")}`));

    const mGrid = document.getElementById("schedMonthDaysGrid");
    if (mGrid) {
      const mDays = Array.isArray(ch.monthlyDays) ? ch.monthlyDays : [];
      mGrid.innerHTML = Array.from({ length: 31 }, (_, i) => i + 1).map(n => `<button type="button" class="sched-mday-btn ${mDays.includes(n) ? "active" : ""}" data-smday="${n}">${n}</button>`).join("");
      mGrid.querySelectorAll("[data-smday]").forEach(b => {
        b.onclick = () => {
          b.blur();
          const n = Number(b.dataset.smday), cur = [...mDays], pos = cur.indexOf(n);
          if (pos >= 0) cur.splice(pos, 1); else cur.push(n);
          ch.monthlyDays = cur.sort((a, b2) => a - b2);
          save(); renderCustomScheduleModal(); renderAll();
        };
      });
    }
    setTxt("schedRepeatDaysVal", `${Math.max(2, Number(ch.repeatEveryDays) || 2)}g`);

    const sDate = ch.startDate || st.currentDayKey;
    const inpS = document.getElementById("inpSchedStartDate"), inpE = document.getElementById("inpSchedEndDate");
    if (inpS) inpS.value = sDate;
    if (inpE) inpE.value = ch.endDate || "";
    document.getElementById("btnSchedStartToday")?.classList.toggle("active", !ch.startDate || ch.startDate === st.currentDayKey);
    setTxt("schedEndSubTxt", ch.endDate ? `Fino al ${dShort(ch.endDate)}` : "Senza fine");
    const durTag = ch.schedDurTag || (ch.endDate ? "custom" : "forever");
    document.getElementById("schedDurForever")?.classList.toggle("active", durTag === "forever");
    document.getElementById("schedDur1w")?.classList.toggle("active", durTag === "1w");
    document.getElementById("schedDur2w")?.classList.toggle("active", durTag === "2w");
    document.getElementById("schedDur1m")?.classList.toggle("active", durTag === "1m");
  }

  function wireCustomScheduleModalOnce() {
    const mod = document.getElementById("modalCustomSchedule");
    if (!mod || mod.dataset.wired) return;
    mod.dataset.wired = "1";
    onClick("btnOpenCustomSchedule", () => { renderCustomScheduleModal(); openM("modalCustomSchedule"); });
    onClick("btnCloseCustomSched", () => { closeM("modalCustomSchedule"); save(); renderAll(); });
    mod.addEventListener("click", e => { if (e.target === mod) { closeM("modalCustomSchedule"); save(); renderAll(); } });
    document.querySelectorAll("#schedModeTabs [data-smode]").forEach(b => {
      b.onclick = () => {
        const ch = getActiveCustomHabit();
        ch.schedMode = b.dataset.smode;
        if (ch.schedMode === "monthly") ch.freq = "monthly";
        else if (ch.schedMode === "weekly") ch.freq = ch.schedUseTimesPerWeek ? "weekly" : "daily";
        save(); renderCustomScheduleModal(); renderAll();
      };
    });
    onClick("schedSubPickDays", () => { const ch = getActiveCustomHabit(); ch.schedUseTimesPerWeek = false; ch.freq = "daily"; save(); renderCustomScheduleModal(); renderAll(); });
    onClick("schedSubTimesWeek", () => {
      const ch = getActiveCustomHabit();
      ch.schedUseTimesPerWeek = true;
      ch.freq = "weekly";
      const n = clamp(Number(ch.schedTimesPerWeek) || ch.scheduledDays?.length || 3, 1, 7);
      ch.schedTimesPerWeek = n;
      ch.scheduledDays = DEFAULT_DAY_POOL.slice(0, n);
      if (ch.inputType === "check") ensureCustomCheckWeeks(ch).forEach(r => { r.days = [...ch.scheduledDays]; });
      save(); renderCustomScheduleModal(); renderAll();
    });
    const setPresetDays = days => {
      const ch = getActiveCustomHabit();
      ch.schedUseTimesPerWeek = false;
      ch.scheduledDays = [...days];
      if (ch.inputType === "check") ensureCustomCheckWeeks(ch).forEach(r => { r.days = [...days]; });
      save(); renderCustomScheduleModal(); renderAll();
    };
    onClick("schedQuickAll", () => setPresetDays(WEEKDAY_ORDER));
    onClick("schedQuickWeekdays", () => setPresetDays([1, 2, 3, 4, 5]));
    onClick("schedQuickWeekend", () => setPresetDays([6, 0]));
    const chgTimes = d => {
      const ch = getActiveCustomHabit();
      const n = clamp((Number(ch.schedTimesPerWeek) || 3) + d, 1, 7);
      ch.schedTimesPerWeek = n; ch.avgAmount = n;
      ch.scheduledDays = DEFAULT_DAY_POOL.slice(0, n);
      if (ch.inputType === "check") ensureCustomCheckWeeks(ch).forEach(r => { r.days = [...ch.scheduledDays]; });
      save(); renderCustomScheduleModal(); renderAll();
    };
    onClick("btnSchedTimesMinus", () => chgTimes(-1));
    onClick("btnSchedTimesPlus", () => chgTimes(1));
    const chgRep = d => {
      const ch = getActiveCustomHabit();
      ch.repeatEveryDays = clamp((Number(ch.repeatEveryDays) || 2) + d, 2, 30);
      save(); renderCustomScheduleModal(); renderAll();
    };
    onClick("btnSchedRepMinus", () => chgRep(-1));
    onClick("btnSchedRepPlus", () => chgRep(1));
    onClick("btnSchedStartToday", () => { const ch = getActiveCustomHabit(); ch.startDate = st.currentDayKey; save(); renderCustomScheduleModal(); renderAll(); });
    document.getElementById("inpSchedStartDate")?.addEventListener("change", e => { const ch = getActiveCustomHabit(); ch.startDate = e.target.value || st.currentDayKey; save(); renderCustomScheduleModal(); renderAll(); });
    document.getElementById("inpSchedEndDate")?.addEventListener("change", e => { const ch = getActiveCustomHabit(); ch.endDate = e.target.value || null; ch.schedDurTag = ch.endDate ? "custom" : "forever"; save(); renderCustomScheduleModal(); renderAll(); });
    const setDur = (tag, addDays) => {
      const ch = getActiveCustomHabit();
      const base = ch.startDate || st.currentDayKey;
      ch.schedDurTag = tag;
      ch.endDate = addDays ? addD(base, addDays) : null;
      save(); renderCustomScheduleModal(); renderAll();
    };
    onClick("schedDurForever", () => setDur("forever", 0));
    onClick("schedDur1w", () => setDur("1w", 7));
    onClick("schedDur2w", () => setDur("2w", 14));
    onClick("schedDur1m", () => setDur("1m", 30));
  }
  function rPlan() {
    document.querySelectorAll(".plan-mode-card").forEach(c => {
      c.style.display = (c.dataset.planmode === (st.activeMode || "smoke")) ? "" : "none";
    });
    const openBtn = document.getElementById("btnOpenPlanDataModal");
    if (openBtn) {
      const mCol = getModeColor(st.activeMode || "smoke");
      openBtn.style.borderColor = mCol;
      openBtn.style.color = mCol;
      openBtn.style.background = `${mCol}22`;
    }
    renderSessionPlan(); renderFoodMealsList(); renderCustomConfigPickers();
    ["sbApplRadio","sbApplGramo","sbApplNeon","sbApplFan","sbApplUv","sbApplLamp"].forEach((id, i) => {
      const b = document.getElementById(id);
      if (b) b.classList.toggle("active", applianceActive(APPLIANCES[i].id));
    });
    updatePlanTopBannersOnly("fitness"); updatePlanTopBannersOnly("zen");
    ["sober", "food", "bet", "custom", "fitness", "zen"].forEach(renderWeeklyProgramList);
    const wu = getWarmupInfo(), wb = document.getElementById("planWarmupBanner");
    if (wb) {
      wb.style.display = wu.hasWarmup ? "block" : "none";
      if (wu.hasWarmup) wb.innerHTML = `🔥 <strong>Settimana di Riscaldamento</strong> (${dShort(wu.start)} → Dom ${dShort(addD(wu.firstMonday, -1))})`;
    }
    const c = st.config;
    setV("inpAvgDrinks", c.alcohol.avgMonthlyDrinks); setV("inpDrinkPrice", c.alcohol.drinkPrice);
    setTxt("calcUnitDrink", fE(soberDrinkValue())); setTxt("calcDayDrinks", fmtMin(c.alcohol.avgMonthlyDrinks));
    setTxt("calcMonthAlcoholCost", fE(c.alcohol.avgMonthlyDrinks * soberDrinkValue()));
    setV("inpAvgBets", c.bet.avgMonthlyBets); setV("inpBetPrice", c.bet.betPrice); updatePlanTopBannersOnly("bet");
    updatePlanTopBannersOnly("food");
    document.getElementById("modePouchBtn")?.classList.toggle("active", c.mode === "pouch");
    document.getElementById("modePackBtn")?.classList.toggle("active", c.mode === "pack");
    if (document.getElementById("fieldPackGrams")) document.getElementById("fieldPackGrams").style.display = c.mode === "pouch" ? "flex" : "none";
    if (document.getElementById("fieldPackCount")) document.getElementById("fieldPackCount").style.display = c.mode === "pack" ? "flex" : "none";
    setV("inpAvgSigs", c.avgDailyCigs || 1); setV("inpGramsPerCig", c.gramsPerCig);
    setV("inpGramsPerDay", rD4((c.avgDailyCigs || 1) * c.gramsPerCig));
    setV("inpPackPrice", c.packPrice); setV("inpPackGrams", c.packGrams); setV("inpPackCount", c.packCigs); setV("inpStartDate", c.startDate);
    updatePlanTopBannersOnly("smoke");
    syncSandboxBtns();
    rGardenBalSimulator();
  }
  function rWeeks() {
    const l = document.getElementById("planList"); if (!l || l.querySelector("input:focus")) return; l.innerHTML = "";
    const rows = st.planTargets || [], cw = wkIdx(st.currentDayKey), activeMonth = Math.floor(cw / 4), totalMonths = Math.max(1, Math.ceil(rows.length / 4));
    const baseAvg = Math.max(1, Number(st.config.avgDailyCigs) || 1);
    const buildM = mIdx => {
      const mBox = document.createElement("div"), colKey = `smoke_${mIdx}`, isCol = st.collapsedMonths?.[colKey] !== undefined ? st.collapsedMonths[colKey] : (Math.floor(mIdx / 2) !== Math.floor(activeMonth / 2));
      mBox.className = "month-box" + (mIdx === activeMonth ? " active-month" : "") + (isCol ? " collapsed" : "");
      let mDiffTotal = 0;
      for (let w = 0; w < 4; w++) { const v = rows[mIdx * 4 + w]; if (v !== undefined) mDiffTotal += (v - baseAvg) * 7; }
      const hdr = document.createElement("div"); hdr.className = "month-head";
      hdr.innerHTML = `<div class="month-head-left"><span class="month-chev">▾</span><span>Mese ${mIdx + 1}</span></div><div class="month-head-right"><span class="month-delta ${mDiffTotal > 0 ? "neg" : ""}">${fmtDelta(mDiffTotal)}</span></div>`;
      hdr.onclick = () => { st.collapsedMonths[colKey] = !mBox.classList.contains("collapsed"); save(); mBox.classList.toggle("collapsed"); };
      mBox.appendChild(hdr); const ww = document.createElement("div"); ww.className = "month-weeks";
      for (let w = 0; w < 4; w++) {
        const idx = mIdx * 4 + w; if (idx >= rows.length) continue;
        const diff = Math.round(rows[idx] - baseAvg), wCls = diff === 0 ? "zero" : (diff > 0 ? "neg" : "");
        const r = document.createElement("div"); r.className = "prow" + (idx === cw ? " current" : "");
        r.innerHTML = `<div><span>S${w + 1}</span><span class="week-delta ${wCls}">${fmtDelta(diff, "/gg")}</span></div><input type="number" data-widx="${idx}" min="1" max="100" value="${rows[idx]}" />`;
        r.querySelector("input").onchange = e => { st.planTargets[idx] = Math.max(1, parseInt(e.target.value, 10) || 1); if (idx === 0) syncMonth1Summary("smoke"); save(); rWeeks(); rHome(); };
        ww.appendChild(r);
      }
      mBox.appendChild(ww); return mBox;
    };
    for (let mIdx = 0; mIdx < totalMonths; mIdx += 2) {
      const pair = document.createElement("div"); pair.className = "months-pair-grid";
      pair.appendChild(buildM(mIdx));
      if (mIdx + 1 < totalMonths) pair.appendChild(buildM(mIdx + 1));
      l.appendChild(pair);
    }
    l.appendChild(createDiffSliderEl("smoke", 0, 1, totalMonths));
  }
  function rProf() {
    const p = st.profile;
    setTxt("drawerAvatar", p.avatarIcon); setTxt("profileAvatarPreview", p.avatarIcon);
    setTxt("drawerUserName", p.name || "Ospite"); setTxt("drawerUserEmail", p.email || "Accedi dal Profilo");
    setV("inpProfName", p.name === "Ospite" ? "" : p.name); setV("inpProfEmail", p.email); setV("inpProfPass", p.password);
    const ir = document.getElementById("avatarIconPicker");
    if (ir) {
      ir.innerHTML = ICONS.map(ic => `<button type="button" class="pchip ${p.avatarIcon === ic ? "active" : ""}">${ic}</button>`).join("");
      ir.querySelectorAll("button").forEach(b => b.onclick = () => { p.avatarIcon = b.textContent; save(); rProf(); });
    }
  }
  function rPay() {
    const bal = rD2(st.vaultEarningsTotal);
    setHtml("payBalanceDisplay", `${fZ(bal)} <small style="font-size:.85rem;color:var(--dim);">• ${fE(bal * 0.01)}</small>`);
    if (document.getElementById("payProgressBar")) document.getElementById("payProgressBar").style.width = Math.min(100, (bal / MIN_PAY) * 100) + "%";
    setTxt("payMinNote", bal >= MIN_PAY ? `✓ Soglia raggiunta: ${MIN_PAY} Z̸ = 1,00 €` : `Ti mancano ${fZPlain(MIN_PAY - bal)}`);
    document.querySelectorAll("[data-paymethod]").forEach(b => b.classList.toggle("active", b.dataset.paymethod === st.payMethod));
    setTxt("lblPayDest", st.payMethod === "PayPal" ? "Email PayPal" : "Wallet Crypto (USDT/LTC)");
    setHtml("payoutLog", !st.payoutHistory.length ? `<div style="text-align:center;color:var(--dim);font-size:.8rem;padding:8px;">Nessuna richiesta.</div>` : st.payoutHistory.map(p => `<div class="titem earn"><div><strong>${p.method}</strong> • ${dShort(p.date)}</div><strong style="color:var(--green);">${fZ(p.amount)}</strong></div>`).join(""));
  }

  const MEM = ["💎", "💎", "🌸", "🌸", "⚡", "⚡", "🌿", "🌿"]; let mf = [], mm = 0;
  function initMem() {
    const g = document.getElementById("memoryGrid"); if (!g) return;
    g.innerHTML = ""; mf = []; mm = 0; setTxt("memPairsFound", "0 / 4");
    [...MEM].sort(() => Math.random() - 0.5).forEach(v => {
      const c = document.createElement("div"); c.className = "mc hidden";
      c.onclick = () => {
        if (c.classList.contains("matched") || !c.classList.contains("hidden") || mf.length >= 2) return;
        c.classList.remove("hidden"); c.textContent = v; mf.push(c);
        if (mf.length === 2) {
          const [a, b] = mf;
          if (a.textContent === b.textContent) {
            a.classList.add("matched"); b.classList.add("matched"); mm++;
            setTxt("memPairsFound", `${mm} / 4`); mf = [];
            if (mm === 4) { st.plant.usedToday.mem = true; collectBoost("mem"); setTimeout(closeAllSos, 900); }
          } else {
            setTimeout(() => { a.classList.add("hidden"); a.textContent = ""; b.classList.add("hidden"); b.textContent = ""; mf = []; }, 650);
          }
        }
      };
      g.appendChild(c);
    });
  }
  let radPlaying = false, radT = null, radSec = 300; const audioEl = document.getElementById("relaxAudioStream");
  function updateRadUi() {
    const ts = `${String(Math.floor(radSec / 60)).padStart(2, "0")}:${String(radSec % 60).padStart(2, "0")}`;
    setTxt("radioTimerDisplay", ts); setTxt("miniRadioTime", radSec <= 0 ? "✓ Pronto!" : ts);
    document.getElementById("radWaves")?.classList.toggle("playing", radPlaying);
    const btn = document.getElementById("btnRadioClaim");
    if (btn) { btn.disabled = radSec > 0; btn.textContent = radSec > 0 ? `⏳ Ascolta ${ts}` : "✓ Raccogli 1 Batteria (+1h)"; }
    document.getElementById("miniRadioPill")?.classList.toggle("open", radPlaying && !document.getElementById("modalSosRadio")?.classList.contains("open"));
  }
  function toggleRadio() {
    if (!radPlaying) {
      audioEl && (audioEl.src = "https://ice1.somafm.com/groovesalad-128-mp3", audioEl.play().catch(() => {}));
      radPlaying = true; setTxt("radioIco", "⏸️"); clearInterval(radT);
      radT = setInterval(() => { if (radSec > 0) { radSec--; updateRadUi(); if (radSec <= 0) clearInterval(radT); } }, 1000);
    } else {
      audioEl && (audioEl.pause(), audioEl.src = "");
      radPlaying = false; clearInterval(radT); setTxt("radioIco", "▶️");
    }
    updateRadUi();
  }
  onClick("radioPlayBtn", toggleRadio);
  onClick("btnRadioMinimize", () => { document.getElementById("modalSosRadio")?.classList.remove("open"); updateRadUi(); });
  onClick("miniRadioPill", () => { document.getElementById("modalSosRadio")?.classList.add("open"); updateRadUi(); });
  onClick("btnRadioClaim", () => {
    if (radSec > 0) return;
    if (radPlaying) toggleRadio();
    st.plant.usedToday.radio = true; collectBoost("radio"); radSec = 300; closeAllSos();
  });
  const closeAllSos = () => { document.querySelectorAll(".smod").forEach(m => m.classList.remove("open")); updateRadUi(); };
  onClick("btnOpenSos", () => { closeAllSos(); setTxt("sosMenuTitle", MODE_META[st.activeMode]?.isTime ? "🧘 Pausa Relax" : "🆘 Supera la Voglia"); document.getElementById("modalSosMenu")?.classList.add("open"); });
  onClick("closeSosMenu", closeAllSos);
  let wT = null, wS = 300;
  function updateWalkUi() {
    const ts = `${String(Math.floor(wS / 60)).padStart(2, "0")}:${String(wS % 60).padStart(2, "0")}`;
    setTxt("walkTimerDisplay", ts);
    const bd = document.getElementById("btnWalkDone");
    if (bd) { bd.disabled = wS > 0; bd.textContent = wS > 0 ? `⏳ Attendi ${ts}` : "✓ Raccogli 1 Vinile (+1h)"; }
  }
  ["Water", "Gum", "Walk", "Care", "Mem", "Radio", "Tv"].forEach(k => {
    const tp = k.toLowerCase(), mid = "modalSos" + k,
          fn = tp === "mem" ? initMem : (tp === "care" ? () => { bCyc = 0; stopBr(); } : (tp === "walk" ? () => { clearInterval(wT); wS = 300; updateWalkUi(); } : null));
    const op = () => {
      if (st.plant.usedToday[tp]) { toast("⚠️ Già completata oggi!"); return; }
      closeAllSos(); document.getElementById(mid)?.classList.add("open"); fn && fn();
    };
    onClick("openSos" + k, op); onClick("btnAct" + k, op);
    onClick("closeSos" + k, () => { clearInterval(wT); closeAllSos(); });
  });
  onClick("glassInteractive", () => {
    document.getElementById("glassBody")?.classList.add("tilt");
    st.plant.usedToday.water = true;
    setTimeout(() => { collectBoost("water"); closeAllSos(); document.getElementById("glassBody")?.classList.remove("tilt"); }, 900);
  });
  onClick("gumBoxInteractive", () => {
    document.getElementById("gumStrip")?.classList.add("pop");
    st.plant.usedToday.gum = true;
    setTimeout(() => { collectBoost("gum"); closeAllSos(); document.getElementById("gumStrip")?.classList.remove("pop"); }, 900);
  });
  onClick("btnWalkStart", () => { clearInterval(wT); wT = setInterval(() => { if (wS > 0) { wS--; updateWalkUi(); if (wS <= 0) clearInterval(wT); } }, 1000); });
  onClick("btnWalkDone", () => { if (wS > 0) return; clearInterval(wT); st.plant.usedToday.walk = true; collectBoost("walk"); closeAllSos(); wS = 300; });
  onClick("btnWatchTvAd", () => playSimVideo(() => { st.plant.usedToday.tv = true; collectBoost("tv"); closeAllSos(); }));
  let bT = null, bRun = false, bCyc = 0, pIdx = 0, sL = 4;
  const PH = [{ n: "INSPIRA", s: 4, sc: 1.3, c: "pi" }, { n: "HOLD", s: 7, sc: 1.3, c: "ph" }, { n: "ESPIRA", s: 8, sc: 0.8, c: "pe" }];
  function stopBr() { clearInterval(bT); bRun = false; setTxt("btnBreathToggle", "▶ Inizia"); rBr(); }
  function rBr() {
    const p = PH[pIdx], c = document.getElementById("breathCircle");
    if (c) { c.className = "bcirc " + (bRun ? p.c : ""); c.style.transform = bRun ? `scale(${p.sc})` : "scale(1)"; }
    setTxt("breathPhaseTxt", bRun ? p.n : "PRONTO"); setTxt("breathSecTxt", bRun ? sL : "4"); setTxt("breathCyclesTxt", `Cicli: ${bCyc} / 5`);
    const bc = document.getElementById("btnBreathClaim");
    if (bc) { bc.disabled = bCyc < 5; bc.textContent = bCyc >= 5 ? "✓ Raccogli +1h Ventilatore" : `⏳ Completa 5 Cicli (${bCyc}/5)`; }
  }
  onClick("btnBreathToggle", () => {
    if (bRun) stopBr();
    else {
      clearInterval(bT); bRun = true; pIdx = 0; sL = PH[0].s; setTxt("btnBreathToggle", "⏸ Ferma"); rBr();
      bT = setInterval(() => {
        sL--;
        if (sL <= 0) { pIdx = (pIdx + 1) % PH.length; if (pIdx === 0) bCyc++; sL = PH[pIdx].s; }
        rBr();
      }, 1000);
    }
  });
  onClick("btnBreathClaim", () => { if (bCyc < 5) return; stopBr(); st.plant.usedToday.care = true; collectBoost("care"); closeAllSos(); });

  document.querySelectorAll("#globalModeBar .mode-tab").forEach(b => { b.onclick = () => { st.activeMode = b.dataset.mode; save(); renderAll(); }; });
  document.querySelectorAll("#homeWeekdayBar .weekday-tab").forEach(b => {
    b.onclick = () => {
      selectedViewDayKey = addD(weekKey(st.currentDayKey), Number(b.dataset.wdoffset || 0));
      rHome();
    };
  });
  document.querySelectorAll(".hfilter-btn").forEach(b => { b.onclick = () => { st.historyFilter = b.dataset.filter; save(); rWallet(); }; });
  document.querySelectorAll(".rbtn").forEach(b => { b.onclick = () => { st.statsRange = Number(b.dataset.range) || 7; save(); rWallet(); }; });
  WALLET_SAVED_MODES.forEach(bh => onClick(`walletShow${bh[0].toUpperCase() + bh.slice(1)}`, e => { e.stopPropagation(); st.walletSavedFilters[bh] = !st.walletSavedFilters[bh]; save(); rWallet(); }));
  onClick("walletShowFitness", e => { e.stopPropagation(); st.walletDedicatedFilters.fitness = !st.walletDedicatedFilters.fitness; save(); rWallet(); });
  onClick("walletShowZen", e => { e.stopPropagation(); st.walletDedicatedFilters.zen = !st.walletDedicatedFilters.zen; save(); rWallet(); });
  onClick("cardContoRisparmiato", () => { st.activeStatsPanel = st.activeStatsPanel === "saved" ? null : "saved"; save(); rWallet(); });
  onClick("cardContoDedicato", () => { st.activeStatsPanel = st.activeStatsPanel === "dedicated" ? null : "dedicated"; save(); rWallet(); });
  onClick("cardContoGuadagnato", () => { st.activeStatsPanel = st.activeStatsPanel === "earned" ? null : "earned"; save(); rWallet(); });
  onClick("closeSavedStats", e => { e.stopPropagation(); st.activeStatsPanel = null; save(); rWallet(); });
  onClick("closeDedicatedStats", e => { e.stopPropagation(); st.activeStatsPanel = null; save(); rWallet(); });
  onClick("closeEarnedStats", e => { e.stopPropagation(); st.activeStatsPanel = null; save(); rWallet(); });
  onClick("btnOpenMonthCalendar", openMonthCalendar);
  onClick("closeMonthCalendar", () => document.getElementById("modalMonthCalendar")?.classList.remove("open"));
  onClick("closeMonthCalendarBtn", () => document.getElementById("modalMonthCalendar")?.classList.remove("open"));
  document.querySelectorAll(".sim-pbtn[data-simamt]").forEach(b => { b.onclick = () => { st.simAmount = Number(b.dataset.simamt) || 100; save(); rSimulator(); }; });
  document.getElementById("inpSimAmount")?.addEventListener("input", e => { st.simAmount = Math.max(0, parseFloat(e.target.value) || 0); save(); rSimulator(); });

  onClick("btnStartChallenge", () => {
    const m = st.activeMode || "smoke";
    setChalStart(m, Date.now());
    st.challengeCloversUsedByMode[m] = [];
    st.challengeCloverSavedCampsByMode[m] = [];
    if (MODE_META[m]?.isTime) st.challengeSessions[m] = 0;
    save(); renderAll(); toast(`🚀 Scalata ${MODE_META[m].title} iniziata!`);
  });
  onClick("btnFailChallenge", () => {
    const m = st.activeMode || "smoke", isTimeMode = MODE_META[m]?.isTime, startTs = getChalStart(m), hc = startTs > 0 ? Math.floor((Date.now() - startTs) / 3600000) : 0, sessDone = isTimeMode ? Math.max(0, Number(st.challengeSessions?.[m] || 0)) : 0, savedCamps = getChalSavedCamps(m), camps = getModeCamps();
    let reached = 0;
    camps.forEach(c => { if (hc >= c.h && (!isTimeMode || sessDone >= c.reqSessions || savedCamps.includes(c.id))) reached++; });
    const used = getChalClovers(m);
    let firstAvail = -1;
    for (let i = 0; i < 5; i++) if (reached >= (i + 1) && !used.includes(i)) { firstAvail = i; break; }
    if (firstAvail >= 0) {
      askConfirm("🍀 Vuoi usare 1 Quadrifoglio?", `Hai un Quadrifoglio (<strong>Tappa ${firstAvail + 1}</strong>)!`, () => {
        used.push(firstAvail); save(); rChallenge(); toast("🍀 Sfida salvata!");
      }, "🍀");
      return;
    }
    askConfirm(`Azzerare ${MODE_META[m].title}?`, "Azzerare questo cronometro?", () => {
      setChalStart(m, 0); st.challengeCloversUsedByMode[m] = []; st.challengeCloverSavedCampsByMode[m] = []; if (isTimeMode) st.challengeSessions[m] = 0; save(); renderAll(); toast("Sfida azzerata.");
    }, "🚬");
  });
  onClick("btnOpenBunkerModal", () => window.openBunkerDepositModal());
  onClick("closeBunkerModal", () => document.getElementById("modalBunkerDeposit")?.classList.remove("open"));
  onClick("btnDepositBunker", () => {
    const inp = document.getElementById("inpBunkerDeposit"), amt = rD2(parseFloat(inp?.value) || 0);
    if (amt <= 0 || amt > st.vaultEarningsTotal) { toast("⚠️ Saldo Z̸ insufficiente!"); return; }
    document.getElementById("modalBunkerDeposit")?.classList.remove("open");
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal - amt);
    st.bunker.base = rD2((st.bunker.base || 0) + amt);
    st.bunker.totalDeposited = rD2((st.bunker.totalDeposited || 0) + amt);
    st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "🏰", label: "Deposito Bunker", amountText: `-${fZPlain(amt)}` });
    if (inp) inp.value = "";
    save(); renderAll();
  });
  onClick("btnUseIceberg", () => {
    ensurePeriods();
    if (getPiggyLevel(st.activeMode).idx < 3 || isFrozenDay(st.currentDayKey) || (st.iceberg.used || 0) >= 6) return;
    st.iceberg.used++; st.iceberg.dates.push(st.currentDayKey); save(); renderAll(); toast("🧊 Giornata congelata!");
  });
  onClick("btnPeakHour", () => {
    const m = st.activeMode || "smoke"; if (getPiggyLevel(m).idx < 4) return;
    const ins = computePeakInsight(m);
    setTxt("peakHourModalTitle", ins.title); setTxt("peakHourModalSub", ins.sub); setHtml("peakHourModalBody", ins.body);
    document.getElementById("modalPeakHour")?.classList.add("open");
  });
  onClick("btnDiamondSpecial", () => {
    const m = st.activeMode || "smoke", info = getPiggyLevel(m);
    if (info.idx < 5 || info.vesselFill < info.cap) return;
    if (usesHourglass(m)) askConfirm("🔄 Girare la Clessidra?", "Giri la Clessidra Lv.5 per <strong>+25 Z̸</strong>!", () => flipHourglassLv5(m), "🔄");
    else askConfirm("🔨 Rompere il Porcellino?", "Rompi il porcellino Lv.5 per <strong>+75 Z̸</strong>!", () => smashPiggy(m), "🔨");
  });
  onClick("btnOpenGadget", openGadgetModal);

  onClick("btnWaterPlant", () => {
    if ((st.gardenAccessUntil || 0) <= Date.now() || (st.warehouse?.water || 0) < 15) return;
    st.warehouse.water -= 15;
    st.plant.waterLevel = Math.min(150, Math.round((st.plant.waterLevel || 0) + 15));
    st.plant.lastWaterTs = Date.now(); save(); renderAll(); toast("💧 Piantina innaffiata (+15%)!");
  });
  onClick("btnFertilizePlant", () => {
    if ((st.gardenAccessUntil || 0) <= Date.now() || (st.plant.fertLevel || 0) >= 100 || (st.warehouse?.fert || 0) < 35 || (st.plant.waterLevel || 0) < 20) return;
    st.warehouse.fert -= 35; st.plant.waterLevel -= 20;
    st.plant.fertInvested = rD2((st.plant.fertInvested || 0) + 10);
    st.plant.fertLevel = Math.min(100, Math.round((st.plant.fertLevel || 0) + 35));
    st.plant.lastFertTs = Date.now(); save(); renderAll(); toast("🌾 Concimata!");
  });
  onClick("btnDedicatePlant", () => {
    const fit = Math.max(0, Number(st.balances.fitness) || 0), zen = Math.max(0, Number(st.balances.zen) || 0);
    if (!st.plant.seedPurchased || (st.gardenAccessUntil || 0) > Date.now() || (fit + zen) < 10) return;
    let rem = 10;
    if (zen >= rem) { st.balances.zen = rD2(zen - rem); rem = 0; }
    else { rem -= zen; st.balances.zen = 0; st.balances.fitness = rD2(Math.max(0, fit - rem)); }
    st.gardenAccessUntil = Date.now() + 600000;
    st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "⏳", label: "Tempo dedicato (Sport + Zen)", amountText: "-10 min" });
    save(); renderAll(); toast("⏳ Dedicati 10 minuti (Sport + Zen)!");
  });

  onClick("btnBuySeed", () => {
    const gainFrame = document.getElementById("gainFrame");
    const gAPI = gainFrame && gainFrame.contentWindow && gainFrame.contentWindow.GainGardenAPI ? gainFrame.contentWindow.GainGardenAPI : null;
    const tal = gAPI && typeof gAPI.getTalismans === "function" ? Number(gAPI.getTalismans()) || 0 : 0;
    if (st.plant.seedPurchased || tal < 50) return;
    if (gAPI && typeof gAPI.spendTalismans === "function") gAPI.spendTalismans(50);
    st.plant.fertInvested = rD2((st.plant.fertInvested || 0) + 50);
    st.plant.seedPurchased = true; st.plant.cycleDay = 1; st.plant.waterLevel = 0; st.plant.internalTempC = 20;
    st.plant.darkHours = 0; st.plant.lightHours = 0;
    st.plant.lastEnergyTs = Date.now(); st.plant.lastYieldTs = Date.now(); st.plant.lastDecayTs = Date.now();
    checkRealPlantLifecyclePreset();
    save(); renderAll(); toast("🌱 Seme piantato!");
  });

  ["PiggyInfo", "PiggyLevels", "PeakHour", "JarInfo", "JarLevels", "GardenInfo"].forEach(n => {
    onClick("close" + n, () => document.getElementById("modal" + n)?.classList.remove("open"));
    onClick("close" + n + "Btn", () => document.getElementById("modal" + n)?.classList.remove("open"));
  });
  onClick("btnInfoPiggy", () => {
    setTxt("piggyInfoModalTitle", "🐷 Guida");
    setHtml("piggyInfoModalBody", "Accumuli a mezzanotte rispettando il tuo limite. Riduci o inizia la Sfida 360g per rigenerare i tuoi organi!");
    document.getElementById("modalPiggyInfo")?.classList.add("open");
  });
  onClick("btnPiggyLevels", () => {
    const m = st.activeMode || "smoke", info = getPiggyLevel(m);
    setTxt("piggyLevelsModalTitle", `👑 Livelli ${MODE_META[m].title}`);
    setHtml("piggyLevelsModalBody", [1, 2, 3, 4, 5].map(n => `<div class="lvl-row ${n === info.idx ? "current" : (info.idx > n ? "reached" : "")}">Lv.${n}</div>`).join(""));
    document.getElementById("modalPiggyLevels")?.classList.add("open");
  });
  onClick("btnInfoJar", () => document.getElementById("modalJarInfo")?.classList.add("open"));
  onClick("btnJarLevels", () => document.getElementById("modalJarLevels")?.classList.add("open"));
  onClick("btnOpenGardenInfo", () => document.getElementById("modalGardenInfo")?.classList.add("open"));
  onClick("btnCloseMidnightSummary", () => document.getElementById("modalMidnightSummary")?.classList.remove("open"));
  onClick("btnCloseAdReward", () => document.getElementById("modalAdReward")?.classList.remove("open"));

  function ensureLifecyclePresets() {
    if (!Array.isArray(st.lifecyclePresets)) st.lifecyclePresets = [];
    return st.lifecyclePresets;
  }
  function getSelectedLifecyclePreset() {
    const list = ensureLifecyclePresets();
    if (!list.length) return null;
    if (!lifecycleSim.selectedPresetId || !list.some(p => p.id === lifecycleSim.selectedPresetId)) {
      lifecycleSim.selectedPresetId = list[0].id;
    }
    return list.find(p => p.id === lifecycleSim.selectedPresetId) || null;
  }
  function createNewLifecyclePreset(autoName = null) {
    const list = ensureLifecyclePresets();
    const id = "lcp_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    const p = {
      id,
      name: autoName || `Preset #${list.length + 1}`,
      events: [],
      firedEventIds: []
    };
    list.push(p);
    lifecycleSim.selectedPresetId = id;
    save();
    return p;
  }
  function fmtSecMMSS(sec) {
    const s = Math.max(0, Math.min(LIFECYCLE_SIM_DURATION_SEC, Math.round(Number(sec) || 0)));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  function formatLifecycleEventLabel(param, value, comboKey) {
    const [w, s, slot] = String(comboKey || "100_100_day").split("_");
    const cTag = `[${w}/${s}/${slot === "night" ? "🌙" : "☀️"}]`;
    if (param === "batch") return `${cTag} ${value?.groupLabel || "Gruppo"} (${(value?.changes || []).length} imp.)`;
    if (param === "tempIndicatorSensitivity") return `${cTag} Sens. ${Number(value).toFixed(2).replace(".", ",")}x`;
    if (param === "windPushFanC") return `${cTag} Vento F. -${Number(value).toFixed(1)}°`;
    if (param === "windPushMediumC") return `${cTag} Vento M. -${Number(value).toFixed(1)}°`;
    if (param === "windPushStrongC") return `${cTag} Vento S. -${Number(value).toFixed(1)}°`;
    if (param === "shutterTempPushC") return `${cTag} Sp.Serr ${formatSignedC(value)}`;
    if (param === "windowTempPushC") return `${cTag} Sp.Fin ${formatSignedC(value)}`;
    if (param === "maxDarkHoursBeforeStress") return `🌑 Max Buio ${value}h`;
    if (param === "minLightHoursNeeded") return `☀️ Min Luce ${value}h`;
    if (param === "windowPct") return `🪟 Fin. ${value}%`;
    if (param === "shutterPct") return `🎚️ Serr. ${value}%`;
    if (param === "timeSlot") return value === "night" ? "🌙 Sera" : "☀️ Giorno";
    if (param === "windOverride") return `💨 Vento: ${value === false ? "OFF" : (value || "Auto")}`;
    return `${param}: ${value}`;
  }
  function recordLifecycleAutomationEvent(param, value, forceRecord = false) {
    if (!lifecycleSim.recording && !forceRecord) return;
    let preset = getSelectedLifecyclePreset();
    if (!preset) preset = createNewLifecyclePreset();
    const tSec = Math.max(0, Math.min(LIFECYCLE_SIM_DURATION_SEC, Math.round(lifecycleSim.timeSec)));
    const targetDay = rD2(1 + (tSec / LIFECYCLE_SIM_DURATION_SEC) * 209);
    const meta = getLiveComboMeta();
    const comboKey = meta.comboKey;
    const label = formatLifecycleEventLabel(param, value, comboKey);
    const matchFn = ev => Math.abs(ev.timeSec - tSec) <= 1 && ev.param === param && ev.comboKey === comboKey && (param !== "batch" || ev.value?.groupId === value?.groupId);
    const existing = preset.events.find(matchFn);
    if (existing) {
      existing.value = value;
      existing.label = label;
    } else {
      preset.events.push({
        id: "ev_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
        timeSec: tSec,
        targetDay,
        comboKey,
        param,
        value,
        label
      });
      preset.events.sort((a, b) => a.timeSec - b.timeSec);
    }
    save();
    renderLifecycleSection();
  }
  function applyAutomationEventToState(ev) {
    if (!ev) return;
    const ge = window.GardenEngine;
    if (ev.param === "batch" && Array.isArray(ev.value?.changes)) {
      ev.value.changes.forEach(ch => {
        if (COMBO_SLIDER_KEYS.includes(ch.k)) {
          saveComboSliderValue(ch.comboKey || ev.comboKey || getLiveComboMeta().comboKey, ch.k, ch.v);
        } else if (ch.k === "maxDarkHoursBeforeStress" || ch.k === "minLightHoursNeeded") {
          if (!st.gardenEngineConfig) st.gardenEngineConfig = ge ? ge.cloneConfig() : {};
          st.gardenEngineConfig[ch.k] = Number(ch.v);
          if (gBalSim?.config) gBalSim.config[ch.k] = Number(ch.v);
        }
      });
    } else if (COMBO_SLIDER_KEYS.includes(ev.param)) {
      saveComboSliderValue(ev.comboKey || getLiveComboMeta().comboKey, ev.param, ev.value);
    } else if (ev.param === "maxDarkHoursBeforeStress" || ev.param === "minLightHoursNeeded") {
      if (!st.gardenEngineConfig) st.gardenEngineConfig = ge ? ge.cloneConfig() : {};
      st.gardenEngineConfig[ev.param] = Number(ev.value);
      if (gBalSim?.config) gBalSim.config[ev.param] = Number(ev.value);
    } else if (ev.param === "windowPct" && ge) {
      st.plant.windowLevel = ge.openPctToLevel(Number(ev.value));
      st.plant.windowChangedTs = Date.now();
    } else if (ev.param === "shutterPct" && ge) {
      st.plant.shutterLevel = ge.openPctToLevel(Number(ev.value));
      st.plant.shutterChangedTs = Date.now();
    } else if (ev.param === "timeSlot") {
      setCyclicTimeSlot(ev.value === "night" ? "night" : "day");
    } else if (ev.param === "windOverride") {
      st.sandbox.windOverride = ev.value;
    }
    ensureLivePlantForSandbox();
    st.sandbox.plantHot = false;
    st.sandbox.plantCold = false;
    nudgeTempTowardEquilibrium(0.75);
  }
  function checkRealPlantLifecyclePreset() {
    if (!st.plant?.seedPurchased || !st.activeLifecyclePresetId) return;
    const preset = ensureLifecyclePresets().find(p => p.id === st.activeLifecyclePresetId);
    if (!preset) return;
    if (!Array.isArray(preset.firedEventIds)) preset.firedEventIds = [];
    const curDay = Number(st.plant.cycleDay || 1);
    let firedAny = false;
    preset.events.forEach(ev => {
      if (curDay >= Math.round(ev.targetDay) && !preset.firedEventIds.includes(ev.id)) {
        preset.firedEventIds.push(ev.id);
        applyAutomationEventToState(ev);
        firedAny = true;
        toast(`🤖 Preset "${preset.name}" (Giorno ${curDay}): ${ev.label}`);
      }
    });
    if (firedAny) {
      save();
      updateSandboxReadoutOnly();
      renderLifecycleSection();
      rGarden();
    }
  }

  function stepLifecycleSimulationTick() {
    if (!lifecycleSim.playing) return;
    const prevSec = lifecycleSim.timeSec;
    lifecycleSim.timeSec = Math.min(LIFECYCLE_SIM_DURATION_SEC, prevSec + 1);
    lifecycleSim.previewActive = true;
    const preset = getSelectedLifecyclePreset();
    if (preset && !lifecycleSim.recording) {
      let applied = false;
      preset.events.forEach(ev => {
        if (ev.timeSec > prevSec && ev.timeSec <= lifecycleSim.timeSec) {
          applyAutomationEventToState(ev);
          applied = true;
        }
      });
      if (applied) {
        save();
        updateSandboxReadoutOnly();
      }
    }
    if (lifecycleSim.timeSec >= LIFECYCLE_SIM_DURATION_SEC) {
      lifecycleSim.playing = false;
      if (lifecycleSim.recording) {
        lifecycleSim.recording = false;
        toast("⏹️ Registrazione 10 min completata e salvata!");
      } else {
        toast("🌸 Ciclo di vita 10 min completato (7 Mesi / 210gg)!");
      }
    }
    renderLifecycleSection();
    if (document.getElementById("view-garden")?.classList.contains("active")) rGarden();
  }

  function renderLifecycleSection() {
    const box = document.getElementById("sbLifecycleBox");
    if (!box) return;
    const list = ensureLifecyclePresets();
    const selPreset = getSelectedLifecyclePreset();
    const tSec = Math.round(lifecycleSim.timeSec);
    const simDay = clamp(Math.round(1 + (tSec / LIFECYCLE_SIM_DURATION_SEC) * 209), 1, 210);
    const simMonths = (tSec / LIFECYCLE_SIM_DURATION_SEC) * 7;
    const stgIdx = Math.min(3, Math.floor((simDay - 1) / 53));
    const stgNames = ["🌱 Seme", "🌿 Germoglio", "🪴 Piantina", "🌸 Albero"];
    const pctTrack = clamp((tSec / LIFECYCLE_SIM_DURATION_SEC) * 100, 0, 100);

    setTxt("sbLcStageBadge", `${stgNames[stgIdx]} • G.${simDay}/210`);
    setTxt("sbLcTimeTxt", `${fmtSecMMSS(tSec)} / 10:00`);
    setTxt("sbLcMonthTxt", `${simMonths.toFixed(1).replace(".", ",")} / 7,0 Mesi`);
    const fillEl = document.getElementById("sbLcFill");
    if (fillEl) fillEl.style.width = `${pctTrack.toFixed(2)}%`;

    const playBtn = document.getElementById("btnSbLcPlay");
    if (playBtn) {
      playBtn.classList.toggle("playing", lifecycleSim.playing);
      playBtn.textContent = lifecycleSim.playing ? "⏸️ Pausa" : "▶️ Play (10m)";
    }
    const recBtn = document.getElementById("btnSbLcRec");
    if (recBtn) {
      recBtn.classList.toggle("recording", lifecycleSim.recording);
      recBtn.textContent = lifecycleSim.recording ? "⏹️ Stop REC" : "🔴 REC";
    }

    const dotsBox = document.getElementById("sbLcDotsWrap");
    if (dotsBox) {
      dotsBox.innerHTML = (selPreset?.events || []).map(ev => {
        const left = clamp((ev.timeSec / LIFECYCLE_SIM_DURATION_SEC) * 100, 0, 100);
        return `<span class="sb-lc-dot" style="left:${left.toFixed(1)}%;" title="${fmtSecMMSS(ev.timeSec)} • ${ev.label}"></span>`;
      }).join("");
    }

    const pList = document.getElementById("sbPresetsList");
    if (pList) {
      if (!list.length) {
        pList.innerHTML = `<div class="esub" style="text-align:left;margin:2px 0;">Premi <strong>🔴 REC</strong> o <strong>➕ Nuovo Preset</strong> per registrare modifiche durante i 10 minuti. Ogni preset è indipendente!</div>`;
      } else {
        pList.innerHTML = list.map(pr => {
          const isSel = selPreset && pr.id === selPreset.id;
          const isArmed = st.activeLifecyclePresetId === pr.id;
          const evsHtml = (pr.events || []).length
            ? `<div class="sb-events-log">${pr.events.map(ev => {
                const fired = isArmed && (pr.firedEventIds || []).includes(ev.id);
                const mVal = ((ev.timeSec / LIFECYCLE_SIM_DURATION_SEC) * 7).toFixed(1).replace(".", ",");
                return `<span class="sb-event-chip ${fired ? "fired" : ""}">${fmtSecMMSS(ev.timeSec)} (G.${Math.round(ev.targetDay)} • ${mVal}m): ${ev.label} <button type="button" data-delev="${pr.id}|${ev.id}" style="background:none;border:none;color:#fda4af;font-weight:900;cursor:pointer;padding:0 1px;">✕</button></span>`;
              }).join("")}</div>`
            : `<div style="font-size:.62rem;color:var(--dim);">Nessun evento registrato in questo preset.</div>`;
          return `<div class="sb-preset-card ${isSel ? "active" : ""} ${isArmed ? "live-armed" : ""}" data-selpreset="${pr.id}">
            <div class="sb-preset-top">
              <span>${isSel ? "🎛️" : "📁"} ${pr.name} (${pr.events.length} autom.)</span>
              ${isArmed ? `<span style="color:var(--green);font-size:.61rem;">✅ Attivo su Pianta Reale</span>` : ""}
            </div>
            ${evsHtml}
            <div class="sb-preset-actions">
              <button type="button" data-simpreset="${pr.id}">▶️ Simula</button>
              <button type="button" class="${isArmed ? "on" : ""}" data-armpreset="${pr.id}">${isArmed ? "✅ Disattiva Reale" : "🌱 Applica a Pianta Reale"}</button>
              <button type="button" data-resetfired="${pr.id}" title="Riavvia eventi già scattati">↺</button>
              <button type="button" data-delpreset="${pr.id}" style="color:#fda4af;">🗑️</button>
            </div>
          </div>`;
        }).join("");

        pList.querySelectorAll("[data-selpreset]").forEach(el => {
          el.onclick = e => {
            if (e.target.closest("button")) return;
            lifecycleSim.selectedPresetId = el.dataset.selpreset;
            renderLifecycleSection();
          };
        });
        pList.querySelectorAll("[data-simpreset]").forEach(btn => {
          btn.onclick = () => {
            lifecycleSim.selectedPresetId = btn.dataset.simpreset;
            lifecycleSim.recording = false;
            lifecycleSim.timeSec = 0;
            lifecycleSim.previewActive = true;
            lifecycleSim.playing = true;
            ensureLivePlantForSandbox();
            renderLifecycleSection();
            toast("▶️ Simulazione 10 minuti avviata!");
          };
        });
        pList.querySelectorAll("[data-armpreset]").forEach(btn => {
          btn.onclick = () => {
            const id = btn.dataset.armpreset;
            st.activeLifecyclePresetId = st.activeLifecyclePresetId === id ? null : id;
            if (st.activeLifecyclePresetId) checkRealPlantLifecyclePreset();
            save();
            renderLifecycleSection();
            toast(st.activeLifecyclePresetId ? "🌱 Preset attivato sulla piantina reale!" : "Preset reale disattivato.");
          };
        });
        pList.querySelectorAll("[data-resetfired]").forEach(btn => {
          btn.onclick = () => {
            const pr = list.find(x => x.id === btn.dataset.resetfired);
            if (pr) { pr.firedEventIds = []; save(); renderLifecycleSection(); toast("↺ Automazioni preset pronte!"); }
          };
        });
        pList.querySelectorAll("[data-delpreset]").forEach(btn => {
          btn.onclick = () => {
            const id = btn.dataset.delpreset;
            st.lifecyclePresets = list.filter(x => x.id !== id);
            if (st.activeLifecyclePresetId === id) st.activeLifecyclePresetId = null;
            if (lifecycleSim.selectedPresetId === id) lifecycleSim.selectedPresetId = st.lifecyclePresets[0]?.id || null;
            save();
            renderLifecycleSection();
          };
        });
        pList.querySelectorAll("[data-delev]").forEach(btn => {
          btn.onclick = e => {
            e.stopPropagation();
            const [pid, eid] = btn.dataset.delev.split("|");
            const pr = list.find(x => x.id === pid);
            if (pr) {
              pr.events = pr.events.filter(ev => ev.id !== eid);
              save();
              renderLifecycleSection();
            }
          };
        });
      }
    }
  }

  function ensureSandboxSlidersContainer() {
    let box = document.getElementById("sandboxSlidersBox");
    if (box) return box;
    const sbox = document.querySelector("#view-plan .sbox");
    if (!sbox) return null;
    box = document.createElement("div");
    box.id = "sandboxSlidersBox";
    box.className = "sandbox-sliders-box";
    sbox.appendChild(box);
    return box;
  }

  function formatSignedC(v) {
    const n = Number(v) || 0;
    return `${n > 0 ? "+" : ""}${n.toFixed(1).replace(".", ",")}°C`;
  }

  const SB_SETTINGS_META = [
    { k: "tempIndicatorSensitivity", family: "light", short: "Sens.", min: 0.5, max: 3.5, step: 0.05, isCombo: true },
    { k: "windPushFanC", family: "wind", short: "Fleb.", min: 0, max: 20, step: 0.5, isCombo: true },
    { k: "windPushMediumC", family: "wind", short: "Med.", min: 0, max: 25, step: 0.5, isCombo: true },
    { k: "windPushStrongC", family: "wind", short: "Forte", min: 0, max: 30, step: 0.5, isCombo: true },
    { k: "shutterTempPushC", family: "push", short: "Serr.", min: -15, max: 15, step: 0.5, isCombo: true },
    { k: "windowTempPushC", family: "push", short: "Fin.", min: -15, max: 15, step: 0.5, isCombo: true },
    { k: "maxDarkHoursBeforeStress", family: "light", short: "Buio", min: 2, max: 48, step: 1, isCombo: false },
    { k: "minLightHoursNeeded", family: "light", short: "Luce", min: 1, max: 24, step: 0.5, isCombo: false }
  ];
  const sbGroupDragAnchors = {};
  function getSbSettingValue(k, cfg) {
    const m = SB_SETTINGS_META.find(x => x.k === k);
    if (!m) return 0;
    if (m.isCombo) return Number(cfg?.[k] ?? 0);
    return Number(st.gardenEngineConfig?.[k] ?? cfg?.[k] ?? 0);
  }
  function setSbSettingValue(k, val, comboKey) {
    const m = SB_SETTINGS_META.find(x => x.k === k);
    if (!m) return;
    const ge = window.GardenEngine;
    const rounded = Math.round(Number(val) / m.step) * m.step;
    const clamped = clamp(Number(rounded.toFixed(4)), m.min, m.max);
    if (m.isCombo) {
      saveComboSliderValue(comboKey, k, clamped);
    } else {
      if (!st.gardenEngineConfig) st.gardenEngineConfig = ge ? ge.cloneConfig() : {};
      st.gardenEngineConfig[k] = clamped;
      if (gBalSim?.config) gBalSim.config[k] = clamped;
    }
  }
  function getActiveSbGroups() {
    const checked = Array.isArray(st.sandboxCheckedKeys) ? st.sandboxCheckedKeys : [];
    const groups = [];
    const pushKeys = ["shutterTempPushC", "windowTempPushC"].filter(k => checked.includes(k));
    const windKeys = ["windPushFanC", "windPushMediumC", "windPushStrongC"].filter(k => checked.includes(k));
    const lightKeys = ["tempIndicatorSensitivity", "maxDarkHoursBeforeStress", "minLightHoursNeeded"].filter(k => checked.includes(k));
    const used = new Set();
    if (pushKeys.length >= 2) {
      pushKeys.forEach(k => used.add(k));
      groups.push({ id: "grp_push", title: "🔗 Finestra & Serranda (Δ fisso)", keys: pushKeys, uniformC: true });
    }
    if (windKeys.length >= 2) {
      windKeys.forEach(k => used.add(k));
      groups.push({ id: "grp_wind", title: `💨 Controllo Venti (${windKeys.length} • Δ fisso)`, keys: windKeys, uniformC: true });
    }
    if (lightKeys.length >= 2) {
      lightKeys.forEach(k => used.add(k));
      groups.push({ id: "grp_light", title: `☀️ Luce & Sensibilità (${lightKeys.length})`, keys: lightKeys, uniformC: false });
    }
    const leftover = checked.filter(k => !used.has(k));
    if (leftover.length >= 2 || (leftover.length >= 1 && used.size > 0 && checked.length >= 2 && groups.length === 0)) {
      groups.push({ id: "grp_custom", title: `🧩 Gruppo Spuntato (${checked.length})`, keys: [...checked], uniformC: false });
    } else if (leftover.length >= 1 && groups.length > 0) {
      groups.push({ id: "grp_mixed", title: `🧩 Tutti gli Spuntati (${checked.length})`, keys: [...checked], uniformC: false });
    }
    groups.push({ id: "grp_master", title: "🎛️ Tutte le Impostazioni (Simultaneo)", keys: SB_SETTINGS_META.map(x => x.k), uniformC: false, isMaster: true });
    return groups;
  }
  function renderSandboxAutomationBars() {
    const wrap = document.getElementById("sbAutoBarsWrap");
    if (!wrap) return;
    if (wrap.querySelector("input:active")) return;
    const meta = getLiveComboMeta();
    const cfg = getEffectiveEngineConfig(meta.winPct, meta.shutPct, meta.isNight);
    const groups = getActiveSbGroups();

    wrap.innerHTML = groups.map(grp => {
      const baseVals = {};
      grp.keys.forEach(k => { baseVals[k] = getSbSettingValue(k, cfg); });
      let minV = 0, maxV = 0, stepV = 1;
      if (grp.uniformC) {
        stepV = 0.5;
        minV = Math.max(...grp.keys.map(k => {
          const sm = SB_SETTINGS_META.find(x => x.k === k);
          return Math.ceil(((sm.min - baseVals[k]) / 0.5) - 1e-9) * 0.5;
        }));
        maxV = Math.min(...grp.keys.map(k => {
          const sm = SB_SETTINGS_META.find(x => x.k === k);
          return Math.floor(((sm.max - baseVals[k]) / 0.5) + 1e-9) * 0.5;
        }));
      } else {
        stepV = 1;
        minV = Math.max(...grp.keys.map(k => {
          const sm = SB_SETTINGS_META.find(x => x.k === k);
          return Math.ceil((sm.min - baseVals[k]) / sm.step);
        }));
        maxV = Math.min(...grp.keys.map(k => {
          const sm = SB_SETTINGS_META.find(x => x.k === k);
          return Math.floor((sm.max - baseVals[k]) / sm.step);
        }));
      }
      if (minV > 0) minV = 0;
      if (maxV < 0) maxV = 0;
      const summaryTxt = grp.keys.map(k => {
        const sm = SB_SETTINGS_META.find(x => x.k === k);
        const v = baseVals[k];
        if (k === "tempIndicatorSensitivity") return `${sm.short}: ${v.toFixed(2).replace(".", ",")}x`;
        if (k === "maxDarkHoursBeforeStress" || k === "minLightHoursNeeded") return `${sm.short}: ${v}h`;
        if (k.startsWith("wind")) return `${sm.short}: -${v.toFixed(1).replace(".", ",")}°`;
        return `${sm.short}: ${formatSignedC(v)}`;
      }).join(" • ");

      return `<div class="sb-auto-bar-card ${grp.isMaster ? "master" : ""}" data-grpid="${grp.id}">
        <div class="sb-auto-bar-head">
          <span>${grp.title}</span>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <strong id="sbGrpDelta_${grp.id}">${grp.uniformC ? "0,0°C" : "0 step"}</strong>
            <button type="button" class="sb-auto-pin-btn" data-pingrp="${grp.id}" title="Fissa questo stato al minuto corrente della timeline">📌 Fissa</button>
          </span>
        </div>
        <input type="range" class="sb-range bidir" data-sbagrp="${grp.id}" min="${minV}" max="${maxV}" step="${stepV}" value="0" />
        <div class="sb-auto-bar-sub" id="sbGrpSub_${grp.id}">${summaryTxt}</div>
      </div>`;
    }).join("");

    wrap.querySelectorAll("[data-sbagrp]").forEach(sl => {
      const gid = sl.dataset.sbagrp;
      const grp = groups.find(g => g.id === gid);
      if (!grp) return;
      const initAnchor = () => {
        const curM = getLiveComboMeta();
        const curC = getEffectiveEngineConfig(curM.winPct, curM.shutPct, curM.isNight);
        const snap = {};
        grp.keys.forEach(k => { snap[k] = getSbSettingValue(k, curC); });
        sbGroupDragAnchors[gid] = { comboKey: curM.comboKey, snap };
      };
      sl.onpointerdown = initAnchor;
      sl.oninput = () => {
        if (!sbGroupDragAnchors[gid]) initAnchor();
        const anc = sbGroupDragAnchors[gid];
        const d = Number(sl.value) || 0;
        const lblEl = document.getElementById(`sbGrpDelta_${gid}`);
        if (lblEl) lblEl.textContent = grp.uniformC ? `${d > 0 ? "+" : ""}${d.toFixed(1).replace(".", ",")}°C` : `${d > 0 ? "+" : ""}${d} step`;
        grp.keys.forEach(k => {
          const sm = SB_SETTINGS_META.find(x => x.k === k);
          const nextV = grp.uniformC ? (anc.snap[k] + d) : (anc.snap[k] + d * sm.step);
          setSbSettingValue(k, nextV, anc.comboKey);
        });
        ensureLivePlantForSandbox();
        st.sandbox.plantHot = false; st.sandbox.plantCold = false;
        nudgeTempTowardEquilibrium(0.75);
        save(); updateSandboxReadoutOnly(true); rGarden();
      };
      sl.onchange = () => {
        const curM = getLiveComboMeta();
        const curC = getEffectiveEngineConfig(curM.winPct, curM.shutPct, curM.isNight);
        const changes = grp.keys.map(k => ({ k, v: getSbSettingValue(k, curC), comboKey: curM.comboKey }));
        recordLifecycleAutomationEvent("batch", { groupId: gid, groupLabel: grp.title, changes });
        delete sbGroupDragAnchors[gid];
        renderSandboxAutomationBars();
      };
    });
    wrap.querySelectorAll("[data-pingrp]").forEach(btn => {
      btn.onclick = () => {
        const gid = btn.dataset.pingrp;
        const grp = groups.find(g => g.id === gid);
        if (!grp) return;
        const curM = getLiveComboMeta();
        const curC = getEffectiveEngineConfig(curM.winPct, curM.shutPct, curM.isNight);
        const changes = grp.keys.map(k => ({ k, v: getSbSettingValue(k, curC), comboKey: curM.comboKey }));
        recordLifecycleAutomationEvent("batch", { groupId: gid, groupLabel: grp.title, changes }, true);
        toast(`📌 Fissato "${grp.title}" a ${fmtSecMMSS(lifecycleSim.timeSec)}!`);
      };
    });
  }

  function updateSandboxReadoutOnly(skipAutoBarsRebuild = false) {
    const ge = window.GardenEngine;
    if (!ge) return;
    const meta = getLiveComboMeta();
    const cfg = getEffectiveEngineConfig(meta.winPct, meta.shutPct, meta.isNight);
    const hasCustomCombo = Boolean(st.sandboxComboProfiles?.[meta.comboKey]);
    const preview = previewCentralGardenMetrics();
    const curT = Number(st.plant.internalTempC ?? 20);
    const eqT = preview ? Number(preview.metrics.tempEq) : curT;
    const wOv = st.sandbox.windOverride;
    const wTxt = wOv === false ? "OFF" : (wOv === "fan" ? "Flebile" : (wOv === "medium" ? "Medio" : (wOv === "strong" ? "Forte" : (preview?.metrics?.windTier || "Auto"))));
    const statusTxt = preview ? preview.status.label : "🌿 Stabile";
    const faceEmoji = preview?.stressFace?.emoji || "😊";
    const darkH = Number(st.plant.darkHours || 0);
    const maxDarkH = Number(cfg.maxDarkHoursBeforeStress ?? 16.0);
    const minLightH = Number(cfg.minLightHoursNeeded ?? 4.0);

    setHtml("sbLiveReadout", `<span>${faceEmoji} ${statusTxt} • <strong>${curT.toFixed(1).replace(".", ",")}°C</strong> → Eq: <strong>${eqT.toFixed(1).replace(".", ",")}°C</strong> • 🌑 ${darkH.toFixed(1)}h/${maxDarkH}h</span><span>🪟 ${meta.winPct}% • 🎚️ ${meta.shutPct}% • ${meta.isNight ? "🌙 Sera" : "☀️ Giorno"} • 💨 ${wTxt}</span>`);

    const badge = document.getElementById("sbComboBadge");
    if (badge) {
      badge.className = "sb-combo-badge" + (hasCustomCombo ? " saved" : "");
      badge.textContent = `${meta.winPct}/${meta.shutPct}/${meta.isNight ? "Sera" : "Giorno"} • ${hasCustomCombo ? "Salvata ✓" : "Predefinita"}`;
    }

    setTxt("sbLblSens", `${Number(cfg.tempIndicatorSensitivity ?? 1.65).toFixed(2).replace(".", ",")}x`);
    setTxt("sbLblWindFan", `-${Number(cfg.windPushFanC ?? 3.5).toFixed(1).replace(".", ",")}°C`);
    setTxt("sbLblWindMed", `-${Number(cfg.windPushMediumC ?? 7.0).toFixed(1).replace(".", ",")}°C`);
    setTxt("sbLblWindStrong", `-${Number(cfg.windPushStrongC ?? 12.0).toFixed(1).replace(".", ",")}°C`);
    setTxt("sbLblShutPush", formatSignedC(cfg.shutterTempPushC ?? 0));
    setTxt("sbLblWinPush", formatSignedC(cfg.windowTempPushC ?? 0));
    setTxt("sbLblMaxDark", `${maxDarkH}h`);
    setTxt("sbLblMinLight", `${minLightH}h`);

    const box = document.getElementById("sandboxSlidersBox");
    if (box) {
      box.querySelectorAll("[data-sbwin]").forEach(b => b.classList.toggle("active", Number(b.dataset.sbwin) === meta.winPct));
      box.querySelectorAll("[data-sbshut]").forEach(b => b.classList.toggle("active", Number(b.dataset.sbshut) === meta.shutPct));
      document.getElementById("btnSbDay")?.classList.toggle("active-day", !meta.isNight);
      document.getElementById("btnSbNight")?.classList.toggle("active-night", meta.isNight);
      const nwBoostOn = Boolean(cfg.nightWindBoostEnabled);
      const wSunDampOn = Boolean(cfg.windDampensSunEnabled);
      const nwBtn = document.getElementById("btnSbNightWindBoost");
      if (nwBtn) {
        nwBtn.classList.toggle("active", nwBoostOn);
        nwBtn.textContent = `🌙 Vento Notturno Extra: ${nwBoostOn ? "ON" : "OFF"}`;
      }
      const wsBtn = document.getElementById("btnSbWindDampenSun");
      if (wsBtn) {
        wsBtn.classList.toggle("active", wSunDampOn);
        wsBtn.textContent = `⛅ Vento Smorza Sole: ${wSunDampOn ? "ON" : "OFF"}`;
      }
      setTxt("sbLblThunderDay", `${Number(cfg.thunderPushDayC ?? -3.0).toFixed(1).replace(".", ",")}°C`);
      setTxt("sbLblThunderNight", `${Number(cfg.thunderPushNightC ?? -4.0).toFixed(1).replace(".", ",")}°C`);
      setTxt("sbLblSnowDay", `${Number(cfg.snowPushDayC ?? -5.75).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblSnowNight", `${Number(cfg.snowPushNightC ?? -6.75).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblSnowfallDay", `${Number(cfg.snowfallPushDayC ?? -8.25).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblSnowfallNight", `${Number(cfg.snowfallPushNightC ?? -9.25).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblBoostFan", `-${Number(cfg.fanCoolingC ?? 3.25).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblBoostDewShade", `-${Number(cfg.dewShadeCoolingC ?? 2.0).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblBoostDewSun", `+${Number(cfg.dewLensHeatingC ?? 2.25).toFixed(2).replace(".", ",")}°C`);
      setTxt("sbLblBoostFreq", `${Math.round(Number(cfg.freqStabilizeRate ?? 0.40) * 100)}%`);
      setTxt("sbLblBoostGramo", `+${Math.round(Number(cfg.gramoYieldBonus ?? 0.15) * 100)}%`);
      setTxt("sbLblBoostIntWater", `+${Number(cfg.integratoriWaterPerHour ?? 0.9).toFixed(1).replace(".", ",")}%/h`);
      setTxt("sbLblBoostIntFert", `-${Math.round(Number(cfg.integratoriFertReduction ?? 0.55) * 100)}%`);
      box.querySelectorAll("[data-sbcfg]").forEach(inp => {
        if (document.activeElement !== inp) inp.value = cfg[inp.dataset.sbcfg];
      });
      box.querySelectorAll("[data-sblightcfg]").forEach(inp => {
        if (document.activeElement !== inp) inp.value = st.gardenEngineConfig?.[inp.dataset.sblightcfg] ?? cfg[inp.dataset.sblightcfg];
      });
      const checked = Array.isArray(st.sandboxCheckedKeys) ? st.sandboxCheckedKeys : [];
      box.querySelectorAll("[data-sbchk]").forEach(chk => {
        chk.checked = checked.includes(chk.dataset.sbchk);
      });
    }
    if (!skipAutoBarsRebuild) renderSandboxAutomationBars();
    renderLifecycleSection();
  }

  function renderSandboxSliders() {
    const box = ensureSandboxSlidersContainer(), ge = window.GardenEngine;
    if (!box || !ge) return;
    const meta = getLiveComboMeta();
    const cfg = getEffectiveEngineConfig(meta.winPct, meta.shutPct, meta.isNight);

    if (!box.dataset.built) {
      box.dataset.built = "1";
      const pctBtns = kind => [0, 25, 50, 75, 100].map(v => `<button type="button" class="gsim-step-btn" data-sb${kind}="${v}">${v}%</button>`).join("");
      box.innerHTML = `
        <div class="sb-live-readout" id="sbLiveReadout">Caricamento...</div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><span>🎛️ Combinazione Indipendente</span><span class="sb-combo-badge" id="sbComboBadge">100/100/Giorno</span></div>
          <div class="sb-slider-head" style="margin-top:2px;"><span>🪟 Finestra</span><strong>% apertura</strong></div>
          <div class="gsim-step-pills">${pctBtns("win")}</div>
          <div class="sb-slider-head" style="margin-top:4px;"><span>🎚️ Serranda</span><strong>% apertura</strong></div>
          <div class="gsim-step-pills">${pctBtns("shut")}</div>
          <div class="sb-slider-head" style="margin-top:4px;"><span>🌓 Fascia Oraria</span><strong>Giorno / Sera</strong></div>
          <div class="sb-daynight-row">
            <button type="button" class="sb-dn-btn" id="btnSbDay">☀️ Giorno</button>
            <button type="button" class="sb-dn-btn" id="btnSbNight">🌙 Sera</button>
          </div>
        </div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="tempIndicatorSensitivity" /><span>🌡️ Sensibilità Indicatore Barra Sole</span></label><strong id="sbLblSens">1,65x</strong></div>
          <input type="range" class="sb-range" data-sbcfg="tempIndicatorSensitivity" min="0.5" max="3.5" step="0.05" value="${cfg.tempIndicatorSensitivity ?? 1.65}" />
        </div>

        <div class="sb-wind-grid">
          <div class="sb-pos-box">
            <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="windPushFanC" /><span>🌀 Spinta Vento Flebile (giù °C)</span></label><strong id="sbLblWindFan">-3,5°C</strong></div>
            <input type="range" class="sb-range" data-sbcfg="windPushFanC" min="0" max="20" step="0.5" value="${cfg.windPushFanC ?? 3.5}" />
          </div>
          <div class="sb-pos-box">
            <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="windPushMediumC" /><span>🍃 Spinta Vento Medio (giù °C)</span></label><strong id="sbLblWindMed">-7,0°C</strong></div>
            <input type="range" class="sb-range" data-sbcfg="windPushMediumC" min="0" max="25" step="0.5" value="${cfg.windPushMediumC ?? 7.0}" />
          </div>
          <div class="sb-pos-box">
            <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="windPushStrongC" /><span>🌪️ Spinta Vento Forte (giù °C)</span></label><strong id="sbLblWindStrong">-12,0°C</strong></div>
            <input type="range" class="sb-range" data-sbcfg="windPushStrongC" min="0" max="30" step="0.5" value="${cfg.windPushStrongC ?? 12.0}" />
          </div>
        </div>

        <div class="fgrid" style="gap:6px;">
          <button type="button" class="mbtn2" id="btnSbNightWindBoost">🌙 Vento Notturno Extra: OFF</button>
          <button type="button" class="mbtn2" id="btnSbWindDampenSun">⛅ Vento Smorza Sole: OFF</button>
        </div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><span>⛈️🏔️❄️ Impatto Meteo (Tuoni / Neve / Nevicata)</span></div>
          <div class="sb-slider-head"><span style="font-size:.68rem;">⛈️ Tuoni Giorno</span><strong id="sbLblThunderDay">-3,0°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="thunderPushDayC" min="-8" max="0" step="0.25" value="${cfg.thunderPushDayC ?? -3.0}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">⛈️ Tuoni Sera</span><strong id="sbLblThunderNight">-4,0°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="thunderPushNightC" min="-10" max="0" step="0.25" value="${cfg.thunderPushNightC ?? -4.0}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">🏔️ Neve Giorno</span><strong id="sbLblSnowDay">-5,75°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="snowPushDayC" min="-12" max="0" step="0.25" value="${cfg.snowPushDayC ?? -5.75}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">🏔️ Neve Sera</span><strong id="sbLblSnowNight">-6,75°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="snowPushNightC" min="-14" max="0" step="0.25" value="${cfg.snowPushNightC ?? -6.75}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">❄️ Nevicata Giorno</span><strong id="sbLblSnowfallDay">-8,25°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="snowfallPushDayC" min="-15" max="0" step="0.25" value="${cfg.snowfallPushDayC ?? -8.25}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">❄️ Nevicata Sera</span><strong id="sbLblSnowfallNight">-9,25°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="snowfallPushNightC" min="-16" max="0" step="0.25" value="${cfg.snowfallPushNightC ?? -9.25}" />
        </div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><span>🧪 Taratura Boost (Default Bilanciati)</span></div>
          <div class="sb-slider-head"><span style="font-size:.68rem;">🌀 Ventilatore (giù °C)</span><strong id="sbLblBoostFan">-3,25°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="fanCoolingC" min="0.5" max="10" step="0.25" value="${cfg.fanCoolingC ?? 3.25}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">💦 Rugiada Ombra/Sera (giù °C)</span><strong id="sbLblBoostDewShade">-2,00°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="dewShadeCoolingC" min="0.5" max="6" step="0.25" value="${cfg.dewShadeCoolingC ?? 2.0}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">☀️ Rugiada Sole Diretto (su °C)</span><strong id="sbLblBoostDewSun">+2,25°C</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="dewLensHeatingC" min="0.5" max="6" step="0.25" value="${cfg.dewLensHeatingC ?? 2.25}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">📻 Frequenze (Stabilizz. → 20°C)</span><strong id="sbLblBoostFreq">40%</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="freqStabilizeRate" min="0.1" max="0.8" step="0.05" value="${cfg.freqStabilizeRate ?? 0.40}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">📻 Grammofono (Bonus Resa Z̸)</span><strong id="sbLblBoostGramo">+15%</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="gramoYieldBonus" min="0.05" max="0.35" step="0.05" value="${cfg.gramoYieldBonus ?? 0.15}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">💊 Integratori (+Acqua/h)</span><strong id="sbLblBoostIntWater">+0,9%/h</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="integratoriWaterPerHour" min="0.2" max="2.5" step="0.1" value="${cfg.integratoriWaterPerHour ?? 0.9}" />
          <div class="sb-slider-head"><span style="font-size:.68rem;">💊 Integratori (−Concime)</span><strong id="sbLblBoostIntFert">-55%</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="integratoriFertReduction" min="0.1" max="0.9" step="0.05" value="${cfg.integratoriFertReduction ?? 0.55}" />
        </div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="shutterTempPushC" /><span>🎚️ Spinta Serranda su Temp. (− giù / + su)</span></label><strong id="sbLblShutPush">0,0°C</strong></div>
          <input type="range" class="sb-range bidir" data-sbcfg="shutterTempPushC" min="-15" max="15" step="0.5" value="${cfg.shutterTempPushC ?? 0}" />
        </div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="windowTempPushC" /><span>🪟 Spinta Finestra su Temp. (− giù / + su)</span></label><strong id="sbLblWinPush">0,0°C</strong></div>
          <input type="range" class="sb-range bidir" data-sbcfg="windowTempPushC" min="-15" max="15" step="0.5" value="${cfg.windowTempPushC ?? 0}" />
        </div>

        <div class="sb-pos-box">
          <div class="sb-slider-head"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="maxDarkHoursBeforeStress" /><span>🌑 Ore di buio prima di stare male</span></label><strong id="sbLblMaxDark">16h</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="maxDarkHoursBeforeStress" min="2" max="48" step="1" value="${cfg.maxDarkHoursBeforeStress ?? 16}" />
          <div class="sb-slider-head" style="margin-top:4px;"><label class="sb-chk-lbl"><input type="checkbox" class="sb-group-chk" data-sbchk="minLightHoursNeeded" /><span>☀️ Ore di luce per riprendersi</span></label><strong id="sbLblMinLight">4h</strong></div>
          <input type="range" class="sb-range" data-sblightcfg="minLightHoursNeeded" min="1" max="24" step="0.5" value="${cfg.minLightHoursNeeded ?? 4}" />
        </div>

        <div class="fgrid">
          <button type="button" class="mbtn2 active" id="btnSbApplyEq">⚡ Applica Equilibrio Ora</button>
          <button type="button" class="mbtn2" id="btnSbResetPush">↩️ Reset Combinazione</button>
        </div>

        <div class="sb-lifecycle-box" id="sbLifecycleBox">
          <div class="sb-lc-head">
            <span>⏱️ Ciclo di Vita 10 min (7 Mesi) &amp; REC</span>
            <span id="sbLcStageBadge">🌱 Seme • G.1/210</span>
          </div>
          <div class="sb-auto-bars-wrap" id="sbAutoBarsWrap"></div>
          <div class="sb-lc-meta">
            <span id="sbLcTimeTxt">00:00 / 10:00</span>
            <span id="sbLcMonthTxt">0,0 / 7,0 Mesi</span>
          </div>
          <div class="sb-lc-track" id="sbLcTrack" title="Tocca per spostarti lungo i 10 minuti">
            <div class="sb-lc-fill" id="sbLcFill"></div>
            <div id="sbLcDotsWrap"></div>
          </div>
          <div class="sb-lc-controls">
            <button type="button" class="sb-btn-play" id="btnSbLcPlay">▶️ Play (10m)</button>
            <button type="button" class="sb-btn-rec" id="btnSbLcRec">🔴 REC</button>
            <button type="button" class="mbtn2" id="btnSbLcReset" style="padding:7px 9px;" title="Torna a 00:00 / Pianta Reale">↺</button>
          </div>
          <div class="fgrid" style="gap:6px;">
            <button type="button" class="mbtn2 active" id="btnSbNewPreset" style="padding:6px;font-size:.69rem;">➕ Nuovo Preset (Indip.)</button>
            <button type="button" class="mbtn2" id="btnSbScrubMid" style="padding:6px;font-size:.69rem;">⏩ Salta a 05:00 (3,5 Mesi)</button>
          </div>
          <div class="sb-presets-list" id="sbPresetsList"></div>
        </div>`;

      box.querySelectorAll("[data-sbchk]").forEach(chk => {
        chk.onchange = () => {
          if (!Array.isArray(st.sandboxCheckedKeys)) st.sandboxCheckedKeys = [];
          const k = chk.dataset.sbchk;
          if (chk.checked) {
            if (!st.sandboxCheckedKeys.includes(k)) st.sandboxCheckedKeys.push(k);
          } else {
            st.sandboxCheckedKeys = st.sandboxCheckedKeys.filter(x => x !== k);
          }
          save();
          renderSandboxAutomationBars();
        };
      });

      box.querySelectorAll("[data-sbwin]").forEach(btn => {
        btn.onclick = () => {
          const pct = Number(btn.dataset.sbwin);
          ensureLivePlantForSandbox();
          st.sandbox.plantHot = false; st.sandbox.plantCold = false;
          st.plant.windowLevel = ge.openPctToLevel(pct);
          st.plant.windowChangedTs = Date.now();
          recordLifecycleAutomationEvent("windowPct", pct);
          nudgeTempTowardEquilibrium(0.75);
          save(); updateSandboxReadoutOnly(); rGarden(); updateGardenWindAndStorm();
        };
      });
      box.querySelectorAll("[data-sbshut]").forEach(btn => {
        btn.onclick = () => {
          const pct = Number(btn.dataset.sbshut);
          ensureLivePlantForSandbox();
          st.sandbox.plantHot = false; st.sandbox.plantCold = false;
          st.plant.shutterLevel = ge.openPctToLevel(pct);
          st.plant.shutterChangedTs = Date.now();
          recordLifecycleAutomationEvent("shutterPct", pct);
          nudgeTempTowardEquilibrium(0.75);
          save(); updateSandboxReadoutOnly(); rGarden();
        };
      });
      onClick("btnSbDay", () => {
        ensureLivePlantForSandbox();
        st.sandbox.plantHot = false; st.sandbox.plantCold = false;
        setCyclicTimeSlot("day");
        recordLifecycleAutomationEvent("timeSlot", "day");
        nudgeTempTowardEquilibrium(0.75);
        save(); updateSandboxReadoutOnly(); rGarden();
      });
      onClick("btnSbNight", () => {
        ensureLivePlantForSandbox();
        st.sandbox.plantHot = false; st.sandbox.plantCold = false;
        setCyclicTimeSlot("night");
        recordLifecycleAutomationEvent("timeSlot", "night");
        nudgeTempTowardEquilibrium(0.75);
        save(); updateSandboxReadoutOnly(); rGarden();
      });

      box.querySelectorAll("[data-sbcfg]").forEach(inp => {
        inp.oninput = () => {
          const k = inp.dataset.sbcfg, val = Number(inp.value);
          const curMeta = getLiveComboMeta();
          saveComboSliderValue(curMeta.comboKey, k, val);
          if (k !== "tempIndicatorSensitivity") {
            ensureLivePlantForSandbox();
            st.sandbox.plantHot = false; st.sandbox.plantCold = false;
            nudgeTempTowardEquilibrium(0.75);
          }
          save(); updateSandboxReadoutOnly(); rGarden();
        };
        inp.onchange = () => {
          const k = inp.dataset.sbcfg, val = Number(inp.value);
          recordLifecycleAutomationEvent(k, val);
        };
      });
      box.querySelectorAll("[data-sblightcfg]").forEach(inp => {
        inp.oninput = () => {
          const k = inp.dataset.sblightcfg, val = Number(inp.value);
          if (!st.gardenEngineConfig) st.gardenEngineConfig = ge.cloneConfig();
          st.gardenEngineConfig[k] = val;
          if (gBalSim?.config) gBalSim.config[k] = val;
          save(); updateSandboxReadoutOnly(); rGarden();
        };
        inp.onchange = () => {
          const k = inp.dataset.sblightcfg, val = Number(inp.value);
          recordLifecycleAutomationEvent(k, val);
        };
      });
      onClick("btnSbNightWindBoost", () => {
        if (!st.gardenEngineConfig) st.gardenEngineConfig = ge.cloneConfig();
        st.gardenEngineConfig.nightWindBoostEnabled = !st.gardenEngineConfig.nightWindBoostEnabled;
        if (gBalSim?.config) gBalSim.config.nightWindBoostEnabled = st.gardenEngineConfig.nightWindBoostEnabled;
        nudgeTempTowardEquilibrium(0.75);
        save(); updateSandboxReadoutOnly(); rGarden();
      });
      onClick("btnSbWindDampenSun", () => {
        if (!st.gardenEngineConfig) st.gardenEngineConfig = ge.cloneConfig();
        st.gardenEngineConfig.windDampensSunEnabled = !st.gardenEngineConfig.windDampensSunEnabled;
        if (gBalSim?.config) gBalSim.config.windDampensSunEnabled = st.gardenEngineConfig.windDampensSunEnabled;
        nudgeTempTowardEquilibrium(0.75);
        save(); updateSandboxReadoutOnly(); rGarden();
      });
      onClick("btnSbApplyEq", () => {
        ensureLivePlantForSandbox();
        st.sandbox.plantHot = false; st.sandbox.plantCold = false;
        nudgeTempTowardEquilibrium(1.0);
        save(); updateSandboxReadoutOnly(); rGarden();
        toast(`🌡️ Temperatura portata a ${Number(st.plant.internalTempC).toFixed(1).replace(".", ",")}°C!`);
      });
      onClick("btnSbResetPush", () => {
        const curMeta = getLiveComboMeta();
        if (st.sandboxComboProfiles?.[curMeta.comboKey]) {
          delete st.sandboxComboProfiles[curMeta.comboKey];
        }
        nudgeTempTowardEquilibrium(0.75);
        save(); updateSandboxReadoutOnly(); rGarden();
        toast(`↩️ Combinazione ${curMeta.winPct}/${curMeta.shutPct}/${curMeta.isNight ? "Sera" : "Giorno"} ripristinata!`);
      });

      onClick("btnSbLcPlay", () => {
        ensureLivePlantForSandbox();
        lifecycleSim.previewActive = true;
        if (!lifecycleSim.playing && lifecycleSim.timeSec >= LIFECYCLE_SIM_DURATION_SEC) lifecycleSim.timeSec = 0;
        lifecycleSim.playing = !lifecycleSim.playing;
        renderLifecycleSection();
        if (document.getElementById("view-garden")?.classList.contains("active")) rGarden();
      });
      onClick("btnSbLcRec", () => {
        ensureLivePlantForSandbox();
        if (!lifecycleSim.recording) {
          if (!getSelectedLifecyclePreset()) createNewLifecyclePreset();
          lifecycleSim.previewActive = true;
          if (lifecycleSim.timeSec >= LIFECYCLE_SIM_DURATION_SEC) lifecycleSim.timeSec = 0;
          lifecycleSim.recording = true;
          lifecycleSim.playing = true;
          toast("🔴 REC attivo! Ogni modifica viene registrata su questo preset.");
        } else {
          lifecycleSim.recording = false;
          toast("⏹️ Registrazione fermata e salvata!");
        }
        renderLifecycleSection();
      });
      onClick("btnSbLcReset", () => {
        lifecycleSim.playing = false;
        lifecycleSim.recording = false;
        lifecycleSim.previewActive = false;
        lifecycleSim.timeSec = 0;
        renderLifecycleSection();
        rGarden();
        toast("↺ Simulazione ciclo chiusa (ripristinata piantina reale)");
      });
      onClick("btnSbNewPreset", () => {
        lifecycleSim.recording = false;
        const p = createNewLifecyclePreset();
        lifecycleSim.timeSec = 0;
        lifecycleSim.previewActive = true;
        renderLifecycleSection();
        toast(`➕ Creato "${p.name}" indipendente!`);
      });
      onClick("btnSbScrubMid", () => {
        ensureLivePlantForSandbox();
        lifecycleSim.previewActive = true;
        lifecycleSim.timeSec = 300;
        renderLifecycleSection();
        if (document.getElementById("view-garden")?.classList.contains("active")) rGarden();
        toast("⏩ Posizionato a 05:00 (Giorno 106 • 3,5 Mesi)!");
      });
      onClick("sbLcTrack", e => {
        const track = document.getElementById("sbLcTrack");
        if (!track) return;
        const r = track.getBoundingClientRect();
        if (r.width <= 0) return;
        ensureLivePlantForSandbox();
        const frac = clamp((e.clientX - r.left) / r.width, 0, 1);
        lifecycleSim.previewActive = true;
        lifecycleSim.timeSec = Math.round(frac * LIFECYCLE_SIM_DURATION_SEC);
        renderLifecycleSection();
        if (document.getElementById("view-garden")?.classList.contains("active")) rGarden();
      });
    }
    updateSandboxReadoutOnly();
  }

  function syncSandboxBtns() {
    syncGainTimeSandbox();
    const wOv = st.sandbox.windOverride;
    const isHot = Boolean(st.sandbox.plantHot), isCold = Boolean(st.sandbox.plantCold);
    setTxt("testPlantHot", isHot ? "🥵 Pianta Calda: ON" : "🥵 Pianta Calda: OFF");
    setTxt("testPlantCold", isCold ? "🥶 Pianta Fredda: ON" : "🥶 Pianta Fredda: OFF");
    document.getElementById("testPlantHot")?.classList.toggle("active", isHot);
    document.getElementById("testPlantCold")?.classList.toggle("active", isCold);
    document.getElementById("testWindFan")?.classList.toggle("active", wOv === "fan");
    document.getElementById("testWindMedium")?.classList.toggle("active", wOv === "medium");
    document.getElementById("testWindStrong")?.classList.toggle("active", wOv === "strong");
    document.getElementById("testWindToggle")?.classList.toggle("active", wOv === false);
    setTxt("testWindToggle", wOv === false ? "💨 Vento: OFF" : "💨 Vento: AUTO");
    renderSandboxSliders();
  }
  function ensureLivePlantForSandbox() {
    st.plant.seedPurchased = true;
    if ((Number(st.plant.waterLevel) || 0) <= 0) st.plant.waterLevel = 60;
    if ((Number(st.plant.energyLevel) || 0) <= 0) {
      st.plant.energyLevel = 120;
      st.balances.fitness = Math.max(120, Number(st.balances.fitness) || 0);
    }
    st.sandbox.plantSad = false;
  }

  onClick("testAddFunds", () => { st.vaultEarningsTotal = rD2(st.vaultEarningsTotal + 2500); save(); renderAll(); });
  onClick("btnTestUnlockGadgets", () => { st.gadgetsUnlocked = !st.gadgetsUnlocked; save(); renderAll(); });
  onClick("testPlantHot", () => {
    st.sandbox.plantHot = !st.sandbox.plantHot;
    if (st.sandbox.plantHot) { st.sandbox.plantCold = false; ensureLivePlantForSandbox(); st.plant.internalTempC = 34.0; }
    else st.plant.internalTempC = 22.0;
    save(); renderAll();
    toast(st.sandbox.plantHot ? "🥵 Pianta Accaldata: ON" : "🥵 Pianta Accaldata: OFF");
  });
  onClick("testPlantCold", () => {
    st.sandbox.plantCold = !st.sandbox.plantCold;
    if (st.sandbox.plantCold) { st.sandbox.plantHot = false; ensureLivePlantForSandbox(); st.plant.internalTempC = -4.5; }
    else st.plant.internalTempC = 20.0;
    save(); renderAll();
    toast(st.sandbox.plantCold ? "🥶 Pianta Infreddolita (-4,5°C): ON" : "🥶 Pianta Infreddolita: OFF");
  });
  onClick("testWindFan", () => {
    st.sandbox.windOverride = st.sandbox.windOverride === "fan" ? null : "fan";
    if (st.sandbox.windOverride === "fan") ensureLivePlantForSandbox();
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("windOverride", st.sandbox.windOverride);
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll(); updateGardenWindAndStorm();
    toast(st.sandbox.windOverride === "fan" ? "🌀 Vento Flebile (Fan) ON" : "💨 Vento: AUTO");
  });
  onClick("testWindMedium", () => {
    st.sandbox.windOverride = st.sandbox.windOverride === "medium" ? null : "medium";
    if (st.sandbox.windOverride === "medium") {
      ensureLivePlantForSandbox();
      if ((Number(st.plant.windowLevel) || 0) >= 0.90) st.plant.windowLevel = 0;
    }
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("windOverride", st.sandbox.windOverride);
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll(); updateGardenWindAndStorm();
    toast(st.sandbox.windOverride === "medium" ? "🍃 Vento Medio ON" : "💨 Vento: AUTO");
  });
  onClick("testWindStrong", () => {
    st.sandbox.windOverride = st.sandbox.windOverride === "strong" ? null : "strong";
    if (st.sandbox.windOverride === "strong") {
      ensureLivePlantForSandbox();
      if ((Number(st.plant.windowLevel) || 0) >= 0.90) st.plant.windowLevel = 0;
    }
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("windOverride", st.sandbox.windOverride);
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll(); updateGardenWindAndStorm();
    toast(st.sandbox.windOverride === "strong" ? "🌪️ Vento Forte ON" : "💨 Vento: AUTO");
  });
  onClick("testWindToggle", () => {
    st.sandbox.windOverride = st.sandbox.windOverride === false ? null : false;
    recordLifecycleAutomationEvent("windOverride", st.sandbox.windOverride);
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll(); updateGardenWindAndStorm();
    toast(st.sandbox.windOverride === false ? "💨 Vento: OFF" : "💨 Vento: AUTO");
  });
  onClick("testSkyPlus3h", () => {
    if (st.sandbox) st.sandbox.piggyTime = null;
    st.sandbox.skyHourOffset = ((Number(st.sandbox.skyHourOffset) || 0) + 3) % 24;
    if (["morning", "night", "clear-day", "clear-night"].includes(st.sandbox.timeMode)) st.sandbox.timeMode = "auto";
    advanceGardenClocksByHours(3);
    save(); renderAll();
  });
  onClick("testTimeMorning", () => {
    setCyclicTimeSlot("day", "clear-day");
    if (st.simWeather) st.simWeather.todaySnowMode = null;
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "day");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testTimeNight", () => {
    setCyclicTimeSlot("night", "clear-night");
    if (st.simWeather) st.simWeather.todaySnowMode = null;
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "night");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testRainDay", () => {
    setCyclicTimeSlot("day", "rain");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "day");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testRainNight", () => {
    setCyclicTimeSlot("night", "rain");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "night");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testThunderDay", () => {
    setCyclicTimeSlot("day", "thunder");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "day");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll(); triggerThunderStrike();
  });
  onClick("testThunderNight", () => {
    setCyclicTimeSlot("night", "thunder");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "night");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll(); triggerThunderStrike();
  });
  onClick("testSnowDay", () => {
    setCyclicTimeSlot("day", "snow");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "day");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testSnowNight", () => {
    setCyclicTimeSlot("night", "snow");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "night");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testSnowfallDay", () => {
    setCyclicTimeSlot("day", "snowfall");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "day");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testSnowfallNight", () => {
    setCyclicTimeSlot("night", "snowfall");
    st.sandbox.plantHot = false; st.sandbox.plantCold = false;
    recordLifecycleAutomationEvent("timeSlot", "night");
    nudgeTempTowardEquilibrium(0.75);
    save(); renderAll();
  });
  onClick("testTimeAuto", () => { st.sandbox.timeMode = "auto"; st.sandbox.skyHourOffset = 0; st.sandbox.piggyTime = null; st.sandbox.jarTime = null; st.sandbox.windOverride = null; st.sandbox.plantHot = false; st.sandbox.plantCold = false; if (!st.simWeather) st.simWeather = {}; st.simWeather.todaySnowMode = rollSeasonalSnowWeather(st.currentDayKey); fetchWeather(); nudgeTempTowardEquilibrium(0.75); save(); renderAll(); });
  onClick("testEnergyZero", () => { st.plant.seedPurchased = true; st.plant.energyLevel = 0; save(); renderAll(); });
  onClick("sbApplRadio", () => { toggleAppliance("radio"); });
  onClick("sbApplGramo", () => { toggleAppliance("gramo"); });
  onClick("sbApplNeon", () => { toggleAppliance("neon"); });
  onClick("sbApplFan", () => { toggleAppliance("fan"); });
  onClick("sbApplUv", () => { toggleAppliance("uv"); });
  onClick("sbApplLamp", () => { toggleAppliance("lampadario"); });
  onClick("testEnergyFull", () => { st.plant.energyLevel = 300; st.balances.fitness = Math.max(300, Number(st.balances.fitness) || 0); save(); renderAll(); });
  onClick("testPiggyDay", () => { st.sandbox.piggyTime = "morning"; save(); renderAll(); });
  onClick("testPiggyNight", () => { st.sandbox.piggyTime = "evening"; save(); renderAll(); });
  onClick("testBalanceDay", () => { st.sandbox.piggyTime = "morning"; save(); renderAll(); });
  onClick("testBalanceNight", () => { st.sandbox.piggyTime = "evening"; save(); renderAll(); });
  onClick("testJarDay", () => { st.sandbox.jarTime = "morning"; save(); renderAll(); });
  onClick("testJarNight", () => { st.sandbox.jarTime = "evening"; save(); renderAll(); });
  [1, 2, 3, 4, 5].forEach(lvl => {
    onClick("testPiggyLvl" + lvl, () => { st.sandbox.piggyLvls[st.activeMode] = lvl; save(); renderAll(); });
    onClick("testHgLvl" + lvl, () => { st.sandbox.piggyLvls[st.activeMode] = lvl; save(); renderAll(); });
  });
  onClick("testFlipHourglass", () => flipHourglassLv5(st.activeMode));
  onClick("testSmashPiggy", () => smashPiggy(st.activeMode));
  onClick("testJarCycle", () => { st.sandbox.jarCap = ((st.sandbox.jarCap ?? 0) + 1) % 8; save(); renderAll(); });
  [-1, 0, 1, 2, 3].forEach((stg, idx) => onClick("testStage" + idx, () => { st.plant.customStage = stg; save(); renderAll(); }));
  onClick("testPlantSad", () => { st.sandbox.plantSad = !st.sandbox.plantSad; save(); renderAll(); });
  onClick("testAddChalDay", () => { const m = st.activeMode || "smoke"; if (getChalStart(m) <= 0) setChalStart(m, Date.now()); setChalStart(m, getChalStart(m) - 86400000 * 30); save(); renderAll(); toast("⏱️ +30g Sfida!"); });
  onClick("testAddChalSessions", () => { const m = MODE_META[st.activeMode]?.isTime ? st.activeMode : "fitness"; st.challengeSessions[m] = (st.challengeSessions[m] || 0) + 10; save(); renderAll(); });
  onClick("testGarageBoost", () => { if (st.garage.bike.owned) st.garage.bike.progress += 7; save(); renderAll(); });
  onClick("testBoostAll", () => {
    const now = Date.now();
    if (!st.plant.potionCapMs) st.plant.potionCapMs = {};
    Object.keys(POTION_MAX_H).forEach(k => {
      st.plant.potions[k] = now + 24 * 3600000;
      st.plant.potionCapMs[k] = 24 * 3600000;
    });
    save(); renderAll(); toast("⚡ Tutti i Booster attivi!");
  });
  onClick("btnSimulateMidnight", () => {
    const nextDk = addD(st.currentDayKey, 1), exp = expireFoodStashForDay(nextDk);
    finalizeDay(st.currentDayKey, true, exp);
    st.currentDayKey = nextDk; ensurePeriods(st.currentDayKey); resetDailyCounters();
    st.lastRealDateKey = nextDk;
    try { localStorage.setItem('m5_sim_day', nextDk); } catch (e) {}
    try { var gf = document.getElementById('gainFrame'); if (gf && gf.contentWindow) { gf.contentWindow.postMessage({ type: 'm5-gain', action: 'simDay', day: nextDk }, '*'); try { if (typeof gf.contentWindow.applySimDay === 'function') gf.contentWindow.applySimDay(nextDk); } catch (e) {} try { if (gf.contentWindow.GainGarden && gf.contentWindow.GainGarden.refresh) gf.contentWindow.GainGarden.refresh(); } catch (e) {} } } catch (e) {}
    if (!st.simWeather) st.simWeather = {};
    st.simWeather.todaySnowMode = rollSeasonalSnowWeather(nextDk);
    save(); renderAll();
    toast(`📅 Nuovo giorno: ${WEEKDAY_FULL[weekdayOf(nextDk)]} ${dShort(nextDk)}`);
  });

  onClick("btnCreditTalismans", () => {
    const gf = document.getElementById("gainFrame");
    const api = gf && gf.contentWindow && gf.contentWindow.GainGardenAPI ? gf.contentWindow.GainGardenAPI : null;
    if (api && typeof api.addTalismans === "function") { api.addTalismans(10, "Sandbox"); toast("🌀 +10 Talismani accreditati"); }
    else toast("Gain non pronto");
  });

  const openD = () => { document.getElementById("sideDrawer")?.classList.add("open"); document.getElementById("drawerBackdrop")?.classList.add("open"); };
  const closeD = () => { document.getElementById("sideDrawer")?.classList.remove("open"); document.getElementById("drawerBackdrop")?.classList.remove("open"); };
  onClick("btnOpenDrawer", openD); onClick("drawerBackdrop", closeD);
  function closeBnavSubs(exceptId = null) {
    ["piggySubMenu", "jarSubMenu", "gardenSubMenu"].forEach(id => { if (id !== exceptId) document.getElementById(id)?.classList.remove("open"); });
  }
  function updateBottomNavState(tabId) {
    const piggyBtn = document.getElementById("navPiggyBtn"), jarBtn = document.getElementById("navJarBtn"), gardenBtn = document.getElementById("navGardenBtn"), navBar = document.getElementById("bottomNav");
    const isPiggyGroup = ["view-home", "view-challenge", "view-daily", "view-lighthouse", "view-body", "view-global-health"].includes(tabId);
    const isJarGroup = ["view-jar", "view-wallet", "view-garage"].includes(tabId);
    const isGardenGroup = ["view-garden", "view-vivaio", "view-magazzino"].includes(tabId);
    if (navBar) {
      navBar.classList.remove("nav-mode-piggy", "nav-mode-jar", "nav-mode-garden");
      if (isPiggyGroup) navBar.classList.add("nav-mode-piggy");
      else if (isJarGroup) navBar.classList.add("nav-mode-jar");
      else if (isGardenGroup) navBar.classList.add("nav-mode-garden");
    }
    if (piggyBtn) piggyBtn.classList.toggle("active", isPiggyGroup || isJarGroup || isGardenGroup);
    if (jarBtn) jarBtn.classList.toggle("active", isJarGroup || isGardenGroup);
    if (gardenBtn) gardenBtn.classList.toggle("active", isGardenGroup);
    document.querySelectorAll(".sub-pill[data-subtab]").forEach(sp => sp.classList.toggle("active", sp.dataset.subtab === tabId));
  }
  function swTab(id) {
    if (!id) return;
    st.activeTab = id;
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    document.querySelectorAll(".di[data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === id));
    updateBottomNavState(id);
    document.body.classList.toggle("show-mode-bar", ["view-home", "view-challenge", "view-plan", "view-body", "view-daily"].includes(id));
    closeD(); closeAllSaldi();
    if (id === "view-home") rHome();
    if (id === "view-wallet") rWallet();
    if (id === "view-garden") rGarden();
    if (id === "view-vivaio") rVivaio();
    if (id === "view-magazzino") rMagazzino();
    if (id === "view-garage") rGarage();
    if (id === "view-challenge") rChallenge();
    if (id === "view-jar") rJar();
    if (id === "view-plan") rPlan();
    if (id === "view-daily") rDaily();
    if (id === "view-lighthouse") rLighthouse();
    if (id === "view-body") rBody();
    if (id === "view-global-health") rGlobalHealth();
  }
  document.querySelectorAll(".di[data-tab]").forEach(b => { b.onclick = () => { closeBnavSubs(); swTab(b.dataset.tab); }; });
  onClick("navPiggyBtn", e => {
    e.stopPropagation(); closeBnavSubs("piggySubMenu");
    if (st.activeTab === "view-home") document.getElementById("piggySubMenu")?.classList.toggle("open");
    else { closeBnavSubs(); swTab("view-home"); }
  });
  onClick("navJarBtn", e => {
    e.stopPropagation(); closeBnavSubs("jarSubMenu");
    if (st.activeTab === "view-jar") document.getElementById("jarSubMenu")?.classList.toggle("open");
    else { closeBnavSubs(); swTab("view-jar"); }
  });
  onClick("navGardenBtn", e => {
    e.stopPropagation(); closeBnavSubs("gardenSubMenu");
    if (st.activeTab === "view-garden") document.getElementById("gardenSubMenu")?.classList.toggle("open");
    else { closeBnavSubs(); swTab("view-garden"); }
  });
  document.querySelectorAll(".sub-pill[data-subtab]").forEach(b => { b.onclick = e => { e.stopPropagation(); closeBnavSubs(); swTab(b.dataset.subtab); }; });

  const logHour = mode => {
    const h = new Date().getHours(), key = { smoke: "smokeHours", sober: "soberHours", food: "foodHours", porn: "pornHours", bet: "betHours", custom: "customHours" }[mode];
    if (key && st[key]) st[key][h] = (st[key][h] || 0) + 1;
  };
  onClick("btnValidateSober", () => {
    const m = st.activeMode || "smoke";
    const dk = getHomeViewDayKey();
    if (m === "fitness" || m === "zen") {
      if (dk !== st.currentDayKey) {
        if (getTimeValidatedForDay(m, dk)) return;
        const doneMin = Math.max(0, Number(getModeValForDay(m, dk) || 0));
        if (doneMin <= 0) return;
        setTimeValidatedForDay(m, dk, true);
        save(); renderAll(); toast(`✅ Sessione ${m === "fitness" ? "Fitness" : "Zen"} (${dk}) convalidata!`); return;
      }
      if (st.sessionValidatedToday?.[m]) return;
      const doneMin = Math.max(0, Number(st.modeToday?.[m] || 0)); if (doneMin <= 0) return;
      const toCredit = Math.max(0, rD2(doneMin - (Number(st.sessionCreditedMinToday?.[m]) || 0)));
      st.sessionValidatedToday[m] = true;
      if (!st.hgVisualDrop) st.hgVisualDrop = { fitness: 0, zen: 0, lastTickTs: Date.now() };
      st.hgVisualDrop[m] = 0;
      st.hgVisualDrop.lastTickTs = Date.now();
      if (toCredit > 0) creditSessionMinutesNow(m, toCredit, `Sessione ${m === "fitness" ? "Fitness" : "Zen"} convalidata`);
      save(); renderAll(); toast(`✅ +${fmtMin(toCredit)} min accreditati! La sabbia scende nella clessidra.`); return;
    }
    if (dk !== st.currentDayKey) {
      const log = getDayLogObj(dk, true);
      if (m === "custom") {
        getEnabledCustomHabits().forEach(c => setCustomDayState(c, dk, { validatedToday: true }));
        log.customValidated = true;
      } else {
        log.validated[m] = true;
      }
      save(); rHome(); toast("✅ Giornata convalidata!"); return;
    }
    if (m === "bet") { st.betValidatedToday = true; st.betWeekValidated = true; }
    else if (m === "custom") { getEnabledCustomHabits().forEach(c => { c.validatedToday = true; c.weekValidated = true; }); st.customValidatedToday = true; st.customWeekValidated = true; }
    else { st.soberValidatedToday = true; st.soberWeekValidated = true; }
    save(); rHome(); toast("✅ Giornata convalidata!");
  });

  onClick("btnPlus", () => {
    const m = st.activeMode || "smoke";
    const dk = getHomeViewDayKey();
    if (dk !== st.currentDayKey) {
      if (m === "fitness" || m === "zen") {
        if (getTimeValidatedForDay(m, dk)) { toast("🔒 Sessione già convalidata per questo giorno!"); return; }
        const cur = Number(getModeValForDay(m, dk) || 0);
        setModeValForDay(m, dk, rD4(cur + 60));
        save(); renderAll(); triggerIconEffect(m); return;
      }
      if (m === "food") {
        const cur = Math.round(getModeValForDay("food", dk) || 0);
        const log = getDayLogObj(dk, true);
        if (!Array.isArray(log.foodStepLog)) log.foodStepLog = [];
        const act = getActiveFoodMeals(), idx = log.foodStepLog.length;
        const d = idx < act.length ? Math.max(25, Math.round(act[idx].kcal)) : 200;
        log.foodStepLog.push(d);
        setModeValForDay("food", dk, cur + d);
        save(); renderAll(); triggerIconEffect("food"); return;
      }
      const prev = Number(getModeValForDay(m, dk) || 0);
      setModeValForDay(m, dk, rD4(prev + 1));
      if (m === "sober" || m === "bet") getDayLogObj(dk, true).validated[m] = true;
      save(); renderAll(); triggerIconEffect(m); return;
    }
    if (m === "fitness" || m === "zen") { completeModeSession(m); return; }
    if (m === "food") {
      const act = getActiveFoodMeals(), cur = Math.round(st.modeToday.food || 0), idx = st.foodStepLog.length, d = idx < act.length ? Math.max(25, Math.round(act[idx].kcal)) : 200;
      st.foodStepLog.push(d); st.modeToday.food = cur + d;
      syncSoilForHabitToday("food");
      logHour("food"); save(); renderAll(); triggerIconEffect("food"); return;
    }
    const prev = Number(st.modeToday[m] || 0); st.modeToday[m] = rD4(prev + 1);
    if (m === "sober") { st.soberValidatedToday = true; st.soberWeekValidated = true; }
    else if (m === "bet") { st.betValidatedToday = true; st.betWeekValidated = true; }
    syncSoilForHabitToday(m);
    logHour(m); save(); renderAll(); triggerIconEffect(m);
  });

  onClick("btnMinus", () => {
    const m = st.activeMode || "smoke";
    const dk = getHomeViewDayKey();
    if (dk !== st.currentDayKey) {
      const cur = Number(getModeValForDay(m, dk) || 0);
      if (cur <= 0) return;
      if (m === "fitness" || m === "zen") {
        if (getTimeValidatedForDay(m, dk)) { toast("🔒 Sessione già convalidata per questo giorno!"); return; }
        setModeValForDay(m, dk, Math.max(0, rD4(cur - 60)));
        save(); renderAll(); triggerIconEffect(m); return;
      }
      if (m === "food") {
        const log = getDayLogObj(dk, true);
        const last = Array.isArray(log.foodStepLog) && log.foodStepLog.length > 0 ? log.foodStepLog.pop() : Math.min(cur, 200);
        setModeValForDay("food", dk, Math.max(0, Math.round(cur - last)));
      } else {
        setModeValForDay(m, dk, Math.max(0, rD4(cur - 1)));
      }
      save(); renderAll(); triggerIconEffect(m); return;
    }
    if (MODE_META[m].isTime) { undoModeSession(m); return; }
    if ((st.modeToday[m] || 0) <= 0) return;
    if (m === "food") {
      const last = st.foodStepLog.length > 0 ? st.foodStepLog.pop() : Math.min(st.modeToday.food, 200);
      st.modeToday.food = Math.max(0, Math.round(st.modeToday.food - last));
    } else {
      st.modeToday[m] = Math.max(0, rD4((st.modeToday[m] || 0) - 1));
    }
    syncSoilForHabitToday(m);
    save(); renderAll(); triggerIconEffect(m);
  });

  onClick("btnHalfCig", () => {
    ensurePeriods();
    const m = st.activeMode || "smoke", lvlNum = getPiggyLevel(m).idx;
    if (lvlNum < 2) { toast("🔒 Sblocca al Livello 2!"); return; }
    const dk = getHomeViewDayKey();
    if (dk !== st.currentDayKey) {
      if (MODE_META[m].isTime) {
        if (getTimeValidatedForDay(m, dk)) { toast("🔒 Sessione già convalidata!"); return; }
        if (!isScheduledDay(m, dk)) return;
        setModeValForDay(m, dk, rD4((Number(getModeValForDay(m, dk)) || 0) + 15));
        save(); renderAll(); triggerIconEffect(m); return;
      }
      if (m === "custom") {
        const ch = getActiveCustomHabit();
        if (ch.inputType === "check" || ch.countUnit === "minutes") { toast("⚠️ Non disponibile su questo habit!"); return; }
        const ds = getCustomDayState(ch, dk);
        setCustomDayState(ch, dk, { today: rD4((Number(ds.today) || 0) + (ch.builtin === "food" ? 50 : 0.5)) });
        save(); renderAll(); triggerIconEffect(ch.builtin === "porn" ? "porn" : "custom", ch, `customIcoWrap_${ch.id}`); return;
      }
      setModeValForDay(m, dk, rD4((Number(getModeValForDay(m, dk)) || 0) + (m === "food" ? 50 : 0.5)));
      save(); renderAll(); triggerIconEffect(m); return;
    }
    if (MODE_META[m].isTime) {
      if (st.sessionValidatedToday?.[m]) { toast("🔒 Sessione già convalidata!"); return; }
      if (!isScheduledDay(m, st.currentDayKey) || (st.quick15[m] || 0) >= 3) return;
      st.quick15[m]++; st.modeQuick15Today[m]++; st.modeToday[m] += 15;
      addSoilObject(m, 1);
      st.soilAddedToday[m === "fitness" ? "pebbles" : "shells"] = rD2((st.soilAddedToday[m === "fitness" ? "pebbles" : "shells"] || 0) + 1);
      st.sessionWeek[m].earned += 15;
      save(); renderAll(); triggerIconEffect(m); return;
    }
    if (m === "custom") {
      const ch = getActiveCustomHabit();
      if (ch.inputType === "check" || ch.countUnit === "minutes") { toast("⚠️ Non disponibile su questo habit!"); return; }
      ch.today = rD4((Number(ch.today) || 0) + (ch.builtin === "food" ? 50 : 0.5));
      logHour("custom"); save(); renderAll(); triggerIconEffect(ch.builtin === "porn" ? "porn" : "custom", ch, `customIcoWrap_${ch.id}`); return;
    }
    st.modeToday[m] = rD4((st.modeToday[m] || 0) + (m === "food" ? 50 : 0.5));
    syncSoilForHabitToday(m); logHour(m); save(); renderAll(); triggerIconEffect(m);
  });

  onClick("btnWatchVideo", () => { if (st.todayVideosWatched < VIDEO_LIMIT) playSimVideo(window.onPiggyVideoRewarded); });
  onClick("modePouchBtn", () => { st.config.mode = "pouch"; save(); rPlan(); rHome(); });
  onClick("modePackBtn", () => { st.config.mode = "pack"; save(); rPlan(); rHome(); });
  const rebuildCustomProgram = (ch = getActiveCustomHabit()) => {
    if (!ch) return;
    const totalM = Math.max(1, Math.ceil((ch.planWeeks?.length || 8) / 4));
    if (ch.builtin === "food") {
      const sum = getFoodMealsSum(ch);
      ch.planWeeks = buildFoodProgram(sum, ch.goal === "gain" ? ch.targetKcal : sum, ch.goal, totalM).map(x => x.kcal);
      return;
    }
    if (ch.builtin === "porn") {
      ch.planWeeks = buildGradualWeeklyLimits(ch.avgAmount || 12, totalM).map(x => x.limit);
      return;
    }
    const avg = Math.max(1, Math.round(Number(ch.avgAmount) || 3));
    ch.planWeeks = ch.goal === "stable"
      ? Array.from({ length: totalM * 4 }, () => avg)
      : buildGradualSmokeWeeks(avg, totalM);
    ch.checkWeeks = buildCustomCheckWeeks(ch, Math.max(1, Math.ceil((ch.checkWeeks?.length || totalM * 4) / 4)));
  };

  onClick("ghToggleFoodBtn", () => {
    const fCh = getCustomBuiltin("food"); if (!fCh) return;
    fCh.enabled = fCh.enabled === false;
    if (fCh.enabled) st.activeCustomEditId = fCh.id;
    else if (st.activeCustomEditId === fCh.id) {
      const next = getEnabledCustomHabits()[0];
      if (next) st.activeCustomEditId = next.id;
    }
    save(); renderAll();
  });
  onClick("ghTogglePornBtn", () => {
    const pCh = getCustomBuiltin("porn"); if (!pCh) return;
    pCh.enabled = pCh.enabled === false;
    if (pCh.enabled) st.activeCustomEditId = pCh.id;
    else if (st.activeCustomEditId === pCh.id) {
      const next = getEnabledCustomHabits()[0];
      if (next) st.activeCustomEditId = next.id;
    }
    save(); renderAll();
  });

  let newGhType = "counter";
  function syncNewGhModalTypeBtns() {
    document.getElementById("newGhTypeCounter")?.classList.toggle("active", newGhType === "counter");
    document.getElementById("newGhTypeMinutes")?.classList.toggle("active", newGhType === "minutes");
    document.getElementById("newGhTypeCheck")?.classList.toggle("active", newGhType === "check");
  }
  onClick("newGhTypeCounter", () => { newGhType = "counter"; syncNewGhModalTypeBtns(); });
  let newGhKind = "habit";
  const syncNewGhModalKindBtns = () => {
    document.getElementById("newGhKindHabit")?.classList.toggle("active", newGhKind === "habit");
    document.getElementById("newGhKindSkill")?.classList.toggle("active", newGhKind === "skill");
  };
  onClick("newGhKindHabit", () => { newGhKind = "habit"; syncNewGhModalKindBtns(); });
  onClick("newGhKindSkill", () => { newGhKind = "skill"; newGhType = "minutes"; syncNewGhModalKindBtns(); syncNewGhModalTypeBtns(); });
  document.querySelectorAll("#newGhPresetRow [data-ghpreset]").forEach(btn => {
    btn.onclick = () => {
      const p = btn.dataset.ghpreset;
      const ti = document.getElementById("inpNewGhTitle");
      if (p === "food") {
        const fCh = ensureCustomHabits().find(c => c.builtin === "food" || c.title === "Food");
        if (fCh) { fCh.enabled = true; st.activeCustomEditId = fCh.id; closeM("modalNewGoodHabit"); save(); renderAll(); toast("🥐 Food attivato!"); return; }
        if (ti) ti.value = "Food"; newGhKind = "habit"; newGhType = "counter";
      } else if (p === "porn") {
        const pCh = ensureCustomHabits().find(c => c.builtin === "porn" || c.title === "Porn");
        if (pCh) { pCh.enabled = true; st.activeCustomEditId = pCh.id; closeM("modalNewGoodHabit"); save(); renderAll(); toast("💓 Porn attivato!"); return; }
        if (ti) ti.value = "Porn"; newGhKind = "habit"; newGhType = "counter";
      } else if (p === "lang") { if (ti) ti.value = "Imparare Lingua"; newGhKind = "skill"; newGhType = "minutes"; }
      else if (p === "code") { if (ti) ti.value = "Imparare Coding"; newGhKind = "skill"; newGhType = "minutes"; }
      else if (p === "music") { if (ti) ti.value = "Strumento"; newGhKind = "skill"; newGhType = "minutes"; }
      else if (p === "read") { if (ti) ti.value = "Studio/Lettura"; newGhKind = "skill"; newGhType = "minutes"; }
      else if (p === "art") { if (ti) ti.value = "Disegno"; newGhKind = "skill"; newGhType = "minutes"; }
      else if (p === "chess") { if (ti) ti.value = "Scacchi"; newGhKind = "skill"; newGhType = "minutes"; }
      syncNewGhModalKindBtns();
      syncNewGhModalTypeBtns();
    };
  });
  onClick("newGhTypeMinutes", () => { newGhType = "minutes"; syncNewGhModalTypeBtns(); });
  onClick("newGhTypeCheck", () => { newGhType = "check"; syncNewGhModalTypeBtns(); });
  onClick("closeNewGoodHabit", () => closeM("modalNewGoodHabit"));
  const openNewGoodHabitOrSkillModal = (kind = "habit") => {
    const userHabits = getUserCustomHabits();
    if (userHabits.length >= MAX_CUSTOM_HABITS) { toast(`⚠️ Massimo ${MAX_CUSTOM_HABITS} Good Habits!`); return; }
    newGhKind = kind;
    newGhType = kind === "skill" ? "minutes" : "counter";
    syncNewGhModalKindBtns();
    syncNewGhModalTypeBtns();
    const ti = document.getElementById("inpNewGhTitle"), ri = document.getElementById("inpNewGhReminder");
    if (ti) ti.value = "";
    if (ri) ri.value = "09:00";
    openM("modalNewGoodHabit");
  };
  onClick("btnAddCustomHabit", () => openNewGoodHabitOrSkillModal("habit"));
  onClick("btnAddCustomSkill", () => openNewGoodHabitOrSkillModal("skill"));
  const renderPlanGoodDropdownLists = () => {
    const allC = ensureCustomHabits();
    const hList = allC.filter(c => c.kind !== "skill");
    const sList = allC.filter(c => c.kind === "skill");
    const mkBtn = ch => {
      const col = ch.color || "#a3e635";
      const isAct = ch.id === st.activeCustomEditId && st.activeMode === "custom";
      return `<button type="button" class="mbtn2" data-dropgh="${ch.id}" style="padding:6px 8px;font-size:.68rem;border-color:${col};color:${isAct ? "#fff" : col};background:${isAct ? `${col}33` : "transparent"};box-shadow:${isAct ? `0 0 10px ${col}66` : "none"};text-align:left;">${ch.icon} ${ch.title}</button>`;
    };
    const hb = document.getElementById("planDropHabitsList"), sb = document.getElementById("planDropSkillsList");
    if (hb) hb.innerHTML = hList.length ? hList.map(mkBtn).join("") : `<div style="font-size:.64rem;color:var(--dim);">Nessun Habit</div>`;
    if (sb) sb.innerHTML = sList.length ? sList.map(mkBtn).join("") : `<div style="font-size:.64rem;color:var(--dim);">Nessuna Skill</div>`;
    document.querySelectorAll("[data-dropgh]").forEach(b => {
      b.onclick = () => {
        st.activeMode = "custom";
        st.activeCustomEditId = b.dataset.dropgh;
        const gd = document.getElementById("planGoodDropdown"); if (gd) gd.style.display = "none";
        save(); rPlan(); rHome();
      };
    });
  };
  onClick("btnDropNewHabit", () => {
    const gd = document.getElementById("planGoodDropdown"); if (gd) gd.style.display = "none";
    openNewGoodHabitOrSkillModal("habit");
  });
  onClick("btnDropNewSkill", () => {
    const gd = document.getElementById("planGoodDropdown"); if (gd) gd.style.display = "none";
    openNewGoodHabitOrSkillModal("skill");
  });
  onClick("btnPlanCatBad", e => {
    e.stopPropagation();
    const gd = document.getElementById("planGoodDropdown"); if (gd) gd.style.display = "none";
    const dd = document.getElementById("planBadDropdown");
    if (dd) dd.style.display = dd.style.display === "none" ? "block" : "none";
  });
  onClick("btnPlanCatGood", e => {
    e.stopPropagation();
    const bd = document.getElementById("planBadDropdown"); if (bd) bd.style.display = "none";
    renderPlanGoodDropdownLists();
    const gd = document.getElementById("planGoodDropdown");
    if (gd) gd.style.display = gd.style.display === "none" ? "block" : "none";
  });
  onClick("btnPlanCatSport", () => {
    const dd = document.getElementById("planBadDropdown"); if (dd) dd.style.display = "none";
    const gd = document.getElementById("planGoodDropdown"); if (gd) gd.style.display = "none";
    st.activeMode = "fitness"; save(); rPlan(); rHome();
  });
  onClick("btnOpenPlanDataModal", () => {
    const activeCard = document.querySelector(`.plan-mode-card[data-planmode="${st.activeMode || "smoke"}"]`);
    const startCard = document.getElementById("planStartDateCard");
    if (!activeCard) return;
    const isOpen = activeCard.classList.toggle("is-modal-open");
    activeCard.style.display = isOpen ? "" : "none";
    if (startCard && isOpen && !activeCard.contains(startCard)) {
      startCard.style.display = "";
      activeCard.prepend(startCard);
    } else if (startCard && !isOpen) {
      startCard.style.display = "none";
    }
    if (isOpen && !activeCard.querySelector(".plan-modal-close-btn")) {
      const cb = document.createElement("button");
      cb.type = "button";
      cb.className = "blux plan-modal-close-btn";
      cb.textContent = "✕ Chiudi Inserimento Dati";
      cb.style.marginBottom = "10px";
      cb.onclick = () => {
        activeCard.classList.remove("is-modal-open");
        activeCard.style.display = "none";
        if (startCard) startCard.style.display = "none";
      };
      activeCard.prepend(cb);
    }
  });
  onClick("btnConfirmNewGh", () => {
    const userHabits = getUserCustomHabits();
    if (userHabits.length >= MAX_CUSTOM_HABITS) { closeM("modalNewGoodHabit"); return; }
    const n = userHabits.length + 1;
    const titleRaw = (document.getElementById("inpNewGhTitle")?.value || "").trim().slice(0, 14);
    const title = titleRaw || `Good Habit ${n}`;
    const reminderTime = (document.getElementById("inpNewGhReminder")?.value || "").trim();
    const ico = CUSTOM_ICONS[(n - 1) % CUSTOM_ICONS.length], col = CUSTOM_COLORS[(n - 1) % CUSTOM_COLORS.length].hex;
    const isCheck = newGhType === "check", isMin = newGhType === "minutes";
    const nh = {
      id: "c" + Date.now(), builtin: null, enabled: true,
      kind: newGhKind,
      stoneCount: 0, stoneCrumbled: false,
      starBrightness: 0.35,
      title, icon: newGhKind === "skill" ? "⭐" : ico, color: col,
      goal: (isMin || newGhKind === "skill") ? "gain" : "lose",
      inputType: isCheck ? "check" : "counter",
      countUnit: isMin ? "minutes" : "times",
      minsPerSess: 20,
      reminderTime,
      checkState: null, freq: "daily",
      scheduledDays: [...WEEKDAY_ORDER], spendsMoney: false, avgAmount: 3, unitPrice: 1,
      balance: 0, waterSpent: 0, diary: defCustomDiary(), diaryOpen: false,
      today: 0, halfOpen: false, halfDoneToday: false, validatedToday: false,
      weekValidated: false, weekCredited: 0, weekCounts: 0, weekCleanDays: 0,
      planWeeks: buildGradualSmokeWeeks(3, 2),
      checkWeeks: buildCustomCheckWeeks({ freq: "daily", avgAmount: 3, scheduledDays: [...WEEKDAY_ORDER] }, 2)
    };
    st.customHabits.push(nh);
    st.activeCustomEditId = nh.id;
    st.activeDiaryHabitId = nh.id;
    closeM("modalNewGoodHabit");
    save(); renderAll();
    toast(`🌟 Creato "${nh.title}"${reminderTime ? ` (⏰ ${reminderTime})` : ""}!`);
  });

  document.getElementById("inpCustomReminder")?.addEventListener("change", e => {
    const ch = getActiveCustomHabit();
    if (!ch || ch.builtin) return;
    ch.reminderTime = (e.target.value || "").trim();
    save(); renderAll();
  });
  onClick("btnClearCustomReminder", () => {
    const ch = getActiveCustomHabit();
    if (!ch || ch.builtin) return;
    ch.reminderTime = "";
    const inp = document.getElementById("inpCustomReminder");
    if (inp) inp.value = "";
    save(); renderAll();
  });

  onClick("customFoodGoalStableBtn", () => {
    const ch = getCustomBuiltin("food"); if (!ch) return;
    ch.goal = "stable";
    rebuildCustomProgram(ch);
    save(); renderAll();
  });
  onClick("customFoodGoalGainBtn", () => {
    const ch = getCustomBuiltin("food"); if (!ch) return;
    ch.goal = "gain";
    rebuildCustomProgram(ch);
    save(); renderAll();
  });
  document.getElementById("customFoodTargetKcal")?.addEventListener("change", e => {
    const ch = getCustomBuiltin("food"); if (!ch) return;
    ch.targetKcal = Math.max(500, Math.round(Number(e.target.value) || 2500));
    rebuildCustomProgram(ch);
    save(); renderAll();
  });
  onClick("btnAddCustomFoodMeal", () => {
    const ch = getCustomBuiltin("food"); if (!ch) return;
    const ni = document.getElementById("customFoodMealName"), ki = document.getElementById("customFoodMealKcal");
    const name = (ni?.value || "").trim() || "Pasto";
    const kcal = clamp(Math.round(Number(ki?.value) || 300), 50, 3000);
    if (!Array.isArray(ch.foodMeals)) ch.foodMeals = defMeals();
    ch.foodMeals.push({ id: "m" + Date.now(), name, enabled: true, kcal });
    if (ni) ni.value = "";
    if (ki) ki.value = "300";
    rebuildCustomProgram(ch);
    save(); renderAll();
  });

  onClick("btnDelCustomHabit", () => {
    const ch = getActiveCustomHabit();
    if (!ch || ch.builtin) return;
    const idx = st.customHabits.findIndex(x => x.id === ch.id);
    if (idx >= 0) st.customHabits.splice(idx, 1);
    const next = getEnabledCustomHabits()[0] || st.customHabits[0];
    st.activeCustomEditId = next.id;
    st.activeDiaryHabitId = next.id;
    save(); renderAll(); toast("🗑️ Good Habit rimosso!");
  });
  onClick("customTypeCounterBtn", () => { const ch = getActiveCustomHabit(); if (!ch || ch.builtin) return; ch.inputType = "counter"; ch.countUnit = "times"; save(); renderAll(); });
  onClick("customTypeMinutesBtn", () => { const ch = getActiveCustomHabit(); if (!ch || ch.builtin) return; ch.inputType = "counter"; ch.countUnit = "minutes"; ch.minsPerSess = ch.minsPerSess || 20; save(); renderAll(); });
  document.getElementById("inpCustomMinsPerSess")?.addEventListener("change", e => {
    const ch = getActiveCustomHabit(); if (!ch || ch.builtin) return;
    ch.minsPerSess = Math.max(5, Math.min(300, Math.round(Number(e.target.value) || 20)));
    save(); renderAll();
  });
  onClick("customTypeCheckBtn", () => {
    const ch = getActiveCustomHabit(); if (!ch || ch.builtin) return;
    ch.inputType = "check";
    ch.countUnit = "times";
    if (ch.freq === "weekly") ch.avgAmount = Math.min(7, Math.max(1, Math.round(ch.avgAmount || 3)));
    else if (ch.freq === "monthly") ch.avgAmount = Math.min(28, Math.max(1, Math.round(ch.avgAmount || 8)));
    ensureCustomCheckWeeks(ch);
    save(); renderAll();
  });
  onClick("customFreqDaily", () => { const ch = getActiveCustomHabit(); if (!ch) return; ch.freq = "daily"; rebuildCustomProgram(ch); save(); renderAll(); });
  onClick("customFreqWeekly", () => { const ch = getActiveCustomHabit(); if (!ch) return; ch.freq = "weekly"; rebuildCustomProgram(ch); save(); renderAll(); });
  onClick("customFreqMonthly", () => { const ch = getActiveCustomHabit(); if (!ch) return; ch.freq = "monthly"; rebuildCustomProgram(ch); save(); renderAll(); });
  document.getElementById("inpCustomTitle")?.addEventListener("input", e => {
    const ch = getActiveCustomHabit(); if (!ch || ch.builtin) return;
    ch.title = e.target.value.slice(0, 14) || "Good Habit";
    save(); applyHabitModeVisibility(); rHome(); renderCustomConfigPickers();
  });

  const bindNum = (id, minVal, fn) => {
    const e = document.getElementById(id); if (!e) return;
    e.onchange = ev => {
      const v = Math.max(minVal, Number(ev.target.value) || minVal);
      ev.target.value = String(v); fn(v); save(); renderAll();
    };
  };
  bindNum("inpAvgDrinks", 0, v => {
    const m = Math.round(v);
    st.config.alcohol.avgMonthlyDrinks = m;
    st.config.alcohol.avgDailyDrinks = rD4(m / 30);
    st.weekPrograms.sober = buildGradualWeeklyLimits(m, Math.max(1, Math.ceil((st.weekPrograms.sober?.length || 8) / 4)));
  });
  bindNum("inpDrinkPrice", 0, v => { st.config.alcohol.drinkPrice = v; });
  bindNum("inpAvgBets", 0, v => {
    const m = Math.round(v);
    st.config.bet.avgMonthlyBets = m;
    st.weekPrograms.bet = buildGradualWeeklyLimits(m, Math.max(1, Math.ceil((st.weekPrograms.bet?.length || 8) / 4)));
  });
  bindNum("inpBetPrice", 0.5, v => { st.config.bet.betPrice = v; });
  bindNum("inpCustomAvg", 1, v => {
    const ch = getActiveCustomHabit(); if (!ch) return;
    let val = Math.round(v);
    if (ch.inputType === "check" && ch.freq === "weekly") val = Math.min(7, Math.max(1, val));
    else if (ch.inputType === "check" && ch.freq === "monthly") val = Math.min(28, Math.max(1, val));
    ch.avgAmount = val;
    rebuildCustomProgram(ch);
  });
  bindNum("inpFitSessPerWeek", 1, v => { st.sessionPlan.fitness.perWeek = Math.min(7, Math.round(v)); distributeSessionPlan("fitness"); });
  bindNum("inpFitMinsPerSess", 5, v => { st.sessionPlan.fitness.minutes = Math.min(300, Math.round(v)); distributeSessionPlan("fitness"); });
  bindNum("inpZenSessPerWeek", 1, v => { st.sessionPlan.zen.perWeek = Math.min(7, Math.round(v)); distributeSessionPlan("zen"); });
  bindNum("inpZenMinsPerSess", 5, v => { st.sessionPlan.zen.minutes = Math.min(300, Math.round(v)); distributeSessionPlan("zen"); });
  bindNum("inpTargetKcal", 500, v => {
    const val = Math.round(v); st.config.food.goal = "lose"; st.config.food.targetKcal = val; st.config.food.targetKcalLose = val;
    st.weekPrograms.food = buildFoodProgram(getFoodMealsSum(), val, "lose", Math.max(1, Math.ceil((st.weekPrograms.food?.length || 8) / 4)));
  });
  bindNum("inpFoodPrice", 0.05, v => { st.config.food.pricePer100Kcal = v; });
  bindNum("inpAvgSigs", 1, v => {
    st.config.avgDailyCigs = Math.round(v);
    st.planTargets = buildGradualSmokeWeeks(st.config.avgDailyCigs, Math.max(1, Math.ceil((st.planTargets?.length || 4) / 4)));
  });
  bindNum("inpGramsPerCig", 0.05, v => { st.config.gramsPerCig = v; });
  bindNum("inpGramsPerDay", 0.1, v => {
    st.config.avgDailyCigs = Math.max(1, Math.round(v / Math.max(0.05, st.config.gramsPerCig || 0.75)));
    st.planTargets = buildGradualSmokeWeeks(st.config.avgDailyCigs, Math.max(1, Math.ceil((st.planTargets?.length || 4) / 4)));
  });
  bindNum("inpPackPrice", 0.1, v => { st.config.packPrice = v; });
  bindNum("inpPackGrams", 1, v => { st.config.packGrams = v; });
  bindNum("inpPackCount", 1, v => { st.config.packCigs = Math.round(v); });
  document.getElementById("inpStartDate")?.addEventListener("change", e => { if (e.target.value) { st.config.startDate = e.target.value; save(); renderAll(); } });
  ["btnConfirmPlanData", "btnConfirmAlcoholData", "btnConfirmFoodData", "btnConfirmBetData", "btnConfirmCustomData", "btnConfirmFitnessData", "btnConfirmZenData"].forEach(id => onClick(id, () => { save(); renderAll(); toast("✓ Dati salvati!"); }));
  onClick("btnAddSmokeMonth", () => {
    const newMonths = Math.ceil((st.planTargets.length + 4) / 4);
    const lastVal = Math.max(1, Number(st.planTargets[st.planTargets.length - 1]) || 1);
    if (lastVal <= 1) {
      st.planTargets = buildGradualSmokeWeeks(st.config.avgDailyCigs || 12, newMonths);
    } else {
      for (let w = 0; w < 4; w++) st.planTargets.push(Math.max(1, lastVal - Math.floor((w + 1) / 2)));
    }
    save(); rWeeks(); rHome();
  });
  ["sober", "food", "bet"].forEach(m => {
    const cap = m[0].toUpperCase() + m.slice(1);
    onClick(`btnAdd${cap}Month`, () => {
      const arr = st.weekPrograms[m];
      if (m === "food") {
        const last = arr[arr.length - 1]?.kcal ?? 1800;
        for (let w = 0; w < 4; w++) arr.push({ kcal: last });
      } else {
        const last = arr[arr.length - 1]?.limit ?? 1;
        for (let w = 0; w < 4; w++) arr.push({ limit: last });
      }
      save(); rPlan();
    });
  });
  onClick("btnAddCustomMonth", () => {
    const ch = getActiveCustomHabit(); if (!ch) return;
    if (ch.inputType === "check") {
      const cw = ensureCustomCheckWeeks(ch);
      const tail = cw.slice(-4);
      for (let w = 0; w < 4; w++) {
        const srcDays = tail[w]?.days || [...WEEKDAY_ORDER];
        cw.push({ days: [...srcDays] });
      }
      save(); rPlan(); return;
    }
    const last = ch.planWeeks[ch.planWeeks.length - 1] ?? (ch.builtin === "food" ? 2000 : 1);
    if (last <= 1 && ch.goal !== "stable" && !ch.builtin) {
      ch.planWeeks = buildGradualSmokeWeeks(ch.avgAmount || 5, Math.ceil((ch.planWeeks.length + 4) / 4));
    } else {
      for (let w = 0; w < 4; w++) ch.planWeeks.push(last);
    }
    save(); rPlan();
  });

  ["Fitness", "Zen"].forEach(k => {
    const m = k.toLowerCase();
    onClick("btnAdd" + k + "Month", () => {
      const arr = st.weekPrograms[m], tail = arr.slice(-4);
      for (let w = 0; w < 4; w++) {
        const src = tail[w] || { minutes: 30, days: [1, 3, 5] };
        arr.push({ minutes: src.minutes + 5, days: [...normalizeDays(src.days, 3)], sessions: normalizeDays(src.days, 3).length });
      }
      syncSessionPlanFromWeeks(m); save(); rPlan();
    });
  });
  onClick("btnResetApp", () => askConfirm("Azzera Tutti i Dati", "Vuoi davvero azzerare tutto?", () => {
    stopZenInlineAudio(); clearInterval(gBalSimTimer);
    lifecycleSim = { previewActive: false, playing: false, recording: false, timeSec: 0, selectedPresetId: null };
    st = defState(); gBalSim = makeDefaultBalSim();
    const sb = document.getElementById("sandboxSlidersBox");
    if (sb) { sb.dataset.built = ""; sb.innerHTML = ""; }
    save(); renderAll(); toast("🗑️ Dati azzerati!");
  }, "🗑️"));
  onClick("btnSaveProfile", () => {
    st.profile.name = document.getElementById("inpProfName")?.value.trim() || "Ospite";
    st.profile.email = document.getElementById("inpProfEmail")?.value.trim() || "";
    st.profile.password = document.getElementById("inpProfPass")?.value || "";
    save(); rProf(); toast("✓ Profilo salvato!");
  });
  document.querySelectorAll("[data-paymethod]").forEach(b => { b.onclick = () => { st.payMethod = b.dataset.paymethod; save(); rPay(); }; });

  const planHabitCards = document.getElementById("planHabitCards");
  if (planHabitCards) {
    planHabitCards.onclick = e => {
      const btn = e.target.closest(".habit-card-btn[data-habit]");
      if (!btn) return;
      const habit = btn.dataset.habit;
      if (!STD_BAD_HABITS.includes(habit)) return;
      const enabledBad = [...getBadHabits()];
      const isActive = enabledBad.includes(habit);
      if (isActive) {
        if (enabledBad.length <= 1) { toast("⚠️ Tieni attiva almeno 1 Bad Habit"); return; }
        const idx = enabledBad.indexOf(habit);
        if (idx >= 0) enabledBad.splice(idx, 1);
        if (st.activeMode === habit) st.activeMode = enabledBad[0] || "smoke";
      } else {
        if (enabledBad.length >= MAX_BAD_HABITS) {
          toast("⚠️ Massimo 2 Bad Habits a sinistra! Deselezionane una prima.");
          return;
        }
        enabledBad.push(habit);
        st.activeMode = habit;
      }
      st.enabledBadHabits = enabledBad;
      updatePlanHabitVisibility();
      save(); renderAll();
    };
  }

  onClick("btnFitPrevWeek", () => { st.planWeekOffset.fitness = Math.max(-20, (st.planWeekOffset.fitness || 0) - 1); save(); rPlan(); });
  onClick("btnFitNextWeek", () => { st.planWeekOffset.fitness = Math.min(20, (st.planWeekOffset.fitness || 0) + 1); save(); rPlan(); });
  onClick("btnZenPrevWeek", () => { st.planWeekOffset.zen = Math.max(-20, (st.planWeekOffset.zen || 0) - 1); save(); rPlan(); });
  onClick("btnZenNextWeek", () => { st.planWeekOffset.zen = Math.min(20, (st.planWeekOffset.zen || 0) + 1); save(); rPlan(); });

  onClick("btnRequestPayout", () => {
    const dest = document.getElementById("inpPayDest")?.value.trim() || "", amt = rD2(parseFloat(document.getElementById("inpPayAmount")?.value) || 0);
    if (st.vaultEarningsTotal < MIN_PAY || !dest || amt < MIN_PAY || amt > st.vaultEarningsTotal) { toast("⚠️ Controlla importo e destinazione"); return; }
    st.vaultEarningsTotal = rD2(st.vaultEarningsTotal - amt);
    st.withdrawnTotal = rD2((st.withdrawnTotal || 0) + amt);
    st.payoutHistory.unshift({ date: st.currentDayKey, method: st.payMethod, dest, amount: amt, status: "In attesa" });
    st.tokenHistory.unshift({ type: "purchase", date: st.currentDayKey, icon: "💳", label: `Prelievo (${st.payMethod})`, amountText: `-${fZPlain(amt)}` });
    save(); renderAll(); toast("✓ Richiesta inviata!");
  });

  const tutSteps = [
    { i: "🐷", t: "Benvenuto in Minute5 • Piggy Smoke", d: "La tua app gamificata per smettere di fumare e migliorare le abitudini. Trasforma ogni sigaretta non fumata in risparmi reali, coltiva un Garden virtuale, scala il Castello in 360 giorni e lasciati guidare dall'AI Coach Piggy!" },
    { i: "🏠", t: "Home • Piggy & Clessidra", d: "Traccia le sigarette di oggi con −/+, vedi il saldo €g guadagnato, la barra progresso verso il limite giornaliero e i perk sbloccabili (Mezza Sigaretta, Iceberg, Ora di Punta AI, Rompi il Porcellino). La Clessidra converte a mezzanotte!" },
    { i: "🫙", t: "Saving Jar • Etherzzanti (Z̸)", d: "Guarda video (1 Z̸ = 0,01 €), completa missioni Play-to-Earn e sondaggi per accumulare Z̸. Potenziano Moto e Auto nel Garage. Il livello del tappo moltiplica i guadagni!" },
    { i: "🌱", t: "Garden • Ecosistema Vivo", d: "Finestra (ricambio aria), Serranda (luce solare), temperatura (anche negativa!), acqua e concime interagiscono realisticamente. Dedica 10 min Zen per sbloccare azioni. Testa tutto nel Simulatore (Piano & Dati)!" },
    { i: "🏔️", t: "Challenge & Castello • 360 Giorni", d: "Avvia il cronometro e scala 6 tappe (8h → 360g). Ogni tappa sblocca ricompense. La radiografia del Castello mostra la tua riduzione 0–100%. La costanza è la chiave!" },
    { i: "🧢", t: "Piggy Smoke AI & Profilo", d: "Chiedi motivazione, analisi ora di punta, consigli Garden/Garage all'AI Coach. In Profilo fai login, gestisci piano dati, esporta/importa backup e riapri la Guida Tutorial quando vuoi." }
  ];
  let curT = 0;
  function showTut(idx) {
    setTxt("tutIcon", tutSteps[idx].i);
    setHtml("tutTitle", tutSteps[idx].t);
    setHtml("tutDesc", tutSteps[idx].d);
    setTxt("btnTutNext", idx === tutSteps.length - 1 ? "Inizia!" : "Avanti →");
  }
  onClick("btnTutNext", () => {
    curT++;
    if (curT < tutSteps.length) showTut(curT);
    else { document.getElementById("modalTutorial")?.classList.remove("open"); st.tutorialDone = true; save(); }
  });
  onClick("btnOpenTut", () => { closeD(); curT = 0; showTut(0); document.getElementById("modalTutorial")?.classList.add("open"); });

  function tick() {
    updatePlantDecay();
    updateGardenYield();
    updateHourglassFlow();
    updateRoomChips();
    updateGardenWindAndStorm();
    stepLifecycleSimulationTick();
    checkRealPlantLifecyclePreset();
    if (zenAudioPlaying) {
      st.zenAudioSecToday = Number(st.zenAudioSecToday || 0) + 1;
      const earned = Math.floor(st.zenAudioSecToday / 60), delta = earned - Number(st.zenAudioCreditedMinToday || 0);
      if (delta > 0) {
        st.modeToday.zen = rD2((Number(st.modeToday.zen) || 0) + delta);
        if (st.sessionWeek?.zen) st.sessionWeek.zen.earned = rD2((Number(st.sessionWeek.zen.earned) || 0) + delta);
        if (st.sessionValidatedToday?.zen) creditSessionMinutesNow("zen", delta, "Audio Zen");
        st.zenAudioCreditedMinToday = earned;
        save();
      }
    }
    if (rollover(true) || checkGarageSales(0)) { save(); renderAll(); }
    rPotions();
    if (document.getElementById("view-home")?.classList.contains("active") && (MODE_META[st.activeMode]?.isTime || zenAudioPlaying)) rHome();
    if (document.getElementById("view-garden")?.classList.contains("active")) rGarden();
    if (document.getElementById("view-plan")?.classList.contains("active")) updateSandboxReadoutOnly();
    if (document.getElementById("view-vivaio")?.classList.contains("active")) rVivaio();
    if (document.getElementById("view-magazzino")?.classList.contains("active")) rMagazzino();
    if (document.getElementById("view-daily")?.classList.contains("active")) rDaily();
    if (document.getElementById("view-lighthouse")?.classList.contains("active")) rLighthouse();
    if (document.getElementById("view-body")?.classList.contains("active")) rBody();
    if (document.getElementById("view-global-health")?.classList.contains("active")) rGlobalHealth();
    if (document.getElementById("view-challenge")?.classList.contains("active")) rChallenge();

    const nw = new Date(), nx = new Date(nw.getFullYear(), nw.getMonth(), nw.getDate() + 1, 0, 0, 0);
    const df = Math.max(0, Math.floor((nx - nw) / 1000));
    setTxt("midnightCountdown", `${String(Math.floor(df / 3600)).padStart(2, "0")}:${String(Math.floor((df % 3600) / 60)).padStart(2, "0")}:${df % 60 < 10 ? "0" : ""}${df % 60}`);
  }

  document.body.classList.add("show-mode-bar");
  syncSandboxBtns();
  syncSaldiBtnLabels();
  updateBottomNavState(st.activeTab || "view-home");
  fetchWeather();
  rollover(false);
  checkGarageSales(0);
  renderAll();
  setInterval(tick, 1000);
  if (!st.tutorialDone) {
    curT = 0;
    showTut(0);
    document.getElementById("modalTutorial")?.classList.add("open");
  }
})();
