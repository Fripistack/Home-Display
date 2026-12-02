/*
 * Huispaneel-kaart voor Home Assistant
 * Thema: pantherprint + liquid glass. Eén scherm voor energie, warmte, verlichting en muziek (Music Assistant).
 * Versie: zie HP_VERSIE hieronder.
 */
const HP_VERSIE = "0.3.1";

const HP_STANDAARD = {
  weer: "weather.forecast_thuis",
  prijs: "sensor.frank_current_price",
  energie: {
    pv: "sensor.pv_omvormer_total_pv_power",
    accu_soc: "sensor.pv_omvormer_battery_soc",
    accu_vermogen: "sensor.energy_battery_pv_omvormer_battery_discharge_power_pv_omvormer_battery_charge_power_net_power", // W, positief = laden
    accu_laden_positief: true,
    net: "sensor.kwh_meter_vermogen", // W, positief = afname van het net
    net_afname_positief: true,
    huis: "",                   // W; leeg = berekend uit zon + net - accu
    accu_capaciteit_kwh: 16,
    planner: "sensor.batterij_planner_modus", // Batterij Planner: plan per kwartier (attribuut slots)
    prijs_morgen: "sensor.frank_prices_tomorrow", // optioneel: prijzen van morgen (attribuut prices)
  },
  warmte: {
    thermostaat: "climate.thermostaat_t6_thermostat",
    wp_aan: "switch.technische_ruimte_warmtepomp_warmtepomp_aan",
    bediening: "switch.technische_ruimte_warmtepomp_bediening_toestaan",
    compressor: "binary_sensor.technische_ruimte_warmtepomp_22_compressor",
    circulatiepomp: "binary_sensor.technische_ruimte_warmtepomp_23_circulation_pump",
    ventilator: "binary_sensor.technische_ruimte_warmtepomp_24_fan_motor",
    verbinding: "binary_sensor.technische_ruimte_warmtepomp_verbinding_warmtepomp",
    setpoint: "number.technische_ruimte_warmtepomp_50_setpoint_heating",
    debiet: "sensor.technische_ruimte_warmtepomp_08_water_flow_rate",
    status: "sensor.wp_status",          // optioneel (package): toont "Pendelt"
    starts: "sensor.wp_starts_vandaag",  // optioneel (package)
    energie_vandaag: "sensor.wp_energie_vandaag", // optioneel (package)
    cop: "sensor.technische_ruimte_warmtepomp_42_cop",
    vermogen: "sensor.meterkast_kwh_meter_wp_vermogen",
    warmte: "sensor.technische_ruimte_warmtepomp_43_heat_output",
    aanvoer: "sensor.technische_ruimte_warmtepomp_02_outlet_water_temperature",
    retour: "sensor.technische_ruimte_warmtepomp_01_inlet_water_temperature",
    buiten: "sensor.technische_ruimte_warmtepomp_03_ambient_temperature",
    frequentie: "sensor.technische_ruimte_warmtepomp_13_compressor_running_frequency",
    stooklijn: "number.technische_ruimte_warmtepomp_53_heating_curve_factor",
    weerafhankelijk: "switch.technische_ruimte_warmtepomp_59_weather_compensation",
    doel_min: 20,                 // ondergrens watertemperatuur volgens stooklijn
    doel_max: 55,                 // bovengrens
  },
  verlichting: null,            // null = automatisch alle lampen; of lijst entity-id's / {entity, naam}
  muziek: {
    spelers: null,              // null = automatisch alle Music Assistant-spelers
    standaard: "",              // speler die getoond wordt als er niets speelt
    config_entry_id: "",        // leeg = automatisch opzoeken
    gebruikers: null,           // null = automatisch alle Spotify-accounts; of [{naam, spotify: media_player.spotify_x}]
  },
};

const HP_CSS = `
:host{
  --bg:#140d07;--ink:#fff8ee;--ink-soft:rgba(255,244,226,.74);--ink-faint:rgba(255,244,226,.5);
  --gold:#f2c46d;--gold-deep:#d99a3a;--glass:rgba(255,246,232,.10);--glass-hi:rgba(255,246,232,.20);
  --edge:rgba(255,240,215,.30);--good:#9fe0a6;--warn:#ffcf6b;--bad:#ff8a7a;
  --fd:"Bricolage Grotesque","Segoe UI",system-ui,sans-serif;--fb:"Manrope","Segoe UI",system-ui,sans-serif;
  display:block;position:relative;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--fb);font-size:15px;
  min-height:var(--hp-hoogte,calc(100vh - var(--header-height,56px)));border-radius:var(--ha-card-border-radius,0);
}
*{box-sizing:border-box}
canvas.fur{position:absolute;inset:-6%;width:112%;height:112%;z-index:0;animation:drift 60s ease-in-out infinite alternate}
@keyframes drift{from{transform:translate(0,0) scale(1)}to{transform:translate(-2%,-1.5%) scale(1.03)}}
.shade{position:absolute;inset:0;z-index:1;background:radial-gradient(120% 90% at 20% 10%,rgba(20,12,6,.25),rgba(12,7,3,.72) 70%),linear-gradient(180deg,rgba(10,6,3,.15),rgba(10,6,3,.55))}
.app{position:relative;z-index:2;min-height:inherit;display:flex;flex-direction:column;gap:14px;padding:14px max(16px,env(safe-area-inset-right,0px)) 22px max(16px,env(safe-area-inset-left,0px));max-width:1400px;margin:0 auto}
.glass{position:relative;background:linear-gradient(140deg,var(--glass-hi),var(--glass) 45%,rgba(255,246,232,.05));-webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);border:1px solid var(--edge);border-radius:28px;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -12px 30px rgba(255,220,170,.05),0 22px 50px rgba(0,0,0,.38);overflow:hidden}
.glass::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(80% 50% at 15% 0%,rgba(255,255,255,.28),transparent 60%),radial-gradient(60% 40% at 100% 100%,rgba(242,196,109,.14),transparent 70%)}
.glass>*{position:relative}
button{font:inherit;color:inherit}
.tile{cursor:pointer;padding:16px 18px;display:flex;flex-direction:column;gap:10px;min-width:0;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.tile:active{transform:scale(.99)}
:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 18px}
.clock{font-family:var(--fd);font-weight:800;font-size:44px;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums}
.date{color:var(--ink-soft);font-size:14px;margin-top:4px}
.pills{display:flex;gap:10px;flex-wrap:wrap}
.pill{display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:rgba(255,246,232,.10);border:1px solid rgba(255,240,215,.22);font-weight:600;font-size:14px;white-space:nowrap}
.dot{width:9px;height:9px;border-radius:50%;background:currentColor;box-shadow:0 0 10px currentColor}
.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:auto auto auto;gap:14px;align-content:start}
.t-energy{grid-column:1/8;grid-row:1/3}.t-heat{grid-column:8/13}.t-music{grid-column:8/13}.t-light{grid-column:1/13}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.label{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.more{font-size:13px;color:var(--ink-faint)}
.big{font-family:var(--fd);font-weight:800;font-size:40px;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums}
.big small{font-size:.45em;font-weight:600;color:var(--ink-soft);margin-left:4px}
.row{display:flex;gap:18px;flex-wrap:wrap}
.stat{display:flex;flex-direction:column;gap:3px;min-width:0}
.stat b{font-family:var(--fd);font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}
.stat span{font-size:12px;color:var(--ink-soft)}
.flow{flex:1;min-height:0;display:flex;align-items:center}.flow svg{width:100%;max-height:340px;display:block}
.vooruit{margin-top:auto}.vooruit svg{width:100%;height:auto;display:block}.vooruit text{fill:rgba(255,244,226,.6);font-size:11px}
.ring{fill:rgba(255,246,232,.12);stroke:rgba(255,240,215,.45);stroke-width:1.2}
.node text{fill:var(--ink);font-family:var(--fb)}
.wire{fill:none;stroke:rgba(255,240,215,.18);stroke-width:3}
.pulse{fill:none;stroke:var(--gold);stroke-width:3;stroke-linecap:round;stroke-dasharray:4 14;animation:run var(--sp,1.6s) linear infinite}
.pulse.rev{animation-name:runrev}.pulse.off{display:none}
@keyframes run{to{stroke-dashoffset:-36}}@keyframes runrev{to{stroke-dashoffset:36}}
.thermo{display:flex;align-items:center;gap:16px}
.round{width:48px;height:48px;border-radius:50%;border:1px solid var(--edge);background:rgba(255,246,232,.12);font-size:22px;font-weight:600;display:grid;place-items:center;cursor:pointer;flex:none;padding:0}
.round:active{background:rgba(242,196,109,.3)}
.play{width:56px;height:56px;background:linear-gradient(140deg,var(--gold),var(--gold-deep));color:#2a1606;border:none}
.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(159,224,166,.16);color:var(--good);border:1px solid rgba(159,224,166,.35);white-space:nowrap}
.chip.off{background:rgba(255,246,232,.08);color:var(--ink-faint);border-color:rgba(255,240,215,.2)}
.chip.idle{background:rgba(242,196,109,.14);color:var(--gold);border-color:rgba(242,196,109,.35)}
.np{display:flex;gap:16px;align-items:center;min-width:0}
.cover{width:84px;height:84px;flex:none;border-radius:18px;background:conic-gradient(from 210deg at 30% 30%,#f2c46d,#c2562f,#3b1d0c,#f2c46d) center/cover;box-shadow:0 10px 24px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.4)}
.np-txt{min-width:0}
.np-title{font-family:var(--fd);font-size:21px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.np-sub{color:var(--ink-soft);font-size:13px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctrls{display:flex;align-items:center;gap:12px}
input[type=range]{-webkit-appearance:none;appearance:none;flex:1;height:8px;border-radius:999px;background:linear-gradient(90deg,var(--gold) var(--v,40%),rgba(255,246,232,.16) var(--v,40%));min-width:60px;margin:0}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:50%;background:#fff8ee;box-shadow:0 2px 8px rgba(0,0,0,.4)}
input[type=range]::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:#fff8ee;border:none}
.lights{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.lamp{display:flex;align-items:center;gap:10px;padding:13px 14px;border-radius:18px;border:1px solid rgba(255,240,215,.2);background:rgba(255,246,232,.07);color:var(--ink-soft);font-weight:600;cursor:pointer;text-align:left;min-width:0;transition:background .25s,color .25s}
.lamp span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lamp i{width:14px;height:14px;border-radius:50%;background:rgba(255,246,232,.25);flex:none}
.lamp.on{background:linear-gradient(140deg,rgba(242,196,109,.38),rgba(217,154,58,.18));color:var(--ink);border-color:rgba(242,196,109,.6);box-shadow:0 0 24px rgba(242,196,109,.2)}
.lamp.on i{background:var(--gold);box-shadow:0 0 12px var(--gold)}
.lamp.all{justify-content:center;color:var(--ink)}
.lamp.confirm{background:rgba(255,138,122,.25);border-color:rgba(255,138,122,.6)}
.sheet-wrap{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,5,2,.35);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .3s}
.sheet-wrap.open{opacity:1;pointer-events:auto}
.sheet{width:min(1180px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;margin-bottom:12px;padding:18px 18px 22px;transform:translateY(40px) scale(.98);transition:transform .45s cubic-bezier(.2,.9,.2,1);background:linear-gradient(140deg,rgba(60,38,18,.6),rgba(30,18,8,.6))}
.sheet-wrap.open .sheet{transform:none}
.sheet-head{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.sheet-head h2{font-family:var(--fd);font-weight:800;font-size:32px;margin:0;letter-spacing:-.02em}
.back{height:48px;padding:0 18px;border-radius:999px;border:1px solid var(--edge);background:rgba(255,246,232,.12);font-weight:700;cursor:pointer}
.panes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px}
.pane{padding:14px 16px;border-radius:20px;background:rgba(255,246,232,.07);border:1px solid rgba(255,240,215,.18);display:flex;flex-direction:column;gap:12px;min-width:0}
.pane.wide{grid-column:1/-1}
.pane h3{margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.kv{display:grid;grid-template-columns:1fr auto;gap:8px 16px;font-variant-numeric:tabular-nums}
.kv span{color:var(--ink-soft)}.kv b{font-weight:700;text-align:right}
.chart{width:100%;height:auto;max-height:240px;display:block}
.chart text{fill:var(--ink-faint);font-size:13px;font-family:var(--fb)}
.list{display:flex;flex-direction:column;gap:8px;max-height:360px;overflow:auto}
.item{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,240,215,.18);background:rgba(255,246,232,.06);font-weight:600;cursor:pointer;text-align:left;min-width:0}
.item img,.item .ph{width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none;background:linear-gradient(140deg,var(--gold-deep),#3b1d0c)}
.item .t{min-width:0;flex:1}.item .t div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item small{color:var(--ink-faint);font-weight:500}
.dim{display:grid;grid-template-columns:minmax(120px,170px) 1fr 52px;align-items:center;gap:12px}
.spk{display:grid;grid-template-columns:minmax(120px,170px) 1fr 52px 44px;align-items:center;gap:10px}
.mini{height:40px;border-radius:12px;border:1px solid var(--edge);background:rgba(255,246,232,.1);cursor:pointer;font-size:16px}
.tabs{display:flex;gap:8px;flex-wrap:wrap}
.tab{padding:9px 14px;border-radius:999px;border:1px solid rgba(255,240,215,.22);background:rgba(255,246,232,.06);font-weight:700;cursor:pointer}
.tab.sel{background:rgba(242,196,109,.25);border-color:rgba(242,196,109,.7)}
.search{display:flex;gap:8px}
.search input{flex:1;min-width:0;height:46px;border-radius:14px;border:1px solid var(--edge);background:rgba(0,0,0,.25);color:var(--ink);font:inherit;padding:0 14px}
.lock{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:14px;background:rgba(255,246,232,.06);border:1px solid rgba(255,240,215,.2);font-size:14px}
.switch{width:56px;height:32px;border-radius:999px;border:1px solid var(--edge);background:rgba(255,246,232,.14);position:relative;cursor:pointer;flex:none;padding:0}
.switch::after{content:"";position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;background:#fff8ee;transition:transform .25s}
.switch.on{background:var(--gold-deep)}.switch.on::after{transform:translateX(24px)}
.switch.confirm{background:rgba(255,138,122,.5)}
.note{color:var(--ink-faint);font-size:12px}
.bars{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:10px}
.bar{position:relative;height:58px;border-radius:18px;overflow:hidden;border:1px solid rgba(255,240,215,.22);background:rgba(255,246,232,.07);touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:0 16px;font-weight:700}
.bar .fill{position:absolute;inset:0 auto 0 0;width:var(--p,0%);background:linear-gradient(90deg,rgba(217,154,58,.55),rgba(242,196,109,.75));transition:width .15s}
.bar.uit .fill{background:rgba(255,246,232,.10)}
.bar.sleept .fill{transition:none}
.bar>span,.bar>b,.bar>i{position:relative}
.bar>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bar>b{font-variant-numeric:tabular-nums}
.bar>i{width:14px;height:14px;border-radius:50%;background:rgba(255,246,232,.3);flex:none}
.bar.aan>i{background:#fff8ee;box-shadow:0 0 10px var(--gold)}
.bar.lid{border-color:rgba(242,196,109,.7)}
.hint{color:var(--ink-faint);font-size:12px}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--ink-soft)}
.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.wp{width:100%;display:block}.wp.klein{max-height:200px}.wp.groot{max-height:440px}
.wp text{font-family:var(--fb);fill:var(--ink)}
.wp .zacht{fill:var(--ink-faint)}
.wp .spin{animation:spin var(--d,1.2s) linear infinite;transform-origin:0 0}
.wp .stil{animation-play-state:paused}
.wp .str{stroke-dasharray:5 9;animation:run .9s linear infinite}
.wp .bub{animation:bubble 3s ease-in infinite}
.wp .led{animation:led 1.6s ease-in-out infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes bubble{0%{transform:translateY(0);opacity:0}20%{opacity:.8}100%{transform:translateY(-60px);opacity:0}}
@keyframes led{50%{opacity:.35}}
.mis{color:var(--warn);font-size:12px;line-height:1.4}
.toast{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;padding:12px 18px;border-radius:14px;background:rgba(40,20,10,.92);border:1px solid rgba(255,138,122,.5);color:var(--ink);font-weight:600;max-width:90%;display:none}
.toast.show{display:block}
@media (max-width:900px){.grid{grid-template-rows:none}.t-energy,.t-heat,.t-music,.t-light{grid-column:1/-1;grid-row:auto}.clock{font-size:36px}}
@media (prefers-reduced-motion:reduce){canvas.fur,.pulse,.wp .spin,.wp .str,.wp .bub,.wp .led{animation:none}.sheet,.sheet-wrap,.tile{transition:none}}
`;

// Negatieve animation-delay op basis van de klok: animaties lopen naadloos door als de kaart opnieuw tekent.
const fase = (duur, extra = 0) => `animation-delay:-${(((Date.now() / 1000) + extra) % duur).toFixed(2)}s;`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl = (v, d = 0) => (v == null || isNaN(v) ? "–" : Number(v).toLocaleString("nl-NL", { minimumFractionDigits: d, maximumFractionDigits: d }));
const merge = (a, b) => {
  const o = { ...a };
  for (const k of Object.keys(b || {})) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" ? merge(a[k], b[k]) : b[k];
  return o;
};

class HuispaneelCard extends HTMLElement {
  constructor() {
    super();
    this._open = null;
    this._busyUntil = 0;
    this._confirm = null;
    this._muziekTab = "radio";
    this._muziekItems = {};
    this._radioModus = false;
    this._historie = null;
    this._pendingTemp = null;
  }

  static getStubConfig() { return {}; }
  getCardSize() { return 12; }

  setConfig(config) {
    this._cfg = merge(HP_STANDAARD, config || {});
    this._orig = null; this._losT = 0;
    if (this._cfg.hoogte) this.style.setProperty("--hp-hoogte", this._cfg.hoogte);
  }

  set hass(hass) {
    this._hass = hass;
    this._loslaan();
    if (!this._regGeladen && hass.connection) {
      this._regGeladen = true;
      hass.callWS({ type: "config/entity_registry/list_for_display" }).then((r) => {
        this._platform = {};
        for (const e of r?.entities || []) this._platform[e.ei] = e.pl;
        this._render();
      }).catch(() => {});
    }
    if (!this.shadowRoot) this._bouw();
    const now = Date.now();
    if (now < this._busyUntil) return;
    if (!this._timer) {
      const wacht = Math.max(0, 800 - (now - (this._last || 0)));
      this._timer = setTimeout(() => { this._timer = null; this._last = Date.now(); this._render(); }, wacht);
    }
  }

  connectedCallback() {
    this._klok = setInterval(() => this._tik(), 10000);
  }
  disconnectedCallback() { clearInterval(this._klok); }

  /* ---------- opbouw ---------- */
  _bouw() {
    const r = this.attachShadow({ mode: "open" });
    if (!document.getElementById("hp-fonts")) {
      const l = document.createElement("link");
      l.id = "hp-fonts"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Manrope:wght@400;500;600;700&display=swap";
      document.head.appendChild(l);
    }
    r.innerHTML = `<style>${HP_CSS}</style><canvas class="fur" aria-hidden="true"></canvas><div class="shade"></div>
      <div class="app" id="app"></div>
      <div class="sheet-wrap" id="wrap"><div class="sheet glass" role="dialog" aria-modal="true">
        <div class="sheet-head"><button class="back" data-act="sluit">‹ Terug</button><h2 id="stitel"></h2></div><div id="sbody"></div></div></div>
      <div class="toast" id="toast"></div>`;
    this._fur();
    new ResizeObserver(() => { clearTimeout(this._rz); this._rz = setTimeout(() => this._fur(), 300); }).observe(this);
    r.addEventListener("click", (e) => this._klik(e));
    r.addEventListener("input", (e) => this._invoer(e));
    r.addEventListener("change", (e) => this._wijzig(e));
    r.addEventListener("pointerdown", (e) => {
      if (e.composedPath()[0]?.matches?.("input[type=range]")) { this._drag = true; this._busyUntil = Date.now() + 60000; }
      const bar = e.composedPath().find((el) => el.dataset?.bar);
      if (bar) this._balkStart(e, bar);
    });
    r.addEventListener("pointermove", (e) => this._balkBeweeg(e));
    r.addEventListener("pointerup", (e) => this._balkEinde(e));
    r.addEventListener("pointercancel", () => { if (this._balk) { this._balk.el.classList.remove("sleept"); this._balk = null; this._busyUntil = Date.now() + 500; } });

    r.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this._sluit();
      if (e.key === "Enter" && e.target.id === "zoek") this._zoek();
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-open]") && e.target === e.composedPath()[0]) { e.preventDefault(); this._openDetail(e.target.dataset.open); }
    });
  }

  _fur() {
    const c = this.shadowRoot.querySelector("canvas.fur");
    const w = (c.width = Math.max(400, Math.round(this.clientWidth * 1.12)));
    const h = (c.height = Math.max(400, Math.round(this.clientHeight * 1.12)));
    const x = c.getContext("2d");
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#c98b3e"); g.addColorStop(0.5, "#b06d2a"); g.addColorStop(1, "#8a531f");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const step = 78;
    for (let gy = -step; gy < h + step; gy += step * 0.82) {
      for (let gx = -step; gx < w + step; gx += step) {
        const cx = gx + (Math.round(gy / step) % 2 ? step / 2 : 0) + (rnd() - 0.5) * 34, cy = gy + (rnd() - 0.5) * 30, R = 20 + rnd() * 12;
        x.fillStyle = "rgba(110,62,20,.55)"; x.beginPath(); x.ellipse(cx, cy, R * 0.72, R * 0.58, rnd() * 3, 0, 7); x.fill();
        const n = 4 + Math.floor(rnd() * 3); let a = rnd() * 6.28;
        x.fillStyle = "#1b120a";
        for (let i = 0; i < n; i++) {
          const span = (6.28 / n) * (0.55 + rnd() * 0.3), r1 = R * (0.95 + rnd() * 0.15);
          x.beginPath();
          for (let t = 0; t <= 1.001; t += 0.1) { const an = a + span * t, rr = r1 + Math.sin(t * 3.14) * R * 0.22; x.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * 0.82); }
          for (let t = 1; t >= -0.001; t -= 0.1) { const an = a + span * t, rr = r1 - Math.sin(t * 3.14) * R * 0.2 - R * 0.18; x.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * 0.82); }
          x.closePath(); x.fill(); a += 6.28 / n;
        }
        if (rnd() < 0.6) { x.beginPath(); x.arc(cx + (rnd() - 0.5) * step, cy + (rnd() - 0.5) * step * 0.6, 3 + rnd() * 4, 0, 7); x.fill(); }
      }
    }
  }

  /* ---------- entiteiten zoeken ---------- */
  // Warmtepomp-entiteiten van ESPHome kunnen een ander voorvoegsel hebben (bijv. wp_tuyapoort_ i.p.v. warmtepomp_).
  // Vindt de kaart een id niet, dan zoekt hij een entiteit in hetzelfde domein met hetzelfde achterstuk.
  _loslaan() {
    if (Date.now() - (this._losT || 0) < 30000) return;
    this._losT = Date.now();
    const w = this._cfg.warmte, st = this._hass.states;
    this._orig ??= { ...w };
    for (const k of Object.keys(this._orig)) {
      const id = this._orig[k];
      if (typeof id !== "string" || !id.includes(".") || st[id]) { w[k] = id; continue; }
      const [dom, obj] = id.split(".");
      const delen = obj.split("_");
      let gevonden = null;
      for (let n = 1; n < delen.length && !gevonden; n++) {
        const staart = "_" + delen.slice(n).join("_");
        if (staart.length < 6) break;
        const kand = Object.keys(st).filter((e) => e.startsWith(dom + ".") && e.endsWith(staart));
        if (kand.length === 1) gevonden = kand[0];
      }
      w[k] = gevonden || id;
    }
  }
  _ontbreekt(ids) {
    const mis = ids.filter((id) => id && typeof id === "string" && !this._st(id));
    return mis.length ? `<div class="mis">Niet gevonden: ${mis.map(esc).join(", ")}</div>` : "";
  }

  /* ---------- helpers ---------- */
  _st(id) { return id ? this._hass?.states?.[id] : undefined; }
  _num(id) { const s = this._st(id); if (!s) return null; const v = parseFloat(s.state); return isNaN(v) ? null : v; }
  _watt(id) {
    const s = this._st(id); const v = this._num(id); if (v == null) return null;
    const u = (s.attributes.unit_of_measurement || "").toLowerCase();
    return u === "kw" ? v * 1000 : u === "mw" ? v * 1e6 : v;
  }
  _fmtW(v) { if (v == null) return "–"; return Math.abs(v) >= 1000 ? nl(v / 1000, 2) + " kW" : nl(v) + " W"; }
  _naam(id) { const s = this._st(id); return s?.attributes?.friendly_name || id; }
  _aan(id) { const s = this._st(id); return s && ["on", "playing", "heat", "open"].includes(s.state); }
  async _svc(domain, service, data = {}, target) {
    try { await this._hass.callService(domain, service, data, target); }
    catch (e) { this._toast(`${domain}.${service} lukte niet: ${e.message || e}`); throw e; }
  }
  async _svcResp(domain, service, data) {
    const r = await this._hass.connection.sendMessagePromise({ type: "call_service", domain, service, service_data: data, return_response: true });
    return r?.response;
  }
  _toast(t) {
    const el = this.shadowRoot.getElementById("toast"); el.textContent = t; el.classList.add("show");
    clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove("show"), 5000);
  }
  _tik() {
    const d = new Date(), r = this.shadowRoot; if (!r) return;
    const k = r.getElementById("klok"), dt = r.getElementById("datum");
    if (k) k.textContent = d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
    if (dt) dt.textContent = d.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" });
  }

  /* ---------- gegevens ---------- */
  _energie() {
    const c = this._cfg.energie;
    const pv = Math.max(0, this._watt(c.pv) ?? 0);
    let accu = this._watt(c.accu_vermogen); if (accu != null && !c.accu_laden_positief) accu = -accu;
    let net = this._watt(c.net); if (net != null && !c.net_afname_positief) net = -net;
    let huis = this._watt(c.huis);
    if (huis == null && net != null) huis = Math.max(0, pv + net - (accu ?? 0));
    const wp = this._watt(this._cfg.warmte.vermogen);
    return { pv, accu, net, huis, wp, soc: this._num(c.accu_soc) };
  }
  _prijzen() {
    const out = this._prijsLijst(); if (!out.length) return [];
    const vandaag = new Date(); vandaag.setHours(0, 0, 0, 0); const morgen = new Date(vandaag.getTime() + 864e5);
    const dag = out.filter((p) => p.t >= vandaag && p.t < morgen);
    return dag.length ? dag : out;
  }
  _prijsLijst() {
    const s = this._st(this._cfg.prijs); if (!s) return [];
    const a = s.attributes;
    return this._prijsUit(s);
  }
  _prijsUit(s) {
    const a = s?.attributes || {};
    for (const key of ["prices", "prices_today", "today_prices", "raw_today", "forecast", "prices_today_full"]) {
      const arr = a[key]; if (!Array.isArray(arr) || !arr.length) continue;
      const out = arr.map((p) => {
        const van = p.from || p.start || p.start_time || p.time || p.datetime;
        const v = p.total_price_eur_kwh ?? p.price ?? p.value ?? p.total ?? p.price_ct;
        return van != null && v != null ? { t: new Date(van), v: +v } : null;
      }).filter((p) => p && !isNaN(p.t));
      if (out.length) return out.sort((a, b) => a.t - b.t);
    }
    return [];
  }
  _plan() {
    // Batterij Planner: slots = [start_ms, code, soc_%, afnameprijs, terugleverprijs, pv_W, verbruik_W, vermogen_%]
    const sl = this._st(this._cfg.energie.planner)?.attributes?.slots;
    if (!Array.isArray(sl)) return [];
    return sl.filter((x) => Array.isArray(x) && x.length >= 4).map((x) => ({ t: +x[0], e: +x[0] + 9e5, code: x[1], soc: x[2], v: x[3], pv: x[5], ld: x[6] }));
  }
  _prijsNiveau(nu) {
    if (nu == null) return { tekst: "", kleur: "var(--ink-faint)" };
    const p = this._prijzen().map((x) => x.v);
    let laag = 0.15, hoog = 0.27;
    if (p.length > 4) { const s = [...p].sort((a, b) => a - b); laag = s[Math.floor(s.length / 3)]; hoog = s[Math.floor((2 * s.length) / 3)]; }
    return nu <= laag ? { tekst: "goedkoop", kleur: "var(--good)" } : nu >= hoog ? { tekst: "duur", kleur: "var(--bad)" } : { tekst: "normaal", kleur: "var(--warn)" };
  }
  _lampen() {
    let l = this._cfg.verlichting;
    if (!Array.isArray(l)) {
      const ents = this._hass.entities || {};
      l = Object.keys(this._hass.states).filter((id) => id.startsWith("light.") && !ents[id]?.hidden && !ents[id]?.entity_category).sort();
    }
    return l.map((x) => (typeof x === "string" ? { entity: x } : x)).filter((x) => this._st(x.entity))
      .map((x) => ({ ...x, naam: x.naam || this._naam(x.entity) }));
  }
  _spelers() {
    let l = this._cfg.muziek.spelers;
    if (!Array.isArray(l)) {
      const ents = this._hass.entities || {};
      const pl = (id) => ents[id]?.platform || this._platform?.[id];
      const isMA = (id) => { const a = this._hass.states[id].attributes; return pl(id) === "music_assistant" || a.mass_player_type != null || a.mass_player_id != null || a.app_id === "music_assistant"; };
      l = Object.keys(this._hass.states).filter((id) => id.startsWith("media_player.") && !ents[id]?.hidden && isMA(id));
    }
    return l.filter((id) => this._st(id));
  }
  _actief() {
    const sp = this._spelers(); if (!sp.length) return null;
    const speelt = sp.find((id) => this._st(id).state === "playing");
    if (speelt) return this._leider(speelt);
    const pauze = sp.find((id) => this._st(id).state === "paused");
    if (pauze) return this._leider(pauze);
    return this._cfg.muziek.standaard && sp.includes(this._cfg.muziek.standaard) ? this._cfg.muziek.standaard : sp[0];
  }
  _leider(id) { const g = this._st(id)?.attributes?.group_members; return Array.isArray(g) && g.length && this._st(g[0]) ? g[0] : id; }
  _groep(leider) { const g = this._st(leider)?.attributes?.group_members; return Array.isArray(g) && g.length ? g : [leider]; }
  async _maEntry() {
    if (this._cfg.muziek.config_entry_id) return this._cfg.muziek.config_entry_id;
    if (this._maId) return this._maId;
    const sp = this._spelers()[0]; if (!sp) throw new Error("geen Music Assistant-speler gevonden");
    const r = await this._hass.callWS({ type: "config/entity_registry/get", entity_id: sp });
    this._maId = r.config_entry_id; return this._maId;
  }

  /* ---------- tekenen ---------- */
  _render() {
    if (!this._hass || !this.shadowRoot) return;
    const app = this.shadowRoot.getElementById("app");
    app.innerHTML = this._top() + `<section class="grid">${this._tEnergie()}${this._tWarmte()}${this._tMuziek()}${this._tLicht()}</section>`;
    this._tik();
    if (this._open) this._tekenDetail();
  }

  _top() {
    const w = this._st(this._cfg.weer);
    const temp = w?.attributes?.temperature;
    const prijs = this._num(this._cfg.prijs);
    const niv = this._prijsNiveau(prijs);
    const soc = this._num(this._cfg.energie.accu_soc);
    return `<header class="top glass"><div><div class="clock" id="klok"></div><div class="date" id="datum"></div></div>
      <div class="pills">
        ${w ? `<span class="pill">${esc(this._weerWoord(w.state))} · ${nl(temp, 1)} °C</span>` : ""}
        ${prijs != null ? `<span class="pill" style="color:${niv.kleur}"><span class="dot"></span><span style="color:var(--ink)">Stroom € ${nl(prijs, 2)} · ${niv.tekst}</span></span>` : ""}
        ${soc != null ? `<span class="pill">Accu ${nl(soc)}%</span>` : ""}
      </div></header>`;
  }
  _weerWoord(s) {
    return ({ "clear-night": "Helder", cloudy: "Bewolkt", fog: "Mist", hail: "Hagel", lightning: "Onweer", "lightning-rainy": "Onweer", partlycloudy: "Half bewolkt", pouring: "Hoosbui", rainy: "Regen", snowy: "Sneeuw", "snowy-rainy": "Natte sneeuw", sunny: "Zonnig", windy: "Wind", "windy-variant": "Wind", exceptional: "Bijzonder" })[s] || s;
  }

  _tEnergie() {
    const e = this._energie(), c = this._cfg.energie;
    const lijn = (w, omgekeerd) => {
      if (w == null || Math.abs(w) < 20) return 'class="pulse off"';
      const sp = Math.max(0.5, 2.8 - Math.min(Math.abs(w), 4000) / 1800);
      const d = +(Math.round(sp * 4) / 4).toFixed(2);
      return `class="pulse ${(w < 0) !== !!omgekeerd ? "rev" : ""}" style="--sp:${d}s;${fase(d)}"`;
    };
    const W = (v) => this._fmtW(v == null ? null : Math.abs(v));
    const accuTekst = e.accu == null ? "" : e.accu > 20 ? "laadt " + W(e.accu) : e.accu < -20 ? "levert " + W(e.accu) : "rust";
    const netTekst = e.net == null ? "" : e.net > 20 ? "afname " + W(e.net) : e.net < -20 ? "terug " + W(e.net) : "in balans";
    const heeftWp = e.wp != null;
    const huisExcl = e.huis == null ? null : heeftWp ? Math.max(0, e.huis - e.wp) : e.huis;
    const socKleur = e.soc == null ? "#fff8ee" : e.soc < 20 ? "#ff8a7a" : e.soc < 50 ? "#ffcf6b" : "#9fe0a6";
    const socH = e.soc == null ? 0 : Math.max(2, (e.soc / 100) * 28);
    const label = (naam, waarde) => `<text y="54" text-anchor="middle" font-size="17" font-weight="800">${naam}</text>
      <text y="74" text-anchor="middle" font-size="15" class="zw">${waarde}</text>`;
    return `<div class="tile glass t-energy" data-open="energie" role="button" tabindex="0">
      <div class="head"><span class="label">Energie</span><span class="more">Plan en prijzen ›</span></div>
      ${this._ontbreekt([c.pv, c.accu_soc, c.accu_vermogen, c.net, c.huis])}
      <div class="flow"><svg viewBox="0 0 560 ${heeftWp ? 372 : 270}" role="img" aria-label="Stroomschema">
        <style>.zw{fill:rgba(255,244,226,.74)}</style>
        <path class="wire" d="M280 92 L280 158"/><path class="wire" d="M116 192 L246 192"/><path class="wire" d="M314 192 L444 192"/>
        ${heeftWp ? `<path class="wire" d="M280 226 L280 268"/>` : ""}
        <path ${lijn(e.pv)} d="M280 92 L280 158"/>
        <path ${lijn(e.accu == null ? null : -e.accu)} d="M116 192 L246 192"/>
        <path ${lijn(e.net)} d="M444 192 L314 192"/>
        ${heeftWp ? `<path ${lijn(e.wp)} d="M280 226 L280 268"/>` : ""}
        <g class="node" transform="translate(280 52)"><circle class="ring" r="34"/><circle r="12" fill="#f2c46d"/>
          <g stroke="#f2c46d" stroke-width="3" stroke-linecap="round"><path d="M0 -22v-6M0 22v6M-22 0h-6M22 0h6M16 -16l4 -4M-16 16l-4 4M16 16l4 4M-16 -16l-4 -4"/></g>
          <text x="48" y="-4" font-size="17" font-weight="800">Zon</text><text x="48" y="14" font-size="15" class="zw">${W(e.pv)}</text></g>
        <g class="node" transform="translate(82 192)"><circle class="ring" r="34"/>
          <rect x="-12" y="-18" width="24" height="34" rx="5" fill="none" stroke="#fff8ee" stroke-width="2.5"/>
          <rect x="-8" y="${12 - socH}" width="16" height="${socH}" rx="2" fill="${socKleur}"/>
          ${label("Accu " + (e.soc == null ? "" : nl(e.soc) + "%"), accuTekst)}</g>
        <g class="node" transform="translate(280 192)"><circle class="ring" r="34"/>
          <path d="M-15 4 L0 -12 L15 4 V16 H-15 Z" fill="none" stroke="#fff8ee" stroke-width="2.5" stroke-linejoin="round"/>
          <text x="14" y="-58" font-size="17" font-weight="800">Huis</text><text x="14" y="-40" font-size="15" class="zw">${W(huisExcl)}${heeftWp ? " excl. WP" : ""}</text></g>
        <g class="node" transform="translate(478 192)"><circle class="ring" r="34"/>
          <path d="M0 -18 L-10 16 M0 -18 L10 16 M-13 -6 H13 M-11 4 H11" fill="none" stroke="#fff8ee" stroke-width="2.5" stroke-linecap="round"/>
          ${label("Net", netTekst)}</g>
        ${heeftWp ? `<g class="node" transform="translate(280 302)"><circle class="ring" r="34"/>
          <rect x="-17" y="-13" width="34" height="26" rx="5" fill="none" stroke="#fff8ee" stroke-width="2.5"/>
          <circle cx="-3" cy="0" r="8" fill="none" stroke="#f2c46d" stroke-width="2"/><path d="M10 -7 h4 M10 -2 h4 M10 3 h4" stroke="#fff8ee" stroke-width="2"/>
          <text x="44" y="-6" font-size="17" font-weight="800">Warmtepomp</text><text x="44" y="12" font-size="15" class="zw">${W(e.wp)}</text></g>` : ""}
      </svg></div>${this._miniPlan()}</div>`;
  }
  _miniPlan() {
    // compacte vooruitblik: komende 12 uur prijs (kleur = planner-modus) en geplande accu
    const nu = Date.now(), eind = nu + 12 * 36e5;
    const pr = this._toekomstPrijzen().filter((q) => q.e > nu && q.t < eind).map((q) => ({ ...q, t: Math.max(q.t, nu), e: Math.min(q.e, eind) }));
    if (!pr.length) return "";
    const W = 560, H = 92, p = 6, x = (t) => p + ((t - nu) / (eind - nu)) * (W - 2 * p);
    const max = Math.max(...pr.map((q) => q.v), 0.05), min = Math.min(0, ...pr.map((q) => q.v));
    const y = (v) => H - 18 - ((v - min) / (max - min)) * (H - 30);
    const s2 = pr.map((q) => q.v).sort((a, b) => a - b), laag = s2[Math.floor(s2.length / 3)], hoog = s2[Math.floor((2 * s2.length) / 3)];
    const mk = { L: "#9fe0a6", O: "#ff8a7a", V: "#f2a54a" };
    const bars = pr.map((q) => {
      const kl = q.code ? mk[q.code] || "#c9a56a" : q.v <= laag ? "#9fe0a6" : q.v >= hoog ? "#ff8a7a" : "#f2c46d";
      const y0 = y(Math.max(0, q.v)), y1 = y(Math.min(0, q.v));
      return `<rect x="${(x(q.t) + 0.4).toFixed(1)}" y="${y0.toFixed(1)}" width="${Math.max(0.8, x(q.e) - x(q.t) - 0.8).toFixed(1)}" height="${Math.max(1, y1 - y0).toFixed(1)}" fill="${kl}" opacity=".75"/>`;
    }).join("");
    const ys = (v) => H - 18 - (v / 100) * (H - 30);
    const plan = this._plan().filter((q) => q.e > nu && q.e <= eind).map((q) => ({ t: q.e, v: q.soc }));
    const soc = this._num(this._cfg.energie.accu_soc);
    if (plan.length && soc != null) plan.unshift({ t: nu, v: soc });
    const lijn = plan.length ? `<path d="${plan.map((q, i) => (i ? "L" : "M") + x(q.t).toFixed(1) + " " + ys(q.v).toFixed(1)).join(" ")}" fill="none" stroke="#fff8ee" stroke-width="2" stroke-dasharray="5 3"/>` : "";
    const uren = []; for (let t = Math.ceil(nu / 108e5) * 108e5; t < eind; t += 108e5) uren.push(`<text x="${x(t)}" y="${H - 3}" text-anchor="middle">${new Date(t).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })}</text>`);
    return `<div class="vooruit"><div class="label" style="margin-bottom:4px">Komende 12 uur${this._plan().length ? " · plan" : " · prijs"}</div>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Komende 12 uur">${bars}${lijn}${uren.join("")}</svg></div>`;
  }

  _wpStatus() {
    const c = this._cfg.warmte;
    if (this._st(c.verbinding)?.state === "off") return { t: "Geen verbinding", k: "off" };
    if (this._st(c.wp_aan) && !this._aan(c.wp_aan)) return { t: "Warmtepomp uit", k: "off" };
    if (this._st(c.status)?.state === "Pendelt") return { t: "Pendelt", k: "idle" };
    if (this._aan(c.compressor)) return { t: "Compressor draait", k: "" };
    if (this._st(c.compressor)) return { t: "Warmtepomp in rust", k: "idle" };
    return { t: "Warmtepomp", k: "off" };
  }
  _wpSvg(maat) {
    const c = this._cfg.warmte;
    const p = this._watt(c.vermogen) ?? 0, hz = this._num(c.frequentie) ?? 0;
    const tA = this._num(c.aanvoer), tR = this._num(c.retour), sp = this._num(c.setpoint);
    const run = this._aan(c.compressor), fan = this._aan(c.ventilator) || run;
    const circ = this._st(c.circulatiepomp) ? this._aan(c.circulatiepomp) : run;
    // koud = ijsblauw, lauw = goud, heet = koraal (past bij het panterthema)
    const kleur = (t) => {
      const f = Math.min(1, Math.max(0, ((t ?? 20) - 20) / 22));
      const [a, b, q] = f < 0.5 ? [[142, 197, 255], [242, 196, 109], f * 2] : [[242, 196, 109], [255, 138, 122], (f - 0.5) * 2];
      return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(",")})`;
    };
    // vaste stappen: een nieuwe waarde verandert de snelheid zelden, dus geen haperingen bij lage, wisselende vermogens
    const fanD = hz >= 70 ? "0.60" : hz >= 40 ? "0.90" : hz >= 15 ? "1.30" : "2.00";
    const doel = this._wpDoel();
    const lvl = Math.min(1, Math.max(0.12, ((tA ?? 20) - 18) / 22));
    const top = 14, th = 116, fh = th * lvl, id = "tk" + maat;
    const blad = [0, 120, 240].map((r) => `<ellipse cx="0" cy="-15" rx="8" ry="16" transform="rotate(${r})" fill="#f2c46d" opacity=".85"/>`).join("");
    const rooster = [0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="104" x2="120" y1="${34 + i * 11}" y2="${34 + i * 11}" stroke="rgba(255,240,215,.3)" stroke-width="2" stroke-linecap="round"/>`).join("");
    const bel = run ? [0, 1, 2].map((i) => `<circle class="bub" cx="${222 + i * 14}" cy="${top + th - 8}" r="2.5" fill="#fff8ee" style="${fase(3, i)}"/>`).join("") : "";
    const glas = 'fill="rgba(255,246,232,.10)" stroke="rgba(255,240,215,.45)" stroke-width="1.5"';
    const stroom = (d) => (circ ? `<path class="str" style="${fase(0.9)}" d="${d}" stroke="#fff8ee" stroke-width="2" fill="none" opacity=".85"/>` : "");
    const f1 = (v) => (v == null ? "–" : nl(v, 1) + "°");
    return `<svg class="wp ${maat}" viewBox="0 0 340 156" role="img" aria-label="Warmtepomp, buffervat en circulatiepomp">
      <defs><clipPath id="${id}"><rect x="200" y="${top}" width="64" height="${th}" rx="30"/></clipPath>
        <linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${kleur(tA)}"/><stop offset="1" stop-color="${kleur(tR)}"/></linearGradient></defs>
      <rect x="6" y="16" width="122" height="104" rx="16" ${glas}/>
      <circle cx="56" cy="68" r="38" fill="rgba(0,0,0,.18)" stroke="rgba(255,240,215,.35)" stroke-width="1.5"/>
      <g transform="translate(56 68)"><g class="spin ${fan ? "" : "stil"}" style="--d:${fanD}s;${fase(+fanD)}">${blad}<circle r="5" fill="#fff8ee"/></g></g>
      ${rooster}
      <circle class="${run ? "led" : ""}" style="${fase(1.6)}" cx="116" cy="26" r="4" fill="${run ? "#9fe0a6" : "rgba(255,244,226,.3)"}"/>
      <text x="67" y="146" text-anchor="middle" font-size="14" font-weight="700">${nl(p)} W · ${nl(hz)} Hz</text>
      <path d="M128 44 H200" stroke="#ff8a7a" stroke-width="6" stroke-linecap="round"/>
      <path d="M200 100 H128" stroke="#8ec5ff" stroke-width="6" stroke-linecap="round"/>
      ${stroom("M128 44 H200")}${stroom("M200 100 H128")}
      <text class="zacht" x="164" y="35" text-anchor="middle" font-size="10">${tA == null ? "" : f1(tA)}</text>
      <text class="zacht" x="164" y="118" text-anchor="middle" font-size="10">${tR == null ? "" : f1(tR)}</text>
      <g clip-path="url(#${id})"><rect x="200" y="${top}" width="64" height="${th}" fill="rgba(0,0,0,.2)"/>
        <rect x="200" y="${(top + th - fh).toFixed(1)}" width="64" height="${fh.toFixed(1)}" fill="url(#${id}g)" opacity=".8"/>${bel}</g>
      <rect x="200" y="${top}" width="64" height="${th}" rx="30" fill="none" stroke="rgba(255,240,215,.55)" stroke-width="1.5"/>
      <path d="M212 ${top + 14} Q206 ${top + 40} 210 ${top + 70}" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none" stroke-linecap="round"/>
      <text x="232" y="70" text-anchor="middle" font-size="17" font-weight="800">${f1(tA)}</text>
      <text x="232" y="87" text-anchor="middle" font-size="10" opacity=".85">doel ${doel == null ? "–" : nl(doel) + "°"}</text>
      <text class="zacht" x="232" y="148" text-anchor="middle" font-size="10">buffer 100 L</text>
      <path d="M264 44 H300 V55" stroke="#ff8a7a" stroke-width="5" fill="none"/>
      <path d="M300 81 V100 H318" stroke="#ff8a7a" stroke-width="5" fill="none"/>
      ${stroom("M264 44 H300 V55")}${stroom("M300 81 V100 H318")}
      <circle cx="300" cy="68" r="13" fill="rgba(255,246,232,.12)" stroke="${circ ? "#f2c46d" : "rgba(255,240,215,.35)"}" stroke-width="2"/>
      <g transform="translate(300 68)"><path class="spin ${circ ? "" : "stil"}" style="--d:1s;${fase(1)}" d="M0 -8 L7 4 L-7 4 Z" fill="${circ ? "#f2c46d" : "rgba(255,244,226,.35)"}"/></g>
      <path d="M318 112 L328 103 L338 112 V124 H318 Z" fill="none" stroke="#fff8ee" stroke-width="2" stroke-linejoin="round"/>
      <text class="zacht" x="328" y="140" text-anchor="middle" font-size="10">huis</text>
    </svg>`;
  }
  _wpDoel() {
    // Met weersafhankelijke regeling: doel = setpoint + stooklijn x (20 - buiten), begrensd.
    const c = this._cfg.warmte, sp = this._num(c.setpoint);
    if (sp == null) return null;
    const wa = this._st(c.weerafhankelijk);
    if (wa && wa.state !== "on") return sp;
    const k = this._num(c.stooklijn), t = this._num(c.buiten);
    if (k == null || t == null) return sp;
    return Math.min(c.doel_max ?? 55, Math.max(c.doel_min ?? 20, sp + k * (20 - t)));
  }
  _tWarmte() {
    const c = this._cfg.warmte, t = this._st(c.thermostaat), a = t?.attributes || {};
    const set = this._pendingTemp ?? a.temperature;
    const st = this._wpStatus();
    return `<div class="tile glass t-heat" data-open="warmte" role="button" tabindex="0">
      <div class="head"><span class="label">Warmte</span><span class="chip ${st.k}">${st.t}</span></div>
      ${t ? `<div class="thermo">
        <button class="round" data-act="temp" data-d="-1" aria-label="Lager">−</button>
        <div><div class="big">${nl(set, 1)}<small>°C</small></div><div class="more">Binnen nu ${nl(a.current_temperature, 1)} °C</div></div>
        <button class="round" data-act="temp" data-d="1" aria-label="Hoger">+</button></div>` : `<div class="more">Thermostaat ${esc(c.thermostaat)} niet gevonden</div>`}
      ${this._wpSvg("klein")}
      <div class="row">
        <div class="stat"><b>${nl(this._num(c.cop), 1)}</b><span>COP</span></div>
        <div class="stat"><b>${this._fmtW(this._watt(c.vermogen))}</b><span>Verbruik</span></div>
        <div class="stat"><b>${nl(this._num(c.aanvoer), 0)} °C</b><span>Aanvoer</span></div>
      </div>${this._ontbreekt([c.wp_aan, c.compressor, c.cop, c.vermogen, c.aanvoer])}</div>`;
  }

  _tMuziek() {
    const id = this._actief();
    if (!id) return `<div class="tile glass t-music"><div class="head"><span class="label">Muziek</span></div><div class="more">Geen Music Assistant-spelers gevonden.</div><div class="mis">Zet ze in de kaartconfig onder muziek → spelers (media_player.… van Music Assistant).</div></div>`;
    const s = this._st(id), a = s.attributes, groep = this._groep(id);
    const naam = this._naam(id) + (groep.length > 1 ? ` +${groep.length - 1}` : "");
    const pic = a.entity_picture ? `style="background-image:url('${esc(a.entity_picture)}')"` : "";
    const vol = Math.round((a.volume_level ?? 0) * 100);
    const speelt = s.state === "playing";
    return `<div class="tile glass t-music" data-open="muziek" role="button" tabindex="0">
      <div class="head"><span class="label">Muziek · ${esc(naam)}</span><span class="more">Kiezen ›</span></div>
      <div class="np"><div class="cover" ${pic}></div><div class="np-txt">
        <div class="np-title">${esc(a.media_title || (s.state === "off" ? "Uit" : "Niets aan het spelen"))}</div>
        <div class="np-sub">${esc(a.media_artist || a.media_album_name || a.source || "Tik om muziek of radio te kiezen")}</div></div></div>
      <div class="ctrls">
        <button class="round" data-act="mp" data-s="media_previous_track" aria-label="Vorige">⏮</button>
        <button class="round play" data-act="mp" data-s="media_play_pause" aria-label="${speelt ? "Pauze" : "Afspelen"}">${speelt ? "❚❚" : "▶"}</button>
        <button class="round" data-act="mp" data-s="media_next_track" aria-label="Volgende">⏭</button>
        <input type="range" min="0" max="100" value="${vol}" style="--v:${vol}%" data-vol="${esc(id)}" aria-label="Volume">
      </div></div>`;
  }

  _tLicht() {
    const l = this._lampen(); const n = l.filter((x) => this._aan(x.entity)).length;
    return `<div class="tile glass t-light" data-open="licht" role="button" tabindex="0">
      <div class="head"><span class="label">Verlichting</span><span class="more">${n} aan · dimmers ›</span></div>
      <div class="lights">${l.map((x) => `<button class="lamp ${this._aan(x.entity) ? "on" : ""}" data-act="lamp" data-e="${esc(x.entity)}"><i></i><span>${esc(x.naam)}</span></button>`).join("")}
        <button class="lamp all ${this._confirm === "allesuit" ? "confirm" : ""}" data-act="allesuit">${this._confirm === "allesuit" ? "Tik nogmaals: alles uit" : "Alles uit"}</button></div></div>`;
  }

  /* ---------- detail ---------- */
  _openDetail(k) {
    this._open = k;
    this.shadowRoot.getElementById("wrap").classList.add("open");
    if (k === "energie") this._laadHistorie();
    if (k === "muziek") this._laadMuziek(this._muziekTab);
    this._tekenDetail(true);
  }
  _sluit() { this._open = null; this.shadowRoot.getElementById("wrap").classList.remove("open"); }
  _tekenDetail(forceer) {
    if (!forceer && Date.now() < this._busyUntil) return;
    const k = this._open;
    const titels = { energie: "Energie", warmte: "Warmte", muziek: "Muziek", licht: "Verlichting" };
    this.shadowRoot.getElementById("stitel").textContent = titels[k];
    const body = this.shadowRoot.getElementById("sbody");
    const zoek = body.querySelector("#zoek"); const zoekWaarde = zoek?.value; const focus = this.shadowRoot.activeElement === zoek;
    body.innerHTML = this["_d_" + k]();
    if (zoekWaarde != null) { const z = body.querySelector("#zoek"); if (z) { z.value = zoekWaarde; if (focus) z.focus(); } }
  }

  _d_energie() {
    const e = this._energie(), c = this._cfg.energie;
    const prijs = this._num(this._cfg.prijs);
    const kwh = e.soc != null && c.accu_capaciteit_kwh ? (e.soc / 100) * c.accu_capaciteit_kwh : null;
    return `<div class="panes">
      <div class="pane"><h3>Nu</h3><div class="kv">
        <span>Zonnepanelen</span><b>${this._fmtW(e.pv)}</b>
        ${e.huis != null ? `<span>Huisverbruik</span><b>${this._fmtW(e.huis)}</b>` : ""}
        ${e.wp != null ? `<span>waarvan warmtepomp</span><b>${this._fmtW(e.wp)}</b>` : ""}
        ${e.accu != null ? `<span>Accu ${e.accu >= 0 ? "laden" : "ontladen"}</span><b>${this._fmtW(Math.abs(e.accu))}</b>` : ""}
        ${e.net != null ? `<span>Net ${e.net >= 0 ? "afname" : "teruglevering"}</span><b>${this._fmtW(Math.abs(e.net))}</b>` : ""}
        <span>Accu lading</span><b>${nl(e.soc)}%${kwh != null ? " · " + nl(kwh, 1) + " kWh" : ""}</b>
        ${prijs != null ? `<span>Stroomprijs nu</span><b>€ ${nl(prijs, 3)}</b>` : ""}
      </div>${!c.net || !c.accu_vermogen ? `<div class="note">Voeg net- en accuvermogen toe in de kaartinstellingen voor het volledige stroomschema.</div>` : ""}</div>
      <div class="pane wide"><h3>Plan · prijs en accu, 24 uur terug en 24 uur vooruit</h3>${this._planGrafiek()}</div>
      <div class="pane wide"><h3>Zon en verbruik · gemeten en verwacht</h3>${this._zonGrafiek()}</div>
    </div>`;
  }
  _venster() { const nu = Date.now(); return { a: nu - 864e5, b: nu + 864e5, nu }; }
  _as(v, W, p) {
    // gedeelde tijdas: vertikale 'nu'-lijn in het midden, streepjes per 6 uur, dagnaam om middernacht
    const x = (t) => p + ((t - v.a) / (v.b - v.a)) * (W - p * 2);
    const dagen = ["zo", "ma", "di", "wo", "do", "vr", "za"];
    let t = new Date(v.a); t.setMinutes(0, 0, 0); t.setHours(Math.ceil((t.getHours() + (t.getTime() < v.a ? 1 : 0)) / 6) * 6);
    const ticks = [];
    for (; t.getTime() <= v.b; t = new Date(t.getTime() + 6 * 36e5)) {
      const label = t.getHours() === 0 ? dagen[t.getDay()] + " 00:00" : String(t.getHours()).padStart(2, "0") + ":00";
      ticks.push({ x: x(t.getTime()), label, nacht: t.getHours() === 0 });
    }
    return { x, ticks };
  }
  _asSvg(as, v, H, p) {
    const xn = as.x(v.nu);
    return as.ticks.map((k) => `${k.nacht ? `<line x1="${k.x}" x2="${k.x}" y1="${p - 6}" y2="${H - p}" stroke="rgba(255,244,226,.18)"/>` : ""}<text x="${k.x}" y="${H - 8}" text-anchor="middle">${k.label}</text>`).join("")
      + `<line x1="${xn}" x2="${xn}" y1="${p - 10}" y2="${H - p}" stroke="#fff8ee" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${xn}" y="${p - 14}" text-anchor="middle" style="fill:#fff8ee;font-weight:700">nu</text>`;
  }
  async _laadHistorie() {
    if (this._historie && Date.now() - this._historie.t < 300000) return;
    const c = this._cfg.energie; const ids = [c.accu_soc, c.pv, this._cfg.prijs, c.net, c.accu_vermogen].filter((x) => this._st(x));
    if (!ids.length) return;
    const start = new Date(Date.now() - 864e5);
    try {
      const r = await this._hass.callWS({ type: "history/history_during_period", start_time: start.toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true });
      const pak = (id) => (r[id] || []).map((p) => ({ t: new Date((p.lu ?? p.lc) * 1000), v: parseFloat(p.s ?? p.state) })).filter((p) => !isNaN(p.v));
      const kw = (this._st(c.pv)?.attributes.unit_of_measurement || "").toLowerCase() === "kw";
      const hid = this._cfg.energie.huis || null;
      this._historie = { t: Date.now(), soc: pak(c.accu_soc), pv: pak(c.pv).map((p) => ({ ...p, v: kw ? p.v * 1000 : p.v })), prijs: pak(this._cfg.prijs), net: pak(c.net), accu: pak(c.accu_vermogen) };
      if (this._open === "energie") this._tekenDetail();
    } catch (e) { this._historie = { t: Date.now(), soc: [], pv: [], prijs: [], fout: true }; }
  }
  _historieGrafiek() {
    const h = this._historie;
    if (!h) return `<div class="note">Laden…</div>`;
    if (!h.soc.length && !h.pv.length) return `<div class="note">Geen geschiedenis beschikbaar.</div>`;
    const W = 720, H = 210, p = 30, v = this._venster(), as = this._as(v, W, p), x = as.x;
    const binnen = (arr) => arr.filter((q) => q.t >= v.a && q.t <= v.nu);
    const soc = binnen(h.soc), pv = binnen(h.pv);
    const maxPv = Math.max(500, ...pv.map((q) => q.v));
    const ys = (q) => H - p - (q / 100) * (H - p * 2), yp = (q) => H - p - (q / maxPv) * (H - p * 2);
    const pad = (arr, y) => arr.map((q, i) => (i ? "L" : "M") + x(q.t).toFixed(1) + " " + y(q.v).toFixed(1)).join(" ");
    const pvD = pv.length ? pad(pv, yp) + ` L${x(pv[pv.length - 1].t).toFixed(1)} ${H - p} L${x(pv[0].t).toFixed(1)} ${H - p} Z` : "";
    const xn = x(v.nu);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Accu en zon, afgelopen 24 uur">
      <defs><linearGradient id="pvg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2c46d" stop-opacity=".45"/><stop offset="1" stop-color="#f2c46d" stop-opacity="0"/></linearGradient></defs>
      ${[25, 50, 75].map((q) => `<line x1="${p}" x2="${W - p}" y1="${ys(q)}" y2="${ys(q)}" stroke="rgba(255,244,226,.12)"/><text x="${p - 4}" y="${ys(q) + 4}" text-anchor="end">${q}%</text>`).join("")}
      <rect x="${xn}" y="${p - 6}" width="${W - p - xn}" height="${H - p * 2 + 6}" fill="rgba(255,246,232,.04)"/>
      <text x="${(xn + W - p) / 2}" y="${H / 2}" text-anchor="middle">nog geen metingen</text>
      ${pvD ? `<path d="${pvD}" fill="url(#pvg)"/>` : ""}
      ${soc.length ? `<path d="${pad(soc, ys)}" fill="none" stroke="#9fe0a6" stroke-width="2.5"/>` : ""}
      ${this._asSvg(as, v, H, p)}
      <text x="${p}" y="14"><tspan style="fill:#9fe0a6">— accu %</tspan>  <tspan style="fill:#f2c46d">▮ zon (max ${this._fmtW(maxPv)})</tspan></text>
    </svg>`;
  }
  _toekomstPrijzen() {
    // planner > prijslijst van vandaag/morgen in de prijssensoren
    const plan = this._plan();
    if (plan.length) return plan.map((q) => ({ t: q.t, e: q.e, v: q.v, code: q.code }));
    const lijst = [...this._prijsLijst(), ...this._prijsUit(this._st(this._cfg.energie.prijs_morgen))].sort((a, b) => a.t - b.t);
    const uniek = lijst.filter((q, i) => i === 0 || +q.t !== +lijst[i - 1].t);
    const stap = uniek.length > 1 ? Math.min(36e5, uniek[1].t - uniek[0].t) : 9e5;
    return uniek.map((q, i) => ({ t: +q.t, e: uniek[i + 1] && uniek[i + 1].t - q.t <= 36e5 ? +uniek[i + 1].t : +q.t + stap, v: q.v }));
  }
  _planGrafiek() {
    const v = this._venster(), W = 720, H = 240, p = 34, as = this._as(v, W, p), x = as.x;
    const toek = this._toekomstPrijzen();
    const eerste = toek.length ? toek[0].t : v.nu;
    const hist = (this._historie?.prijs || []).filter((q) => +q.t < eerste);
    const oud = hist.map((q, i) => ({ t: +q.t, e: Math.min(hist[i + 1] ? +hist[i + 1].t : eerste, eerste), v: q.v }));
    const pr = [...oud, ...toek].filter((q) => q.e > v.a && q.t < v.b).map((q) => ({ ...q, t: Math.max(q.t, v.a), e: Math.min(q.e, v.b) }));
    if (!pr.length) return `<div class="note">${this._historie ? "Geen prijzen gevonden." : "Laden…"}</div>`;
    const max = Math.max(...pr.map((q) => q.v), 0.05), min = Math.min(0, ...pr.map((q) => q.v));
    const y = (q) => H - p - ((q - min) / (max - min)) * (H - p * 2), ys = (q) => H - p - (q / 100) * (H - p * 2);
    const s2 = pr.map((q) => q.v).sort((a, b) => a - b), laag = s2[Math.floor(s2.length / 3)], hoog = s2[Math.floor((2 * s2.length) / 3)];
    const modusKleur = { L: "#9fe0a6", O: "#ff8a7a", V: "#f2a54a" };
    const bars = pr.map((q) => {
      const verleden = q.e <= v.nu;
      const kl = q.code ? modusKleur[q.code] || "#c9a56a" : q.v <= laag ? "#9fe0a6" : q.v >= hoog ? "#ff8a7a" : "#f2c46d";
      const y0 = y(Math.max(0, q.v)), y1 = y(Math.min(0, q.v)), x0 = x(q.t), x1 = x(q.e);
      return `<rect x="${(x0 + 0.4).toFixed(1)}" y="${y0.toFixed(1)}" width="${Math.max(0.8, x1 - x0 - 0.8).toFixed(1)}" height="${Math.max(1, y1 - y0).toFixed(1)}" fill="${verleden ? "rgba(255,244,226,.28)" : kl}" opacity="${verleden ? 1 : 0.75}"/>`;
    }).join("");
    const pad = (arr, yf) => arr.map((q, i) => (i ? "L" : "M") + x(q.t).toFixed(1) + " " + yf(q.v).toFixed(1)).join(" ");
    const soc = (this._historie?.soc || []).filter((q) => q.t >= v.a && q.t <= v.nu);
    const plan = this._plan().filter((q) => q.t >= v.nu - 9e5 && q.t <= v.b).map((q) => ({ t: q.e, v: q.soc }));
    const socNu = this._num(this._cfg.energie.accu_soc);
    if (plan.length && socNu != null) plan.unshift({ t: v.nu, v: socNu });
    const assenL = [0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1, 1.25].filter((q) => q < max && q > min).map((q) => `<line x1="${p}" x2="${W - p}" y1="${y(q)}" y2="${y(q)}" stroke="rgba(255,244,226,.10)"/><text x="${p - 4}" y="${y(q) + 4}" text-anchor="end">${nl(q, 2)}</text>`).join("");
    const assenR = [25, 50, 75, 100].map((q) => `<text x="${W - p + 4}" y="${ys(q) + 4}">${q}%</text>`).join("");
    const laatste = pr[pr.length - 1].e;
    const geen = laatste < v.b - 36e5 ? `<text x="${(x(laatste) + W - p) / 2}" y="${H / 2}" text-anchor="middle">prijzen verder nog niet bekend</text>` : "";
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Plan: prijs en accu">${assenL}${assenR}${bars}${geen}
      ${soc.length ? `<path d="${pad(soc, ys)}" fill="none" stroke="#7fe3d8" stroke-width="2.5"/>` : ""}
      ${plan.length ? `<path d="${pad(plan, ys)}" fill="none" stroke="#fff8ee" stroke-width="2.5" stroke-dasharray="6 4"/>` : ""}
      ${this._asSvg(as, v, H, p)}</svg>
      <div class="legend"><span><i style="background:rgba(255,244,226,.28)"></i>prijs verleden</span>
        ${this._plan().length ? `<span><i style="background:#9fe0a6"></i>laden</span><span><i style="background:#ff8a7a"></i>ontladen</span><span><i style="background:#f2a54a"></i>vasthouden</span><span><i style="background:#c9a56a"></i>zelfverbruik</span>` : `<span><i style="background:#9fe0a6"></i>goedkoop</span><span><i style="background:#ff8a7a"></i>duur</span>`}
        <span><i style="background:#7fe3d8"></i>accu gemeten</span>${plan.length ? `<span><i style="background:#fff8ee"></i>accu gepland</span>` : ""}</div>`;
  }
  _zonGrafiek() {
    const h = this._historie; if (!h) return `<div class="note">Laden…</div>`;
    const v = this._venster(), W = 720, H = 200, p = 34, as = this._as(v, W, p), x = as.x;
    const pv = (h.pv || []).filter((q) => q.t >= v.a && q.t <= v.nu);
    const plan = this._plan().filter((q) => q.t >= v.nu - 9e5 && q.t <= v.b);
    const pvV = plan.map((q) => ({ t: q.t + 45e4, v: q.pv * 1000 })).filter((q) => !isNaN(q.v));
    const ldV = plan.map((q) => ({ t: q.t + 45e4, v: q.ld * 1000 })).filter((q) => !isNaN(q.v));
    const max = Math.max(500, ...pv.map((q) => q.v), ...pvV.map((q) => q.v), ...ldV.map((q) => q.v));
    const y = (q) => H - p - (q / max) * (H - p * 2);
    const pad = (arr) => arr.map((q, i) => (i ? "L" : "M") + x(q.t).toFixed(1) + " " + y(q.v).toFixed(1)).join(" ");
    const vlak = (arr) => arr.length ? pad(arr) + ` L${x(arr[arr.length - 1].t).toFixed(1)} ${H - p} L${x(arr[0].t).toFixed(1)} ${H - p} Z` : "";
    const stap = max > 4000 ? 2000 : max > 2000 ? 1000 : 500;
    const lijnen = []; for (let q = stap; q < max; q += stap) lijnen.push(`<line x1="${p}" x2="${W - p}" y1="${y(q)}" y2="${y(q)}" stroke="rgba(255,244,226,.10)"/><text x="${p - 4}" y="${y(q) + 4}" text-anchor="end">${q >= 1000 ? nl(q / 1000, 1) + "k" : q}</text>`);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Zon en verbruik">
      <defs><linearGradient id="pvg2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2c46d" stop-opacity=".5"/><stop offset="1" stop-color="#f2c46d" stop-opacity="0"/></linearGradient></defs>
      ${lijnen.join("")}
      ${pv.length ? `<path d="${vlak(pv)}" fill="url(#pvg2)"/>` : ""}
      ${pvV.length ? `<path d="${pad(pvV)}" fill="none" stroke="#f2c46d" stroke-width="2" stroke-dasharray="5 4"/>` : ""}
      ${ldV.length ? `<path d="${pad(ldV)}" fill="none" stroke="#c9a7ff" stroke-width="2" stroke-dasharray="5 4"/>` : ""}
      ${this._asSvg(as, v, H, p)}</svg>
      <div class="legend"><span><i style="background:#f2c46d"></i>zon gemeten (vlak) en verwacht (stippel)</span>${ldV.length ? `<span><i style="background:#c9a7ff"></i>verbruik verwacht</span>` : ""}</div>`;
  }
  _prijsReeks() {
    // toekomst (en vandaag) uit het prijsattribuut, verleden aangevuld uit de geschiedenis van de prijssensor
    const v = this._venster(); const lijst = this._prijsLijst();
    const stap = lijst.length > 1 ? Math.min(36e5, lijst[1].t - lijst[0].t) : 9e5;
    const reeks = lijst.map((q, i) => ({ t: +q.t, e: lijst[i + 1] && lijst[i + 1].t - q.t <= 36e5 ? +lijst[i + 1].t : +q.t + stap, v: q.v }));
    const eerste = reeks.length ? reeks[0].t : Infinity;
    const hist = (this._historie?.prijs || []).filter((q) => +q.t < eerste);
    const oud = hist.map((q, i) => ({ t: +q.t, e: Math.min(hist[i + 1] ? +hist[i + 1].t : eerste, eerste === Infinity ? v.nu : eerste), v: q.v }));
    return [...oud, ...reeks].filter((q) => q.e > v.a && q.t < v.b).map((q) => ({ ...q, t: Math.max(q.t, v.a), e: Math.min(q.e, v.b) }));
  }
  _prijsGrafiek() {
    const pr = this._prijsReeks();
    if (!pr.length) return `<div class="note">${this._historie ? "Geen prijzen gevonden in de prijssensor." : "Laden…"}</div>`;
    const W = 720, H = 210, p = 30, v = this._venster(), as = this._as(v, W, p), x = as.x;
    const max = Math.max(...pr.map((q) => q.v), 0.05), min = Math.min(0, ...pr.map((q) => q.v));
    const y = (q) => H - p - ((q - min) / (max - min)) * (H - p * 2);
    const s = pr.map((q) => q.v).sort((a, b) => a - b), laag = s[Math.floor(s.length / 3)], hoog = s[Math.floor((2 * s.length) / 3)];
    const lijnen = [0.1, 0.2, 0.3, 0.4, 0.5].filter((q) => q < max).map((q) => `<line x1="${p}" x2="${W - p}" y1="${y(q)}" y2="${y(q)}" stroke="rgba(255,244,226,.12)"/><text x="${p - 4}" y="${y(q) + 4}" text-anchor="end">${nl(q, 2)}</text>`).join("");
    const bars = pr.map((q) => {
      const kl = q.v <= laag ? "#9fe0a6" : q.v >= hoog ? "#ff8a7a" : "#f2c46d";
      const y0 = y(Math.max(0, q.v)), y1 = y(Math.min(0, q.v)), x0 = x(q.t), x1 = x(q.e);
      const nu = q.t <= v.nu && q.e > v.nu, verleden = q.e <= v.nu;
      return `<rect x="${(x0 + 0.4).toFixed(1)}" y="${y0.toFixed(1)}" width="${Math.max(0.8, x1 - x0 - 0.8).toFixed(1)}" height="${Math.max(1, y1 - y0).toFixed(1)}" fill="${kl}" opacity="${nu ? 1 : verleden ? 0.3 : 0.6}"/>`;
    }).join("");
    const laatste = pr[pr.length - 1].e;
    const geenMorgen = laatste < v.b - 36e5 ? `<text x="${(x(laatste) + W - p) / 2}" y="${H / 2}" text-anchor="middle">prijzen morgen nog niet bekend</text>` : "";
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Stroomprijs, 24 uur terug en 24 uur vooruit">${lijnen}${bars}${geenMorgen}${this._asSvg(as, v, H, p)}</svg>`;
  }

  _d_warmte() {
    const c = this._cfg.warmte, a = this._st(c.thermostaat)?.attributes || {};
    const bed = this._st(c.bediening), wp = this._st(c.wp_aan);
    const kv = (label, id, fmt) => (this._st(id) ? `<span>${label}</span><b>${fmt()}</b>` : "");
    return `<div class="panes">
      <div class="pane wide"><h3>Installatie</h3>${this._wpSvg("groot")}</div>
      <div class="pane"><h3>Thermostaat</h3><div class="kv">
        <span>Ingesteld</span><b>${nl(this._pendingTemp ?? a.temperature, 1)} °C</b>
        <span>Binnen</span><b>${nl(a.current_temperature, 1)} °C</b>
        ${kv("Buiten", c.buiten, () => nl(this._num(c.buiten), 1) + " °C")}
        <span>Stand</span><b>${esc(({ heating: "Verwarmt", idle: "Rust", off: "Uit", cooling: "Koelt", heat: "Verwarmen", auto: "Automatisch" })[a.hvac_action || this._st(c.thermostaat)?.state] || a.hvac_action || "–")}</b></div>
        <div class="thermo"><button class="round" data-act="temp" data-d="-1" aria-label="Lager">−</button>
        <button class="round" data-act="temp" data-d="1" aria-label="Hoger">+</button></div></div>
      <div class="pane"><h3>Warmtepomp</h3><div class="kv">
        ${kv("Aanvoer / retour", c.aanvoer, () => `${nl(this._num(c.aanvoer), 1)} / ${nl(this._num(c.retour), 1)} °C`)}
        ${kv("Elektrisch", c.vermogen, () => this._fmtW(this._watt(c.vermogen)))}
        ${kv("Warmte", c.warmte, () => this._fmtW(this._watt(c.warmte)))}
        ${kv("COP", c.cop, () => nl(this._num(c.cop), 1))}
        ${kv("Compressor", c.frequentie, () => nl(this._num(c.frequentie)) + " Hz")}
        ${kv("Debiet", c.debiet, () => nl(this._num(c.debiet), 2) + " m³/h")}
        ${kv("Stooklijn", c.stooklijn, () => nl(this._num(c.stooklijn), 1))}
        ${kv("Setpoint (basis stooklijn)", c.setpoint, () => nl(this._num(c.setpoint)) + " °C")}
        ${kv("Doel aanvoer nu", c.setpoint, () => nl(this._wpDoel(), 1) + " °C")}
        ${kv("Starts vandaag", c.starts, () => nl(this._num(c.starts)))}
        ${kv("Verbruik vandaag", c.energie_vandaag, () => nl(this._num(c.energie_vandaag), 2) + " kWh")}</div></div>
      ${wp ? `<div class="pane"><h3>Bediening</h3>
        <div class="lock"><span>Warmtepomp aan</span>
          <button class="switch ${this._aan(c.wp_aan) ? "on" : ""} ${this._confirm === "wp" ? "confirm" : ""}" data-act="wp" aria-pressed="${this._aan(c.wp_aan)}" aria-label="Warmtepomp aan of uit"></button></div>
        <div class="note">${this._confirm === "wp" ? "Tik nogmaals om te bevestigen." : bed ? "Veilig schakelen: de kaart zet “Bediening toestaan” alleen even aan tijdens het schakelen en daarna weer uit." : ""}
        ${bed && this._aan(c.bediening) ? " Let op: Bediening toestaan staat nu aan." : ""}</div></div>` : ""}
    </div>`;
  }

  _d_licht() {
    return `<div class="panes"><div class="pane wide"><h3>Verlichting</h3>
      <div class="hint">Tik om aan of uit te zetten. Sleep naar links of rechts om te dimmen.</div>
      <div class="bars">${this._lampen().map((x) => {
        const s = this._st(x.entity), on = this._aan(x.entity);
        const modes = s.attributes.supported_color_modes || [];
        const dimbaar = modes.some((m) => m !== "onoff") || s.attributes.brightness != null;
        const pct = s.attributes.brightness != null ? Math.round((s.attributes.brightness / 255) * 100) : on ? 100 : 0;
        return `<div class="bar ${on ? "aan" : "uit"}" data-bar="lamp" data-e="${esc(x.entity)}" ${dimbaar ? 'data-dimbaar="1"' : ""} style="--p:${on ? pct : 0}%" role="button" tabindex="0" aria-label="${esc(x.naam)}">
          <span class="fill"></span><i></i><span>${esc(x.naam)}</span><b>${on ? (dimbaar ? pct + "%" : "aan") : "uit"}</b></div>`;
      }).join("")}</div></div></div>`;
  }

  _gebruikers() {
    let g = this._cfg.muziek.gebruikers;
    if (!Array.isArray(g)) {
      const ents = this._hass.entities || {};
      g = Object.keys(this._hass.states).filter((id) => id.startsWith("media_player.") && (ents[id]?.platform || this._platform?.[id]) === "spotify")
        .map((id) => ({ spotify: id, naam: this._naam(id).replace(/^Spotify\s*/i, "") || id }));
    }
    return g.filter((u) => this._st(u.spotify));
  }
  _d_muziek() {
    const leider = this._actief(); const groep = leider ? this._groep(leider) : [];
    const sp = this._spelers(), gebr = this._gebruikers();
    const bron = this._bron || "ma";
    const sleutel = bron + ":" + this._muziekTab;
    const items = this._muziekItems[sleutel];
    const tab = (k, t) => `<button class="tab ${this._muziekTab === k ? "sel" : ""}" data-act="mtab" data-k="${k}">${t}</button>`;
    const tabs = bron === "ma"
      ? tab("radio", "Radio") + tab("recent_radio", "Recente radio") + tab("playlist", "Playlists") + tab("album", "Albums") + tab("zoek", "Zoeken")
      : tab("sp_playlists", "Playlists") + tab("sp_recent", "Recent") + tab("sp_top", "Top-nummers") + tab("sp_albums", "Albums");
    return `<div class="panes">
      <div class="pane"><h3>Speakers</h3>
        <div class="hint">Tik om te groeperen. Sleep voor het volume.</div>
        <div class="bars">${sp.map((id) => {
          const s = this._st(id), inG = groep.includes(id), vol = Math.round((s.attributes.volume_level ?? 0) * 100);
          return `<div class="bar ${inG ? "aan lid" : "uit"}" data-bar="spk" data-e="${esc(id)}" data-dimbaar="1" style="--p:${vol}%" role="button" tabindex="0" aria-label="${esc(this._naam(id))}">
            <span class="fill"></span><i></i><span>${esc(this._naam(id))}</span><b>${vol}%</b></div>`;
        }).join("")}</div>
        <div class="chips">${leider ? sp.filter((id) => !groep.includes(id)).map((id) => `<button class="tab" data-act="verplaats" data-e="${esc(id)}">⇄ Muziek naar ${esc(this._naam(id))}</button>`).join("") : ""}</div>
        <div class="lock"><span>Radiomodus<br><span class="note">Blijft doorspelen met vergelijkbare muziek</span></span>
          <button class="switch ${this._radioModus ? "on" : ""}" data-act="radiomodus" aria-pressed="${this._radioModus}" aria-label="Radiomodus"></button></div>
      </div>
      <div class="pane">
        ${gebr.length ? `<div class="chips"><button class="tab ${bron === "ma" ? "sel" : ""}" data-act="bron" data-k="ma">Music Assistant</button>${gebr.map((u) => `<button class="tab ${bron === u.spotify ? "sel" : ""}" data-act="bron" data-k="${esc(u.spotify)}">${esc(u.naam)}</button>`).join("")}</div>` : ""}
        <div class="tabs">${tabs}</div>
        ${this._muziekTab === "zoek" ? `<div class="search"><input id="zoek" type="search" placeholder="Nummer, artiest of zender" aria-label="Zoeken"><button class="back" data-act="zoek">Zoek</button></div>` : ""}
        <div class="list">${items === undefined ? `<div class="note">Laden…</div>` : items.fout ? `<div class="note">${esc(items.fout)}</div>` : !items.length ? `<div class="note">${this._muziekTab === "zoek" ? "Typ iets en tik op Zoek." : "Niets gevonden."}</div>` :
          items.map((it, i) => `<button class="item" data-act="speel" data-i="${i}">${it.image ? `<img src="${esc(it.image)}" alt="" loading="lazy">` : `<span class="ph"></span>`}
            <span class="t"><div>${esc(it.name)}</div><small>${esc(it.sub)}</small></span></button>`).join("")}</div>
      </div></div>`;
  }
  _maItem(x) {
    const img = typeof x.image === "string" ? x.image : x.image?.path || x.metadata?.images?.[0]?.path || "";
    const artiest = Array.isArray(x.artists) ? x.artists.map((a) => a.name).join(", ") : x.artist || "";
    const soort = { track: "nummer", album: "album", artist: "artiest", playlist: "playlist", radio: "radio" }[x.media_type] || x.media_type || "";
    return { name: x.name, uri: x.uri, media_type: x.media_type, image: /^https?:/.test(img) ? img : "", sub: [soort, artiest].filter(Boolean).join(" · ") };
  }
  async _laadMuziek(tab) {
    const bron = this._bron || "ma", sleutel = bron + ":" + tab;
    if (tab === "zoek") { this._muziekItems[sleutel] ??= []; return; }
    if (this._muziekItems[sleutel] && !this._muziekItems[sleutel].fout && Date.now() - (this._muziekItems[sleutel].t || 0) < 300000) return;
    try {
      let lijst;
      if (bron === "ma") {
        const id = await this._maEntry();
        const q = tab === "recent_radio"
          ? { config_entry_id: id, media_type: "radio", favorite: false, limit: 25, order_by: "last_played_desc" }
          : { config_entry_id: id, media_type: tab, favorite: true, limit: 40, order_by: "name" };
        const r = await this._svcResp("music_assistant", "get_library", q);
        lijst = (r?.items || []).map((x) => this._maItem(x));
      } else {
        lijst = await this._spotifyLijst(bron, { sp_playlists: "current_user_playlists", sp_recent: "current_user_recently_played", sp_top: "current_user_top_tracks", sp_albums: "current_user_saved_albums" }[tab]);
      }
      lijst.t = Date.now(); this._muziekItems[sleutel] = lijst;
    } catch (e) { this._muziekItems[sleutel] = []; this._muziekItems[sleutel].fout = "Ophalen lukte niet: " + (e.message || e); }
    if (this._open === "muziek") this._tekenDetail();
  }
  async _spotifyLijst(speler, sleutel) {
    // Via de Spotify-integratie van HA: per account eigen playlists, recent gespeeld, enz.
    const blader = (id, type) => this._hass.callWS({ type: "media_player/browse_media", entity_id: speler, ...(id ? { media_content_id: id, media_content_type: type } : {}) });
    const root = await blader();
    const kind = (root.children || []).find((c) => String(c.media_content_id).includes(sleutel) || String(c.media_content_type).includes(sleutel));
    if (!kind) throw new Error("categorie niet gevonden bij " + this._naam(speler));
    const r = await blader(kind.media_content_id, kind.media_content_type);
    return (r.children || []).map((c) => {
      const m = String(c.media_content_id).match(/spotify:(track|playlist|album|artist|episode|show):([A-Za-z0-9]+)/);
      return m ? { name: c.title, uri: `spotify://${m[1]}/${m[2]}`, url: `https://open.spotify.com/${m[1]}/${m[2]}`, media_type: m[1], image: c.thumbnail || "", sub: { track: "nummer", playlist: "playlist", album: "album", artist: "artiest" }[m[1]] || m[1] } : null;
    }).filter(Boolean);
  }
  async _zoek() {
    const q = this.shadowRoot.getElementById("zoek")?.value?.trim(); if (!q) return;
    this._muziekItems["ma:zoek"] = undefined; this._tekenDetail();
    try {
      const id = await this._maEntry();
      const r = await this._svcResp("music_assistant", "search", { config_entry_id: id, name: q, limit: 8 });
      const all = [];
      for (const k of ["radio", "tracks", "artists", "albums", "playlists"]) for (const x of r?.[k] || []) all.push(this._maItem(x));
      this._muziekItems["ma:zoek"] = all;
    } catch (e) { this._muziekItems["ma:zoek"] = []; this._muziekItems["ma:zoek"].fout = "Zoeken lukte niet: " + (e.message || e); }
    this._tekenDetail();
    const z = this.shadowRoot.getElementById("zoek"); if (z) z.value = q;
  }

  /* ---------- acties ---------- */
  _klik(e) {
    const pad = e.composedPath();
    const knop = pad.find((el) => el.dataset?.act);
    if (knop) { e.stopPropagation(); this._actie(knop.dataset.act, knop); return; }
    if (pad.some((el) => el.matches?.("input"))) return;
    if (pad[0]?.id === "wrap") { this._sluit(); return; }
    const tegel = pad.find((el) => el.dataset?.open);
    if (tegel) this._openDetail(tegel.dataset.open);
  }
  _bevestig(sleutel) {
    if (this._confirm === sleutel) { this._confirm = null; clearTimeout(this._ct); return true; }
    this._confirm = sleutel; clearTimeout(this._ct);
    this._ct = setTimeout(() => { this._confirm = null; this._render(); }, 4000);
    this._render(); return false;
  }
  async _actie(act, el) {
    const h = this._hass;
    switch (act) {
      case "sluit": return this._sluit();
      case "lamp": {
        const id = el.dataset.e; el.classList.toggle("on");
        return this._svc(id.split(".")[0], "toggle", {}, { entity_id: id });
      }
      case "allesuit":
        if (!this._bevestig("allesuit")) return;
        await this._svc("light", "turn_off", {}, { entity_id: this._lampen().map((x) => x.entity).filter((id) => id.startsWith("light.")) });
        return this._render();
      case "temp": {
        const c = this._cfg.warmte, a = this._st(c.thermostaat)?.attributes || {};
        const stap = a.target_temp_step || 0.5;
        const nieuw = Math.min(a.max_temp ?? 30, Math.max(a.min_temp ?? 5, (this._pendingTemp ?? a.temperature ?? 20) + Number(el.dataset.d) * stap));
        this._pendingTemp = Math.round(nieuw * 10) / 10; this._render();
        clearTimeout(this._tempT);
        this._tempT = setTimeout(async () => {
          const t = this._pendingTemp;
          try { await this._svc("climate", "set_temperature", { temperature: t }, { entity_id: c.thermostaat }); } finally { setTimeout(() => { this._pendingTemp = null; this._render(); }, 2500); }
        }, 1200);
        return;
      }
      case "wp": {
        if (!this._bevestig("wp")) return;
        const c = this._cfg.warmte, aan = this._aan(c.wp_aan);
        const bed = this._st(c.bediening);
        try {
          if (bed) { await this._svc("switch", "turn_on", {}, { entity_id: c.bediening }); await new Promise((r) => setTimeout(r, 800)); }
          await this._svc("switch", aan ? "turn_off" : "turn_on", {}, { entity_id: c.wp_aan });
          await new Promise((r) => setTimeout(r, 1500));
        } finally {
          if (bed) await this._svc("switch", "turn_off", {}, { entity_id: c.bediening }).catch(() => {});
        }
        return this._render();
      }
      case "mp": {
        const id = this._actief(); if (!id) return;
        return this._svc("media_player", el.dataset.s, {}, { entity_id: id });
      }
      case "groep": {
        const leider = this._actief(), id = el.dataset.e, groep = this._groep(leider);
        if (groep.includes(id)) {
          if (groep.length === 1) return;
          return this._svc("media_player", "unjoin", {}, { entity_id: id });
        }
        return this._svc("media_player", "join", { group_members: [id] }, { entity_id: leider });
      }
      case "verplaats": {
        const bron = this._actief();
        return this._svc("music_assistant", "transfer_queue", { source_player: bron, auto_play: true }, { entity_id: el.dataset.e });
      }
      case "radiomodus": this._radioModus = !this._radioModus; return this._tekenDetail();
      case "mtab": this._muziekTab = el.dataset.k; this._tekenDetail(); return this._laadMuziek(this._muziekTab);
      case "bron": this._bron = el.dataset.k; this._muziekTab = this._bron === "ma" ? "radio" : "sp_playlists"; this._tekenDetail(); return this._laadMuziek(this._muziekTab);
      case "zoek": return this._zoek();
      case "speel": {
        const it = this._muziekItems[(this._bron || "ma") + ":" + this._muziekTab]?.[+el.dataset.i]; const id = this._actief(); if (!it || !id) return;
        const data = { media_id: it.uri, media_type: it.media_type, enqueue: "replace" };
        if (this._radioModus && it.media_type !== "radio") data.radio_mode = true;
        try { await this._hass.callService("music_assistant", "play_media", data, { entity_id: id }); }
        catch (err) {
          if (!it.url) return this._toast("Afspelen lukte niet: " + (err.message || err));
          return this._svc("music_assistant", "play_media", { ...data, media_id: it.url }, { entity_id: id });
        }
        return;
      }
    }
  }
  _balkStart(e, el) {
    this._balk = { el, x0: e.clientX, y0: e.clientY, bewogen: false, id: e.pointerId };
    this._busyUntil = Date.now() + 60000;
  }
  _balkPct(e, el) { const r = el.getBoundingClientRect(); return Math.round(Math.min(100, Math.max(1, ((e.clientX - r.left) / r.width) * 100))); }
  _balkBeweeg(e) {
    const b = this._balk; if (!b || e.pointerId !== b.id) return;
    if (!b.bewogen) {
      if (Math.abs(e.clientY - b.y0) > 12 && Math.abs(e.clientY - b.y0) > Math.abs(e.clientX - b.x0)) { this._balk = null; this._busyUntil = Date.now() + 500; return; }
      if (Math.abs(e.clientX - b.x0) < 8 || !b.el.dataset.dimbaar) return;
      b.bewogen = true; b.el.classList.add("sleept"); try { b.el.setPointerCapture(e.pointerId); } catch (_) {}
    }
    const pct = this._balkPct(e, b.el);
    b.pct = pct; b.el.style.setProperty("--p", pct + "%");
    b.el.querySelector("b").textContent = pct + "%";
  }
  async _balkEinde(e) {
    if (this._drag) { this._drag = false; this._busyUntil = Date.now() + 1500; }
    const b = this._balk; if (!b || e.pointerId !== b.id) return;
    this._balk = null; b.el.classList.remove("sleept");
    this._busyUntil = Date.now() + 1500;
    const id = b.el.dataset.e, soort = b.el.dataset.bar;
    if (b.bewogen) {
      if (soort === "lamp") return this._svc("light", "turn_on", { brightness_pct: b.pct }, { entity_id: id });
      return this._svc("media_player", "volume_set", { volume_level: b.pct / 100 }, { entity_id: id });
    }
    if (soort === "lamp") { b.el.classList.toggle("aan"); return this._svc(id.split(".")[0], "toggle", {}, { entity_id: id }); }
    return this._actie("groep", b.el);
  }
  _invoer(e) {
    const r = e.target; if (r.type !== "range") return;
    r.style.setProperty("--v", r.value + "%");
    const b = r.parentElement.querySelector("b"); if (b) b.textContent = r.value + "%";
  }
  _wijzig(e) {
    const r = e.target; this._busyUntil = Date.now() + 1500;
    if (r.dataset.vol) this._svc("media_player", "volume_set", { volume_level: +r.value / 100 }, { entity_id: r.dataset.vol });
    if (r.dataset.dim) this._svc("light", "turn_on", { brightness_pct: +r.value }, { entity_id: r.dataset.dim });
  }
}

customElements.define("huispaneel-card", HuispaneelCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "huispaneel-card", name: "Huispaneel", description: "Tablet-huisbediening in pantherprint en liquid glass: energie, warmte, verlichting en muziek.", preview: false });
console.info(`%c HUISPANEEL %c ${HP_VERSIE} `, "background:#b06d2a;color:#fff8ee;font-weight:700", "background:#1b120a;color:#f2c46d");
