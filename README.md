<img src="brand/icon.png" alt="Huispaneel" width="96" align="right">

# Huispaneel

[![Openen in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Fripistack&repository=Home-Display&category=plugin)
[![Dashboards openen](https://my.home-assistant.io/badges/lovelace_dashboards.svg)](https://my.home-assistant.io/redirect/lovelace_dashboards/)

Dashboardkaart voor Home Assistant om een tablet als vaste huisbediening te gebruiken. Eén scherm voor energie (zon, accu, net, stroomprijs), warmte (thermostaat en warmtepomp), verlichting en muziek via Music Assistant. Thema: pantherprint met liquid glass. Elke tegel opent een detailscherm.

**Versie: 0.2.0**

## Installatie

1. Klik op **Openen in HACS** hierboven (of HACS → ⋮ → *Aangepaste repositories* → `https://github.com/Fripistack/Home-Display`, type *Dashboard*) en installeer **Huispaneel**. HACS voegt de kaart zelf toe als resource.
2. Ververs de browser (of herstart de app).
3. Instellingen → Dashboards → **Dashboard toevoegen** → *Nieuw dashboard vanaf nul*, bijvoorbeeld **Huispaneel**.
4. Open het, ✏️ bewerken → ⋮ → **Ruwe configuratie-editor**, plak dit en sla op:

```yaml
views:
  - title: Huis
    path: huis
    type: panel
    cards:
      - type: custom:huispaneel-card
```

Alle entiteiten van dit huis staan als standaard in de kaart. Wijkt iets af, vul dan alleen dat deel in (zie hieronder).

Zonder HACS: zet `dist/huispaneel-card.js` in `/config/www/huispaneel/` en voeg bij Dashboards → ⋮ → *Resources* toe: `/local/huispaneel/huispaneel-card.js?v=0.2.0` (JavaScript-module).

## Alle instellingen (alleen invullen wat afwijkt)
```yaml
weer: weather.forecast_thuis
prijs: sensor.frank_current_price
energie:
  pv: sensor.pv_omvormer_total_pv_power
  accu_soc: sensor.pv_omvormer_battery_soc
  accu_vermogen: sensor.energy_battery_pv_omvormer_battery_discharge_power_pv_omvormer_battery_charge_power_net_power
  accu_laden_positief: true      # false als je sensor negatief is bij laden
  net: sensor.kwh_meter_vermogen
  net_afname_positief: true      # false als je sensor negatief is bij afname
  huis: ""
  accu_capaciteit_kwh: 16
warmte:
  thermostaat: climate.thermostaat_t6_thermostat
  wp_aan: switch.technische_ruimte_warmtepomp_warmtepomp_aan
  bediening: switch.technische_ruimte_warmtepomp_bediening_toestaan
  compressor: binary_sensor.technische_ruimte_warmtepomp_22_compressor
  cop: sensor.technische_ruimte_warmtepomp_42_cop_compressor
  vermogen: sensor.technische_ruimte_warmtepomp_44_power_input
  warmte: sensor.technische_ruimte_warmtepomp_43_heat_output
  aanvoer: sensor.technische_ruimte_warmtepomp_02_outlet_water_temperature
  retour: sensor.technische_ruimte_warmtepomp_01_inlet_water_temperature
  buiten: sensor.technische_ruimte_warmtepomp_03_ambient_temperature
  frequentie: sensor.technische_ruimte_warmtepomp_13_compressor_running_frequency
  stooklijn: number.technische_ruimte_warmtepomp_53_heating_curve_factor
  circulatiepomp: binary_sensor.technische_ruimte_warmtepomp_23_circulation_pump
  ventilator: binary_sensor.technische_ruimte_warmtepomp_24_fan_motor
  verbinding: binary_sensor.technische_ruimte_warmtepomp_verbinding_warmtepomp
  setpoint: number.technische_ruimte_warmtepomp_50_setpoint_heating
  debiet: sensor.technische_ruimte_warmtepomp_08_water_flow_rate
  status: sensor.wp_status            # optioneel
  starts: sensor.wp_starts_vandaag    # optioneel
  energie_vandaag: sensor.wp_energie_vandaag  # optioneel
verlichting:                     # weglaten = alle lampen automatisch
  - light.hoeklampje
  - entity: light.keukenlicht
    naam: Keuken
muziek:
  spelers:                       # weglaten = alle Music Assistant-spelers automatisch
    - media_player.platenspeler
    - media_player.sonos_move
  standaard: media_player.platenspeler
hoogte: 100vh                    # optioneel, bijv. als de kopbalk verborgen is
```

## Hoe het werkt
- **Tegel aantikken** opent het detailscherm; *Terug* of naast het paneel tikken sluit het.
- **Lampen**: tik = aan/uit. *Alles uit* vraagt om een tweede tik. Dimmers in het detailscherm.
- **Thermostaat**: +/− in stappen van 0,5 °C; wordt na 1,2 s in één keer naar de T6 gestuurd.
- **Warmtepomp aan/uit**: twee keer tikken. De kaart zet *Bediening toestaan* alleen tijdens het schakelen aan en daarna direct weer uit.
- **Muziek** (Music Assistant): speakers aantikken = groeperen/loskoppelen, volume per speaker, ⇄ = wachtrij naar die speaker verplaatsen. Tabbladen Radio / Playlists / Albums tonen je **favorieten** uit Music Assistant; *Zoeken* doorzoekt alles. *Radiomodus* laat na een nummer of playlist doorspelen met vergelijkbare muziek.
- **Energie-detail**: stroomprijs 24 uur terug en 24 uur vooruit (nu in het midden), en accu % en zon van de afgelopen 24 uur op dezelfde tijdas.

## Tablet als vaste huisbediening
- Open het dashboard in de Home Assistant-app of in *Fully Kiosk Browser* (Android).
- Kopbalk en zijbalk verbergen kan met **Kiosk Mode** uit HACS; zet dan `hoogte: 100vh`.
- Scherm laten aanblijven: in de HA-app (Android) via Instellingen → *Scherm aan houden*, op iPad via Instellingen → Scherm → Automatisch vergrendelen: Nooit.

## Versiegeschiedenis

### 0.2.0
- Energie-detail: stroomprijs over 48 uur, 24 uur terug en 24 uur vooruit, met de nu-lijn in het midden. Het verleden komt uit de geschiedenis van de prijssensor, de toekomst uit de prijslijst (morgen zodra Frank Energie die publiceert).
- Accu en zon over de afgelopen 24 uur op dezelfde tijdas, met dagnamen om middernacht.
- Warmte: geanimeerde installatie (buitenunit met draaiende ventilator, leidingen met aanvoer/retour, buffervat met temperatuurkleur, circulatiepomp) in de tegel en groot in het detailscherm.
- Nieuwe ESPHome-entiteiten als standaard: circulatiepomp, ventilator, verbinding, setpoint verwarmen, debiet. Optioneel uit het warmtepomp-package: status ("Pendelt"), starts en verbruik vandaag.
- Animaties lopen naadloos door als de kaart nieuwe waarden tekent.

### 0.1.1
- Music Assistant-spelers worden nu ook gevonden als de app geen platforminformatie meegeeft (entiteitenregister wordt opgevraagd).
- Warmtepomp-entiteiten met een ander voorvoegsel (bijv. `wp_tuyapoort_…`) worden automatisch gevonden.
- Tegels tonen welke entiteit niet gevonden is, zodat je weet wat je in de config moet aanpassen.
- Verlichtingsstrook neemt niet meer onnodig veel hoogte in.

### 0.1.0
- Eerste versie: energie met stroomschema, accu/zon-grafiek van vandaag en prijzen per kwartier; warmte met T6-thermostaat en veilig schakelen van de warmtepomp; verlichting met dimmers en *Alles uit*; muziek via Music Assistant (groeperen, volume per speaker, favorieten, zoeken, radiomodus, wachtrij verplaatsen).
