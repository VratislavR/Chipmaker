# CHIPMAKER – From Wafer to Chip (prototyp 0.5)

**Autor:** Ing. Vratislav Režo, PhD.  
© 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené – pozri [LICENSE](LICENSE).

Vzdelávacia 2D hra v prehliadači (po slovensky). Hráč sa ako technik pohybuje po šiestich halách polovodičovej fabriky a v správnom poradí vykoná **36 výrobných a inšpekčných krokov**: od kremenného piesku až po zapuzdrený a otestovaný **planárny NMOS tranzistor**. Po každom kroku sa vpravo prekreslí rez waferom.

Hra je čisté HTML + CSS + JavaScript (Canvas 2D). Nepotrebuje build ani server.

## Spustenie
- **Lokálne:** otvor `index.html` v prehliadači.
- **Online (GitHub Pages):** `https://vratislavr.github.io/Chipmaker/`, keď sú Pages zapnuté (pozri nižšie).

### Zapnutie GitHub Pages (jednorazovo)
1. Pri bezplatnom účte musí byť repozitár **verejný**: *Settings → General → Danger Zone → Change visibility → Public*. Pages zo súkromného repozitára vyžadujú platený plán GitHub Pro.
2. Otvor *Settings → Pages → Build and deployment → Source: Deploy from a branch*.
3. Vyber branch `main` a priečinok `/ (root)` a klikni na *Save*.
4. Po 1–2 minútach bude hra na `https://vratislavr.github.io/Chipmaker/`. V adrese záleží na veľkých a malých písmenách názvu repozitára.

## Ovládanie
- `W A S D` alebo šípky: pohyb, `E`: interakcia, `ESC`: zavretie okna.
- Na mobile: smerový ovládač a tlačidlo INTERACT.
- Oranžová šípka a minimapa ukazujú zariadenie pre ďalší krok. Kliknutím na hotový krok v ľavom paneli si zopakuješ jeho vysvetlenie.
- Progres a XP sa ukladajú v prehliadači (`localStorage`). Tlačidlo RESTART ich zmaže.

## Praktické úlohy (interaktívne animácie)
Každý z 36 krokov má praktickú úlohu medzi vysvetlením a kontrolnou otázkou. Úspešná úloha dáva +50 XP. Dá sa aj preskočiť, napríklad pri ovládaní bez myši. Po dokončení kroku si úlohu môžeš zopakovať cez ľavý panel → **UKÁŽKA PROCESU**.

Úlohy používajú zjednodušené fyzikálne modely, napríklad Deal–Grove pri oxidácii, h ∝ 1/√ω pri nanášaní rezistu, R = k₁λ/NA, r ∝ √m/B v separačnom magnete a R□ = 4,53·U/I. Chybné nastavenie skončí realistickou chybou s vysvetlením:

| Krok | Čo hráč robí |
|---|---|
| Siemens, CZ ťahanie, pílenie ingotu, CMP | nastaví teplotu, rýchlosť ťahania, posuv alebo prítlak a drží proces |
| Vstupná kontrola, ADI, RTG/SAT | hľadá častice a defekty, prepína svetlé/tmavé pole a RTG/SAT |
| RCA čistenie | ponára kazetu do kúpeľov v správnom poradí |
| Oxidácie | volí suchú alebo vlhkú atmosféru a HCl, zastaví pri cieľovej hrúbke |
| Elipsometria | fituje model hrúbky na namerané spektrum |
| Nanášanie rezistu | dávkuje rezist, nastaví otáčky a roztočí spin coater |
| Litografie 1–4 | zarovná značky masky (overlay), nastaví dávku a exponuje |
| Leptania | zastaví v koncovom bode (kvapka vody pri BOE, signál OES pri RIE) |
| Asher, LPCVD, PECVD, naprašovanie | nastaví teplotu, RF výkon, tlak Ar alebo magnetrón a deponuje |
| CD-SEM | posúva kurzory na hrany hradla |
| Implantácia | nastaví magnet tak, aby prešli len As⁺, a dávkuje |
| RTA, legovanie | udrží teplotu v okne počas požadovaného času |
| Štvorbodová sonda, wafer prober | prikladá sondu alebo hrotovú kartu a vyhodnotí meranie |
| Pílenie, die attach, wire bonding | reže drážky, osádza dobrý čip, spája pady s vývodmi a robí pull test |
| Zapuzdrenie, finálny test | nastaví tlak lisu, triedi čipy do BIN 1/2 podľa U_th a I_off |

Ovládanie úloh: myš alebo dotyk, **medzerník** pre podržanie procesu, **šípky** pri zarovnávaní masky, sondy a kurzorov.

## Herný svet
Zariadenia sú nakreslené v pohľade zhora podľa reálnych predlôh. Napríklad Siemensov reaktor má oceľový zvon, CZ puller ťahaciu komoru nad pecou, CMP dva leštiace taniere a RCA linka rad kúpeľov. Pece majú vodorovné kremenné trubice, stepper šošovkový stĺp a EFEM, RIE a PECVD sú klastrové nástroje s transferovou komorou a implantér má celú dráhu lúča so separačným magnetom. Wire bonder má zásobníky leadframov, lis stĺpy a RTG kabínu so značkou žiarenia. Signálny stĺpik zariadenia svieti oranžovo pri ďalšom kroku a zeleno, keď sú jeho kroky hotové.

Technik v kombinéze má animáciu chôdze do 4 smerov a v rukách nesie materiál podľa fázy výroby: polykremíkové tyče, ingot, wafery v priehľadnom boxe s kazetou, wafer na dicing ráme, zásobník leadframov a zásobník hotových čipov.

| Hala | Zariadenia |
|---|---|
| A – Wafer supply (upstream) | Siemensov reaktor, CZ puller, drôtová píla, lapovanie a CMP, vstupná kontrola |
| B – Wet & thermal | RCA mokrá linka, oxidačná pec, LPCVD pec, RTP, legovacia pec |
| C – Lithography (žlté svetlo) | coat/develop track, i-line stepper, optická inšpekcia (ADI) |
| D – Etch · implant · depo | RIE, O₂ asher, iónový implantér, PECVD, magnetrónové naprašovanie |
| E – Metrology & test | elipsometer, štvorbodová sonda, CD-SEM, wafer prober |
| F – Assembly & test (back-end) | pílenie, die bonder, wire bonder, lis na zapuzdrenie, RTG/SAT, finálny test |

## Technologická trasa (overená)
Postup je klasický zjednodušený planárny NMOS proces s **5 maskami** a Al metalizáciou. Takto sa uvádza vo vysokoškolských učebniciach (Jaeger: *Introduction to Microelectronic Fabrication*; Plummer, Deal, Griffin: *Silicon VLSI Technology*; Sze: *Semiconductor Devices*). Parametre sú overené voči prednáškam B-TECH „Polovodičové technológie“: výroba waferov, depozičné procesy, tvarovanie tenkých vrstiev, kontrola kvality 1 a 2, osadzovanie čipu, púzdrenie a výrobné procesy.

| # | Fáza | Krok | Zariadenie | Kľúčové parametre |
|---:|---|---|---|---|
| 1 | Upstream | Polykremík 9N (Siemens) | SIE-01 | SiHCl₃ + H₂ → Si + 3HCl, ~1 100 °C |
| 2 | Upstream | Monokryštál Czochralski | CZ-02 | 5–150 mm/h, 10–100 ot/min, p-typ (B), (100) |
| 3 | Upstream | Rezanie ingotu | SAW-03 | notch/ploška, strata až ~30 % |
| 4 | Upstream | Lapovanie, leptanie, CMP | CMP-04 | 725/775 µm, zrkadlový povrch |
| 5 | Upstream | **Vstupná kontrola** | QC-05 | častice, ρ štvorbodovou sondou, TTV |
| 6 | FEOL | RCA čistenie | WET-11 | SC-1, HF dip, SC-2, 75–80 °C |
| 7 | FEOL | Poľný oxid (vlhká oxidácia) | OX-12 | ~1 000 °C, 0,3–1 µm, Deal–Grove |
| 8 | FEOL | **Elipsometria** | ELP-41 | hrúbka a index lomu |
| 9 | FEOL | Litografia 1 – nanesenie rezistu | TRK-21 | HMDS, spin coating, soft bake |
| 10 | FEOL | Litografia 1 – expozícia, vyvolanie (aktívna oblasť) | STP-22 | i-line 365 nm, R = k₁λ/NA |
| 11 | FEOL | **Kontrola po vyvolaní (ADI)** | ADI-23 | optika ~200 nm, overlay, rework |
| 12 | FEOL | Leptanie oxidu | WET-11 | BOE/HF, izotropné, selektívne |
| 13 | FEOL | Odstránenie rezistu | ASH-32 | O₂ plazma |
| 14 | FEOL | Hradlový oxid (suchá oxidácia) | OX-12 | 900–1 000 °C, 10–50 nm, HCl |
| 15 | FEOL | Polykremík LPCVD | CVD-13 | SiH₄, ~620 °C, 0,1–1 Torr |
| 16 | FEOL | Litografia 2 – hradlo | STP-22 | CD = dĺžka hradla |
| 17 | FEOL | Leptanie poly (RIE) | RIE-31 | Cl₂/HBr, anizotropné, stop na oxide |
| 18 | FEOL | **CD-SEM** | SEM-43 | meranie dĺžky hradla |
| 19 | FEOL | Implantácia S/D n⁺ (samozarovnaná) | IMP-33 | As⁺ 30–80 keV, 10¹⁵–5·10¹⁵ cm⁻², náklon 7° |
| 20 | FEOL | Aktivačné žíhanie RTA | RTP-14 | ~1 000 °C, sekundy |
| 21 | FEOL | **Vrstvový odpor** | 4PP-42 | R□ = 4,53·U/I |
| 22 | BEOL | Medzivrstvové dielektrikum | PECVD-34 | SiO₂, 300–400 °C |
| 23 | BEOL | Litografia 3 – kontakty | STP-22 | |
| 24 | BEOL | Leptanie kontaktov | RIE-31 | CF₄/CHF₃ |
| 25 | BEOL | Naprašovanie Al-Si(-Cu) | PVD-35 | DC magnetrón, Ar⁺ |
| 26 | BEOL | Litografia 4 – kov | STP-22 | |
| 27 | BEOL | Leptanie kovu | RIE-31 | Cl₂/BCl₃ |
| 28 | BEOL | Legovanie vo formovacom plyne | ALY-15 | 400–450 °C, N₂/H₂ |
| 29 | BEOL | Pasivácia Si₃N₄ + otvorenie padov (maska 5) | PECVD-34 | bariéra proti vlhkosti a Na⁺ |
| 30 | Test | **Wafer sort** | PRB-44 | U_th, I_D, zvody, mapa waferu |
| 31 | Back-end | Stenčenie a pílenie | DCS-51 | diamantový kotúč, vodné chladenie |
| 32 | Back-end | Die attach + AOI | DB-52 | Ag-epoxid / spájka / Ag spekanie |
| 33 | Back-end | Wire bonding + pull/shear test | WB-53 | Au/Cu guľôčkový, Al klinový |
| 34 | Back-end | Zapuzdrenie (transfer molding) | MLD-54 | EMC ~175 °C, post-mold cure |
| 35 | Back-end | **RTG a SAT** | XR-55 | voidy < 5 %, delaminácia |
| 36 | Back-end | **Finálny test** | FT-56 | parametrický test, burn-in, EMMI |

Tučne sú inšpekčné a metrologické kroky.

### Vedomé zjednodušenia
- Izolácia hrubým poľným oxidom namiesto LOCOS/STI. Chýba implantácia na nastavenie prahového napätia, channel-stop, LDD a spacery.
- Každý litografický cyklus po 1. maske je zlúčený do jedného kroku. Odstránenie rezistu po leptaní je pri krokoch 17, 24 a 27 uvedené iba v texte.
- Upstream (hala A) a back-end (hala F) v skutočnosti prebiehajú u iných firiem: výrobca waferov a OSAT. Triedy ISO pri halách sú ilustračné.
- Medzi podkladmi a učebnicami sa líšia dva údaje. Prídavok HCl pri oxidácii uvádzajú podklady B-TECH ako 3–8 %, bežná prax je ~1–3 %; hra uvádza „niekoľko %“ a oba údaje. Tlak CVD v podkladoch (1–700 Torr) platí pre APCVD; pri LPCVD je ~0,1–1 Torr.

Nejde o výrobný recept ani náhradu priemyselnej procesnej dokumentácie.

## Súbory
- `index.html` – rozhranie
- `style.css` – dizajn
- `data.js` – haly, zariadenia a 36 krokov (texty, parametre, otázky)
- `game.js` – herná logika, kamera, kolízie, minimapa, rez waferom
- `labs.js` – praktické úlohy a ich engine
- `tests/check-data.js` – kontrola konzistencie dát (`node tests/check-data.js`)
- `tests/check-layout.js` – kontrola rozmiestnenia zariadení: bez prekrytí, mimo dverí (`node tests/check-layout.js`)
- `tests/check-labs.js` – simulácia riešenia každej úlohy a typických chýb (`node tests/check-labs.js`)

## Autorské práva
© 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené.

Autorom aplikácie vrátane kódu, textov, otázok, grafiky a interaktívnych úloh je Ing. Vratislav Režo, PhD. Bez jeho písomného súhlasu je zakázané dielo kopírovať, upravovať alebo šíriť. Spustenie hry na zverejnenej adrese na osobné štúdium je dovolené. Verejný repozitár neznamená udelenie licencie. Podrobnosti sú v súbore [LICENSE](LICENSE).
