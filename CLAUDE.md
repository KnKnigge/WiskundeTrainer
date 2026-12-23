# Wiskundetrainer: projectbrief

Lees dit bestand aan het begin van elke sessie. Het bevat de keuzes van de opdrachtgever (een wiskundedocent). Wijk er niet van af zonder het eerst te vragen.

## 1. Doel

Een oefenapp voor wiskunde voor leerlingen in het voortgezet onderwijs. Leerlingen kunnen zelfstandig en vrijwillig bijna oneindig oefenen met herhaalbare basisvaardigheden, en leren van hun fouten dankzij duidelijke, gerichte feedback.

Het eerste doel over een paar maanden: een gratis testversie die de eigen leerlingen van de docent kunnen gebruiken. Een Play Store-versie komt pas later, als de webversie goed werkt.

## 2. Gebruik en doelgroep

- Leerlingen oefenen op eigen initiatief, niet verplicht. Er is dus geen controle door de docent, geen huiswerkfunctie en geen docentenoverzicht.
- De app is niet gekoppeld aan een lesmethode (Getal & Ruimte, Moderne Wiskunde, enz.).
- Leerlingen zijn minderjarig. Verzamel daarom geen persoonsgegevens, gebruik geen accounts, geen advertenties en geen externe trackers. Voortgang blijft alleen lokaal op het toestel (localStorage).
- Leerlingen gebruiken zelf een rekenmachine en zelf uitwerkpapier. De app biedt geen rekenmachine.

## 3. Niveaus en methodes

De leerling kiest zelf een **niveau** en, waar er meer zijn, een **methode**. Dit zijn twee aparte keuzes.

- Niveaus staan in de app uitgeschreven met leerjaar, bijvoorbeeld: **3 Basis, 3 Kader, 3 Mavo, 3 Havo**. Later komen er meer.
- Per onderwerp heeft elk niveau een standaardmethode. Later kan de leerling een andere methode kiezen; nu heeft elk niveau per onderwerp één methode en is er nog geen keuze (behalve bij kwadratische vergelijkingen in klas 3 en 4 Mavo, bij het openen van de uitleg).
- Voorbeeld bij haakjes wegwerken: 3 GT-leerlingen zien de vermenigvuldigingstabel, bij H2/3 zien ze de papegaaienbek.
- Elke methode heeft zijn eigen uitleg en eigen foutherkenning.
- Begin per onderwerp met één methode. Bouw de structuur wel zo dat er later makkelijk een tweede bij kan.
- Welke niveaus en methodes er in de eerste versie zitten, bepaalt de docent (zie "Open punten").

## 4. Onderwerpen

Fase 1 (in deze volgorde bouwen, één onderwerp tegelijk helemaal af):

1. Stelling van Pythagoras
2. Sinus, cosinus, tangens (ezelsbruggetje: **SOL CAL TOA**)
3. Vergelijkingen oplossen
4. Ontbinden in factoren

Op het startscherm staat daarnaast een kaart "Meer volgt". Leerlingen kiezen zelf welk onderwerp ze oefenen, er is geen vaste volgorde. Onderwerpen worden niet door elkaar geoefend (later: zelf toetsen samenstellen).

## 5. De oefensessie

- Eén onderwerp per sessie, een oneindige stroom opgaven.
- Na elke 10 opgaven volgt een korte evaluatie (aantal goed, welke fouten het vaakst voorkwamen). Daarna kan de leerling doorgaan of stoppen. Kiest de leerling bij een onderwerp met veel onderdelen (vergelijkingen klas 3) één onderdeel, dan al **na 5 opgaven**; alle varianten van dat onderdeel komen in die 5 voorbij. Bij "Alles door elkaar" blijft het 10. Bovenaan staat "Opgave 1 van 10" (of van 5); na de evaluatie begint het weer bij 1.
- Tijdens het oefenen **geen hulp**. De leerling vult het antwoord in en krijgt direct te zien of het goed is.
- Na een fout mag de leerling **één keer** het antwoord herzien. Daarbij krijgt hij korte feedback (bijvoorbeeld de tip bij een herkende veelgemaakte fout). Er is **geen** knop "Laat antwoord zien" (daar leert de leerling niet van). In plaats daarvan is er een knop "Uitleg bekijken" die de uitlegmodus voor de huidige opgave start; die opgave telt dan als fout. Is ook de herkansing fout, dan ziet de leerling het goede antwoord, met een knop voor de uitleg bij die opgave en een knop "Volgende opgave".
- Er is geen "beheerst"-begrip. De leerling bepaalt zelf wanneer het genoeg is.
- Geen spelelementen: geen punten, streaks of badges.
- Geen tijdsdruk in fase 1. Bouw de structuur wel zo dat een tijdmodus voor de hogere jaren (examentraining) er later bij kan.

## 6. Antwoorden controleren

- Alleen het **eindantwoord** wordt gecontroleerd, geen tussenstappen.
- Afronden op **één decimaal** als dat nodig is.
- Accepteer komma en punt als decimaalteken. Het antwoord mag ook met spaties of een eenheid erachter staan.
- **Geen marge**: het antwoord moet precies goed afgerond zijn, anders controleren we het afronden niet (besluit docent, dec. 2026). Houd de marge wel als instelling in de code, standaard 0.
- Controleer equivalente vormen waar relevant (bijvoorbeeld x = 3 en 3 = x, of (x+2)(x+3) en (x+3)(x+2)).

## 7. Foutherkenning en feedback (het hart van de app)

Bij elke opgave berekent de app niet alleen het goede antwoord, maar ook de antwoorden die bij **veelgemaakte fouten** horen. Komt het antwoord van de leerling daarmee overeen, dan krijgt hij meteen een gerichte tip voor die fout.

Voorbeelden:

- Goniometrie: tan gebruikt in plaats van tan⁻¹; O en A verwisseld; rekenmachine op radialen in plaats van graden.
- Pythagoras: a² + b² gedaan terwijl de rechthoekszijde gezocht wordt; vergeten de wortel te nemen.
- Vergelijkingen: tekenfout bij het verplaatsen over het =-teken.

De volledige foutenlijst per onderwerp komt van de docent (zie "Open punten"). Elke fout krijgt een vaste code, zodat we ook kunnen bijhouden welke fout het vaakst voorkomt.

## 8. Uitlegmodus

Maakt een leerling **meerdere fouten achter elkaar** binnen één onderwerp (aanname: 3), dan verschijnt een uitlegmodus. Daarin wordt de leerling stap voor stap geholpen met een voorgeprogrammeerd schema.

Voorbeeld Pythagoras:

1. Tik de rechthoekszijden aan en de langste zijde (schuine zijde).
2. Welke zijde is onbekend?
3. Vul het schema in (formule opstellen).
4. Reken uit en rond af.
5. Daarna komt een nieuwe opgave.

De uitlegmodus is een eigen scherm met een interactieve figuur. De exacte stappen per onderwerp en methode komen van de docent.

## 9. Toon en uiterlijk

- **Toon:** informeel, bemoedigend en kort. Spreek de leerling aan met "je". Voorbeeld: "Bijna! Kijk nog eens naar de schuine zijde."
- **Sfeer:** rustig en overzichtelijk. Weinig elementen per scherm.
- **Startscherm:** er bestaat al een prototype (huidige `index.html`). Ontwerprichting: ruitjespapier-achtergrond, donkerblauwe inkt, gele markeerstift als accent voor het geselecteerde, lettertype Bricolage Grotesque met een systeemfont als reserve. Licht en donker thema via `prefers-color-scheme`.
- **Telefoon eerst:** ontwerp voor een smal scherm; knoppen minimaal 44 px hoog. Het moet ook goed werken op laptop en Chromebook.
- Formules worden netjes weergegeven met eigen HTML en CSS (breuken, wortels, kwadraten); KaTeX bleek niet nodig.
- Toegankelijkheid (dyslexie, kleurenblindheid) is nu niet nodig, maar gebruik normaal contrast en semantische HTML.

## 10. Technische keuzes

- Statische webapp, **geen server en geen database**. Alle opgaven worden in de browser gegenereerd.
- TypeScript met Vite. Houd het eenvoudig en vermijd onnodige afhankelijkheden.
- Hosting: Cloudflare Pages, gekoppeld aan deze GitHub-repository (branch `main`). Build-commando `npm run build`, uitvoermap `dist`. Online adres: https://wiskundetrainer.kevinknigge.workers.dev (proefpagina voor de docent: `/dev/pythagoras.html`).
- Lettertype Bricolage Grotesque zit in de app zelf (npm-pakket `@fontsource-variable/bricolage-grotesque`), niet via Google Fonts: geen gegevens naar buiten en werkt offline.
- Installeerbaar op het beginscherm (PWA) met werking zonder internet. Zonder extra pakketten: `public/manifest.webmanifest`, het icoon (gemaakt met `node scripts/make-icons.mjs`) en een service worker (`src/pwa/`) die bij elke build de lijst met bestanden en een nieuw versienummer krijgt. Na een nieuwe versie online krijgt de leerling die automatisch bij de volgende keer openen. De service worker controleert of elk bestand echt klopt (Cloudflare stuurt voor een ontbrekend bestand de startpagina), houdt de vorige versie nog even vast, en als een script toch niet laadt, ruimt `src/pwa/recover.js` de bewaarde bestanden op en laadt de pagina één keer opnieuw (het niveau en de keuzes blijven staan). Een nieuwe pagina moet ook in `OFFLINE_PAGES` in `vite.config.ts`. Cloudflare voegt bij het bouwen eigen bestanden toe (`wrangler.json`, `.assetsignore`); die horen niet in de offline lijst (`src/pwa/offline-files.ts`), anders mislukt het installeren. Controleer offline werken en bijwerken daarom altijd ook op het online adres.
- Later, pas na akkoord van de docent: verpakken als Android-app met Capacitor voor de Play Store. Alle bestanden zitten dan in de app zelf.
- Code, bestandsnamen en commentaar in het Engels. **Alle teksten die de leerling ziet staan in aparte taalbestanden** (nu `nl`; in de HTML-pagina's staan verwijzingen zoals `{{home.lead}}`, die `vite.config.ts` invult), zodat later Engels of een eenvoudiger Nederlands voor NT2-leerlingen kan worden toegevoegd zonder de code aan te passen.

### Structuur per onderwerp

Elk onderwerp is een eigen map met altijd dezelfde onderdelen:

1. **Generator:** maakt opgaven per niveau, met "mooie" getallen (bijvoorbeeld Pythagorese drietallen of antwoorden die netjes afronden).
2. **Controle:** beoordeelt het antwoord.
3. **Foutdiagnose:** herkent de veelgemaakte fouten en kiest de juiste tip.
4. **Uitleg:** de stappen voor de uitlegmodus.
5. **Tests:** zie onder.

### Tests

Per onderwerp een geautomatiseerde test die bijvoorbeeld 1000 opgaven per niveau genereert en controleert dat elke opgave oplosbaar is, het antwoord klopt, het afgeronde antwoord eenduidig is en de foutantwoorden afwijken van het goede antwoord (anders is een fout niet te herkennen).

## 11. Wat we nu niet bouwen

Accounts, docentenoverzicht, spelelementen, tijdsdruk, zelf toetsen samenstellen, meer talen, toegankelijkheidsaanpassingen, de Play Store-versie. Bereid de structuur er waar het kan wel op voor, maar bouw het niet.

## 12. Werkafspraken

- Begin met **één onderwerp helemaal af** (Pythagoras: generator, controle, foutdiagnose, uitlegmodus, tests, online). Pas daarna de volgende. Het patroon van de eerste module is het sjabloon voor de rest.
- Werk in kleine stappen met duidelijke commits. Zet na elke werkende stap de wijzigingen op GitHub, zodat Cloudflare ze online zet.
- Leg uit wat je doet en waarom, in gewoon Nederlands. De docent is geen programmeur.
- Vraag bij een keuze die de didactiek raakt altijd eerst aan de docent. Verzin geen wiskundige uitleg of foutregels zelf; gebruik die van de docent.
- Als iets in dit bestand onduidelijk of tegenstrijdig is: vraag het, en leg het antwoord daarna hier vast.

## 13. Besluiten van de docent (december 2026)

- **Naam van de app:** Wiskunde Trainer.
- **Pakketnaam** (Play Store): later beslissen, pas bij de Android-versie.
- **Niveaus:** **Kader 1 t/m 4, Mavo 1 t/m 4, Havo 1 t/m 5** (bijv. "3 Mavo"). Op het startscherm drie knoppen **Kader, Mavo, Havo**; een tik opent in de pagina zelf (geen pop-up van de telefoon) een menuutje met knoppen per leerjaar in dezelfde stijl. De knop van het gekozen niveau is geel en toont het niveau. Een nieuwe leerling heeft **nog geen niveau**: bij Onderwerpen staat dan alleen "Kies eerst jouw niveau"; na de keuze verschijnen de onderwerpen van dat niveau. Eerst alleen 3 Mavo; de rest toegevoegd op verzoek van de docent (dec. 2026).
- **Onderwerp per niveau:** een onderwerp kan bij een niveau ontbreken; de kaart is dan niet zichtbaar op het startscherm. **Rekenen met getallen**: 1 Kader, 1 Mavo en 1 Havo (zie hieronder). Doel van de docent (dec. 2026): minimaal 2 onderwerpen per niveau per leerjaar. Pythagoras: vanaf de 2e klas. Goniometrie: alleen 3/4 Kader en 3/4 Mavo; in de 3e klas heet het onderwerp **Tangens** ("Bereken zijden en hoeken met TOA."). Vergelijkingen oplossen: 1 en 2 Kader en Mavo te oefenen (eerste module van de 1e klas); ook 3/4 Kader en 3/4 Mavo; 2 en 3 Havo als **Lineaire vergelijkingen** (zie hieronder); bij 4 en 5 Havo staat het als "Binnenkort". Ontbinden in factoren: alleen Havo vanaf de 2e klas (Kader en Mavo hebben het niet nodig).
- **Methode Pythagoras (2, 3 en 4 Kader, 2, 3 en 4 Mavo, 2 Havo):** het kwadratenschema (tabel met de drie zijden, hun kwadraten en een optel- of aftreksom). Deze niveaus krijgen precies dezelfde opgaven en uitleg.
- **Methode Pythagoras (3, 4 en 5 Havo):** de formule **rhz² + rhz² = lz²**, geen schema. Notatie met kleine letters rhz en lz, getallen invullen in de formule (8² + 6² = lz²). Opgaven iets moeilijker: vaker zijden met een decimaal (de helft), grotere getallen (rhz tot 40, lz tot 50), minder mooie drietallen (een vijfde).
- **Veelgemaakte fouten Pythagoras en de tip die de leerling krijgt** (teksten van de docent, staan in `src/i18n/nl.ts`):
  - Opgeteld in plaats van afgetrokken (rhz gezocht): "Zorg ervoor dat de optelling bij de kwadraten in het schema klopt. Hier geldt: RHZ + RHZ = LZ. Jij zoekt een RHZ, niet de LZ."
  - Wortel vergeten: "Je schema klopt! Maar dit is het kwadraat van de zijde. Neem nog de wortel."
  - Niet gekwadrateerd: "Let op: je telt niet de zijden op, maar de kwadraten. Vul de kolom kwadraat in je schema in." (bij een rhz: "je haalt niet de zijden van elkaar af")
  - Kwadraat als ×2: "Pas op: 6² is niet 6 × 2, maar 6 × 6. Reken je kwadraten nog eens na." (met een getal uit de opgave)
  - Niet of verkeerd afgerond (bijv. 6,48 of 6 of afgekapt 6,4 terwijl het 6,5 is): "Je zit er heel dicht bij! Rond af op één decimaal."
  - Niet herkende fout: "Helaas, dat klopt niet. Controleer je schema."
  - Kleine min grote is niet te herkennen aan het eindantwoord en heeft geen eigen tip.
- **Uitlegmodus Pythagoras:** de 5 stappen uit paragraaf 8 kloppen.
- **Vorm van het kwadratenschema:** een tabel met twee kolommen, "zijde" en "kwadraat". Geen zijdenamen (dus niet "AB = 8"), maar de rollen: de bovenste twee rijen zijn **RHZ**, de onderste is **LZ** (bijv. RHZ = 8, RHZ = 6, LZ = ?). De volgorde is altijd RHZ, RHZ, LZ, ook als een rhz gezocht wordt; de onbekende rhz kan op beide RHZ-plekken staan. LZ gezocht: in de kolom kwadraat 64 en 36, met een plusteken achter het tweede kwadraat en een streep eronder; onder de streep de som 100. Daaronder LZ = √100 = 10. In de uitlegmodus vult de leerling dit schema stap voor stap in (eerst leeg met puntjes, daarna ingevuld). RHZ gezocht (voorbeeld van de docent): RHZ = 3 met kwadraat 9, RHZ = ... met een lege plek en een plusteken, streep, LZ = 7 met kwadraat 49. Naast het schema de aftreksom 49 − 9 = 40; de uitkomst 40 gaat naar de lege plek in het schema. Daaronder RHZ = √40 ≈ 6,3.
- **Uitlegmodus verschijnt** na 3 opgaven achter elkaar met een foute eerste poging, met een nieuwe opgave die niet meetelt. Via de knop "Uitleg bekijken" gaat de uitleg over de huidige opgave.
- **Stappen en teksten van de uitlegmodus** (goedgekeurd door de docent, staan in `src/i18n/nl.ts`):
  1. "Tik de twee rechthoekszijden (RHZ) aan." en daarna "Tik de langste zijde (LZ) aan." Bij een verkeerde zijde: "Die niet. De LZ ligt tegenover de rechte hoek."
  2. "Welke zijde moet je uitrekenen?" met knoppen RHZ en LZ. Fout: "Kijk waar het vraagteken staat."
  3. "Vul het schema in." (de kwadraten). Fout: "Reken dit kwadraat nog eens na: 7² = 7 × 7."
  4. LZ gezocht: "Tel de kwadraten op." RHZ gezocht: "Haal de kwadraten van elkaar af." (de docent vindt "aftrekken" minder passend bij deze leerlingen) De som staat er **niet** bij: de lege plek (puntjes) in de kolom kwadraat wordt een invulveld. Fout: "Reken het nog eens na: 49 − 9 = …" (pas dan zie je de som).
  5. "Neem de wortel en rond af op één decimaal." De wortel staat er **niet** bij: de "?" in de kolom zijde wordt een invulveld (bijv. RHZ = [ ]). Fout: de tips voor wortel vergeten of afronden, anders "Reken het nog eens na: √40 ≈ …".
  Intro bij automatisch starten: "Dit was lastig. Laten wij er samen één doen. Stap voor stap." Intro via de knop: "We lossen deze opgave samen stap voor stap op."
  Klaar: "Goed gedaan! Nu een nieuwe opgave."
- **Telling:** alleen de **eerste poging** telt. Een opgave is goed als de eerste poging goed is; goed bij de herkansing of antwoord bekeken telt als fout, zowel in de evaluatie na 10 opgaven als voor de uitlegmodus.
- **Besluiten na de audit (22 dec. 2026):**
  - **Zijden bij goniometrie met kleine letters:** o, a en l (figuur, formules, vragen en tips), zodat ze verschillen van de hoekpunten A en L. Driehoeken ABC en KLM blijven: leerlingen moeten het met die hoekpunten kunnen. Alleen het ezelsbruggetje SOL CAL TOA blijft in hoofdletters.
  - **Hulp in de uitlegmodus:** na 2 fouten in dezelfde stap verschijnt "Lees nog een keer de uitleg in jouw boek of vraag de docent om hulp. Maak eventueel een screenshot." met de knop "Uitleg overslaan". De leerling kan blijven proberen. Een leeg veld telt niet als fout; bij een volgende stap verdwijnt de hulp weer.
  - **Hetzelfde foute antwoord nog een keer** (dubbelklik, twee keer Enter) kost de herkansing niet.
  - **Afgeronde antwoorden** krijgen overal ≈ (PR ≈ 6,5 cm), hele of precieze antwoorden =.
  - **Terug** tijdens het oefenen gaat eerst naar het keuzescherm, als het onderwerp dat heeft.
  - **Tip balansmethode bij een min-letter rechts:** "Let op: rechts staat −5p. Dat krijg je op 0 door aan beide kanten 5p op te tellen."
  - "en probeer het nog een keer" staat niet meer in de tips; na de eerste fout staat er al "Je mag het nog één keer proberen."
- **Marge:** geen (zie paragraaf 6). **Opnieuw proberen:** één keer, met korte feedback (zie paragraaf 5).
- **Tips formulemethode (3 Havo)** (goedgekeurd, staan in `nl.pythagoras.formulaTips`): opgeteld i.p.v. afgehaald: "Zorg ervoor dat je formule klopt: rhz² + rhz² = lz². Jij zoekt een rhz, niet de lz." · wortel vergeten: "Je formule klopt! Maar dit is het kwadraat van de zijde. Neem nog de wortel." · niet gekwadrateerd: "Let op: in de formule staan de kwadraten, niet de zijden." · kwadraat als ×2 en afronden: zelfde als bij het schema · niet herkend: "Helaas, dat klopt niet. Controleer je formule."
- **Uitlegmodus formulemethode (3 Havo)** (stappen goedgekeurd, teksten in `nl.pythagoras.formulaExplain`):
  1. en 2. zoals bij het schema, maar met rhz/lz in kleine letters.
  3. "Vul de getallen in de formule in.": [ ]² + [ ]² = lz² (bij een rhz gezocht bijv. rhz² + [ ]² = [ ]²). Fout: "Kijk nog eens in de figuur: welke getallen horen bij de rhz en welke bij de lz?"
  4. "Reken de kwadraten uit en tel ze op." / "… en haal ze van elkaar af.": eerst de kwadraten invullen, dan lz² = [ ] of rhz² = [ ]. Fouten: zoals bij het schema (kwadraat nog eens narekenen; "Reken het nog eens na: 49 − 9 = …"). Na goed: rhz² = 49 − 9 = 40.
  5. "Neem de wortel en rond af op één decimaal.": rhz = [ ]. Na goed: rhz = √40 ≈ 6,3 cm.
- **Ezelsbruggetje goniometrie:** SOL CAL TOA (S = sinus, O = overstaande zijde, L = langste zijde, C = cosinus, A = aanliggende zijde, T = tangens).
- **Goniometrie: niveaus.** **3 Kader en 3 Mavo** (alleen tangens) en **4 Kader en 4 Mavo** (sinus, cosinus en tangens). Bij de andere niveaus is de kaart niet zichtbaar (Havo: docent zoekt eerst uit wat Havo nodig heeft).
- **Goniometrie: keuzes van de leerling** bij het openen van het onderwerp: wat wil je berekenen: **hoeken en zijden door elkaar** (goede verdeling: per vier opgaven twee hoeken en twee zijden), **alleen hoeken** of **alleen zijden**. Bij 4 Kader en 4 Mavo daarnaast: **alleen tangens (TOA)** of **sinus, cosinus en tangens door elkaar**. De laatste keuze wordt onthouden.
- **Goniometrie: getallen** zoals bij Pythagoras: gegeven hoeken in hele graden (10° tot 80°), gegeven zijden heel of met 1 decimaal (ongeveer een derde). Antwoord: **hoeken op hele graden, zijden op 1 decimaal**.
- **Goniometrie: ezelsbruggetje 3 = 6/2** (als breuk) om te zien of je keer of gedeeld door doet: staat het onbekende op de plek van de 6, dan 3 × 2; op de plek van de 2, dan 6 ÷ 3. Veelgemaakte fout: tan 35° = 6/a en dan tan 35° ÷ 6 in plaats van 6 ÷ tan 35° (want 6 ÷ 3 = 2, niet 3 ÷ 6).
- **Goniometrie: veelgemaakte fouten** die herkend worden: tan en tan⁻¹ verwisseld; breuk omgedraaid (tan 35° ÷ 6) of keer en gedeeld door verwisseld; O en A verwisseld (bij een hoek: 90° min de goede hoek); verkeerde formule (sin/cos/tan, alleen bij 'alle drie'); rekenmachine op radialen; niet goed afgerond. De tipteksten zijn goedgekeurd door de docent (`nl.goniometry.tips`).
- **Uitlegmodus goniometrie: FIRMA** (F = Formule, I = Invullen, RM = RekenMachine, A = Antwoord), voor 3/4 Kader en 3/4 Mavo. Vier stappen:
  1. Formule kiezen: bij sin, cos en tan door elkaar tikt de leerling in de figuur **alle drie** de zijden aan (o, a, l gezien vanuit de hoek), zodat de app de formule niet verraadt; daarna kiest hij de formule met knoppen sin = o/l, cos = a/l, tan = o/a. Bij alleen tangens tikt hij o en a aan en verschijnt tan = o/a vanzelf.
  2. Invullen: de getallen in de formule (als breuk) invullen.
  3. RekenMachine: kiezen uit drie knoppen wat je intikt (de goede bewerking en twee veelgemaakte fouten), bij een zijde met 3 = 6/2 ernaast. Bij een fout uitleg met 3 = 6/2 (bij een hoek: tan⁻¹ gebruiken, en boven/onder de streep in dezelfde volgorde intikken).
  4. Antwoord: uitrekenen en afronden (hoek op hele graden, zijde op 1 decimaal).
  De teksten van de uitlegmodus zijn goedgekeurd door de docent (`nl.goniometry.explain`).
- **Vergelijkingen: leerstof per niveau** (tabel van de docent, dec. 2026). Eerste versie: klas 1 en 2, daarna klas 3 en 4 onderdeel voor onderdeel.
  - 1 Kader, 1 Mavo: simpele vergelijkingen met de **pijlenketting**: twee bewerkingen (keer of gedeeld door, en plus of min), hele positieve antwoorden. Haakjes mogen om de + of − voorrang te geven, bijv. 3(x + 5) = 24 of (x − 2) : 4 = 3.
  - 2 Kader, 2 Mavo: **balansmethode** (ax + b = cx + d, hele oplossing, soms negatief; ook met rechts meer x, bijv. 4x + 9 = 6x − 5) en **eerste coördinaat van het omslagpunt**, met een verhaaltje (bijv. twee fietsverhuurbedrijven met elk een formule). Geen keuzescherm: alles door elkaar.
  - 3 Kader: balansmethode, eerste en tweede coördinaat omslagpunt, enkele vergelijking met pijlenketting + haakjes, enkele kwadratische vergelijking met pijlenketting, inklemmen ax² + bx = c, wortelvergelijkingen.
  - 3 Mavo: als 3 Kader, maar kwadratische vergelijking met pijlenketting óf balansmethode.
  - 4 Kader / 4 Mavo: als 3 Kader / 3 Mavo, plus inklemmen met dubbele tabel.
  - 2 Havo en 3 Havo: **Lineaire vergelijkingen** (zie hieronder). 4 en 5 Havo: nog niet bepaald.
- **Uitlegmodus pijlenketting** (vorm zoals in het boek, foto's van de docent dec. 2026): de bewerkingen staan in een invulveld **boven lange pijlen**. 1. maak de pijlenketting (x —× 5→ … —+ 15→ 80); 2. reken terug, **vanaf rechts en vakje voor vakje**: eerst de pijl terug (− 15), dan de tussenuitkomst (65), dan de volgende pijl (: 5), dan het antwoord op de plek van x (13); daarna "De oplossing van de vergelijking is x = …"; 3. controle: het antwoord invullen in de vergelijking (13 × 5 + 15 = 65 + 15 = 80, klopt). De omgekeerde ketting heeft dus ook maar twee pijlen.
- **Uitlegmodus balansmethode, uitlijning:** de acties staan dicht bij het =-teken (links rechts uitgelijnd, rechts links uitgelijnd), net als de vergelijking.
- **Uitlegmodus balansmethode** (vorm zoals in het boek, foto's van de docent dec. 2026): de vergelijking, daaronder per stap dezelfde actie links en rechts (in het boek rood) en de nieuwe vergelijking. De acties zijn invulvelden met een pijl naar beneden; de getallen die veranderen in de nieuwe vergelijking ook.
  1. "Hoe krijg je de rechter a op 0?" (met de letter van de opgave). **Altijd de rechter letter**, ook als rechts meer letters staan (3a + 50 = 9a + 2 → − 9a → −6a + 50 = 2).
  2. "Hoe krijg je het losse getal links op 0?" (−6a + 50 = 2 → − 50 → −6a = −48).
  3. Delen door het getal voor de letter (: −6 → a = 8).
  4. Controle: de oplossing links en rechts invullen (3 × 8 + 50 = 74 en 9 × 8 + 2 = 74, klopt).
  Bij het omslagpunt eerst een stap: de twee formules gelijkstellen. Letters wisselen (a, p, x, …), zoals in het boek.
- **Veelgemaakte fouten pijlenketting:** volgorde niet omgedraaid ((20 : 3) − 5); bewerking niet omgekeerd (+ 5 terug in plaats van − 5, × in plaats van :); haakjes genegeerd (3(x + 5) = 24 als 3x + 5 = 24); alleen de eerste stap (20 − 5 = 15 als antwoord). Tipteksten: voorstel van de bouwer, nog goed te keuren.
- **Veelgemaakte fouten balansmethode/omslagpunt:** tekenfout bij overbrengen (3x = 18 + 3); x'en opgeteld (7x + 3 = 18); delen vergeten (x = 15) of omgedraaid (x = 3 : 15); bij het omslagpunt de tweede coördinaat gegeven in plaats van de eerste. Tipteksten: voorstel van de bouwer, nog goed te keuren.
- **Vergelijkingen klas 3 (3 Kader en 3 Mavo, besluiten dec. 2026):** alle onderdelen zijn gebouwd; nagenoeg hetzelfde voor beide niveaus.
  - **Keuzescherm:** de leerling kiest eerst een onderdeel of alles door elkaar. Balansmethode en omslagpunt berekenen zijn twee aparte keuzes.
  - **Kwadratisch:** 3 Kader x² + a = b, 3 Mavo ax² + b = c, geen haakjes. Mix van hele antwoorden en antwoorden op 1 decimaal. Altijd de + en de − uitkomst.
  - **Methode kwadratisch:** 3 Kader pijlenketting. 3 Mavo kiest tussen pijlenketting en balansmethode **bij het openen van de uitleg**.
  - **Uitleg kwadratisch, pijlenketting** (foto uit het boek): x —kwadrateren→ … —+ 5→ 30; terugrekenen vanaf rechts, en bij kwadrateren **splitst de pijl** in √ en −√, met de twee uitkomsten onder elkaar.
  - **Uitleg kwadratisch, balansmethode:** niet zoals in het boek, maar zoals bij 2 Mavo (acties links en rechts), met als laatste een splitsing in twee pijlen: √ en −√.
  - **Tipteksten klas 3:** die van kwadratisch en het omslagpunt (beide coördinaten) zijn goedgekeurd; bij halveren: "Pas op: het omgekeerde van kwadrateren is niet delen door 2, maar de wortel." Nog goed te keuren (voorstel van de bouwer): de tips bij inklemmen en wortels, en de uitlegteksten.
  - **Invoer:** één vakje met een knop "Nog een oplossing", die bij elke vergelijking in klas 3 staat (behalve bij inklemmen, daar vraagt de opgave om één oplossing), zodat de app niet verraadt hoeveel oplossingen er zijn.
  - **Omslagpunt:** eerste en tweede coördinaat samen in één opgave, met **één invulveld**: de leerling typt zelf (2,32). Ook (2 , 32), 2,32, (2;32) en "2 en 32" zijn goed.
  - **Inklemmen ax² + bx = c:** antwoord op 1 decimaal. In de uitleg een tabel met de gekozen waarde, één waarde ervoor en één erna (x = 1,6 gekozen: ook 1,5 en 1,7). Bij ongeveer 70% van de opgaven staat de grafiek van de formule in een assenstelsel, zodat de leerling kan schatten waar hij begint.
  - **Inklemmen, welke oplossing:** met grafiek vraagt de opgave om het linker of het rechter snijpunt; zonder grafiek is elke van de twee oplossingen goed. De lijn y = c staat niet in de grafiek van de opgave. Alleen inklemmen heeft een grafiek, wortelvergelijkingen niet. Kwadratische vergelijkingen worden altijd met beide oplossingen opgelost.
  - **Uitleg inklemmen** (foto uit het boek): 1. teken de lijn y = c; 2. lees de eerste coördinaat van het snijpunt af; 3. tabel met x en y, met de gekozen waarde en één ervoor en één erna; 4. kies de x waarvan de **uitkomst** het dichtst bij c ligt.
  - **Deelteken:** ÷ (niet :), in de hele app: bij vergelijkingen en goniometrie, in opgaven, uitleg en tips. De leerling mag ook : of / typen.
  - **Tabel bij inklemmen:** liggend, met x boven en y onder, in de volgorde waarin de leerling de waarden kiest (niet gesorteerd).
  - **Ronde van 5 bij inklemmen:** 3 met grafiek, 1 zonder grafiek en 1 wortelvergelijking.
  - **Wortelvergelijkingen** horen bij het onderdeel **Inklemmen** (geen eigen keuze): √(x + a) = b, alleen hele getallen in de vergelijking (dus ook een heel antwoord), uitleg met **inklemmen**: een tabel, tot de uitkomst precies b is.
  - **Pijlenketting met haakjes:** dezelfde opgaven als in klas 1.
  - **Veelgemaakte fouten:** − uitkomst vergeten; halveren in plaats van wortel; wortel nemen vergeten; wortel in plaats van kwadraat; verkeerde tiende; alleen het hele getal gegeven; coördinaten omgewisseld; tweede coördinaat fout; niet één waarde ervoor en één erna gegeven (alleen te controleren in de uitlegmodus).
- **Vergelijkingen klas 4 (4 Kader en 4 Mavo):** alles van klas 3 (Kader als 3 Kader, Mavo als 3 Mavo), plus het onderdeel **Inklemmen met dubbele tabel** (foto's van de docent). Twee formules; de leerling berekent de eerste coördinaat van het snijpunt op één decimaal.
  - **Formules:** y = 0,5x³ en y = 0,5x − 2; y = √(x + 2) en y = 3 − x; ax² + bx met een rechte lijn; en een verhaaltje met opbrengst b = p × (0,2p + 0,4) en kosten b = 5p + 20.
  - **Grafieken:** hier staat **altijd** een assenstelsel met beide grafieken bij de opgave (geen opgaven zonder grafiek). Bij twee snijpunten wordt om het linker of het rechter gevraagd.
  - **Regels zoals bij inklemmen klas 3:** ronde van 5 met alle soorten.
  - **Uitleg:** 1. schat het snijpunt in de grafiek; 2. tabel met x en de uitkomst van beide formules, met één waarde ervoor en één erna; 3. kies de x waarbij het verschil tussen de y-waarden het kleinst is.
  - **Teksten en verhaaltjes:** voorstel van de bouwer, nog goed te keuren.
- **Lineaire vergelijkingen (2 en 3 Havo, besluiten 22 dec. 2026):** het onderwerp heet bij Havo "Lineaire vergelijkingen". 2 en 3 Havo zijn identiek. Keuzescherm zoals bij 3 Mavo (alles door elkaar, of één onderdeel in rondes van 5). Alleen kale formules, geen verhaaltjes.
  - **Balansmethode:** hetzelfde als bij 2 Mavo.
  - **Coördinaten van het snijpunt berekenen:** twee formules y = ax + b; antwoord in één veld, bijv. (8, 18) of (1,5 ; −2,5).
  - **Ongelijkheden oplossen** (foto van de docent, 2x + 2 < x + 10): met <, >, ≤ en ≥. De leerling kiest het teken met knoppen en vult het getal in. De grafiek staat alleen in de uitleg. Stappen: vergelijking maken, balansmethode, controle, coördinaten van het snijpunt, grafiek (aan welke kant van het snijpunt ligt de eerste grafiek lager of hoger), oplossing.
  - **Formules herleiden en snijpunt berekenen** (foto van de docent, 5x − y = 10 en −3x + 5y = −17; 3x + y = 28 en y = 18 − x): eerst y uitdrukken in x met de balansmethode, daarna het snijpunt.
  - **Getallen:** meestal hele coördinaten, soms precies één decimaal; afronden is nooit nodig. Per ronde van 5 één opgave met makkelijke breuken (½x, bij snijpunt en ongelijkheden ook ¼ en ¾), ook in het antwoord. De leerling mag 1½ typen als 1,5, 3/2 of 1 1/2.
  - **Breuken** staan overal met de teller boven de noemer.
  - **Schrijfwijze van de leerling blijft staan** (uitlegmodus): 5,5 wordt niet 5½ en −3/5x wordt niet −0,6x. De volgende regels nemen die schrijfwijze over. De opgave zelf blijft zoals gegeven.
  - **Coördinaten:** met een kommagetal moet er een ; tussen: (−3,5 ; −12) of (−3 1/2, −12). (−3,5, −12) is **fout**, met een eigen tip (tekst: voorstel, nog goed te keuren). In de uitlegmodus typt de leerling het hele coördinaat in één veld (ook bij het omslagpunt in klas 3 en 4).
  - **Veelgemaakte fouten:** ongelijkheden: teken verkeerd om, ≤ en < verwisseld, y-coördinaat gebruikt, rekenfouten van de balansmethode. Snijpunt en herleiden: coördinaten omgewisseld, tweede coördinaat fout, min bij −y vergeten, niet alles gedeeld, rekenfouten van de balansmethode. Tip- en uitlegteksten: voorstel van de bouwer, nog goed te keuren.
- **Rekenen met getallen (1 Kader, 1 Mavo en 1 Havo, besluiten 23 dec. 2026):** één kaart op het startscherm, met keuzescherm (alles door elkaar in rondes van 10, of één onderdeel in rondes van 5).
  - **Onderdelen:** 1 Kader en 1 Mavo (precies hetzelfde): rekenen met tussenstapjes, breuken en decimale getallen, afronden, deel van een hoeveelheid. 1 Havo: hetzelfde, plus rekenen met breuken (+ en −; ×) en procenten en breuken.
  - **Tussenstapjes** (foto's uit het boek): Havo krijgt ook machten en in 20% van de opgaven kommagetallen. Uitleg: de leerling tikt op de bewerking die eerst moet, er komt een haak onder, de leerling vult alleen die uitkomst in en de app neemt de rest van de som over. De regels zijn **rechts uitgelijnd op het =-teken** en blijven compact (geen vaste kolommen). **Vaste volgorde:** haakjes, machten, × en ÷ van links naar rechts, + en − van links naar rechts. Eén bewerking per keer; twee tegelijk krijgt een tip (alleen in de uitleg te zien).
  - **Breuken en decimale getallen:** 46/100 als decimaal getal, 3/40 = …/1000, en 5,04 als breuk.
  - **Vereenvoudigen:** een breuk moet altijd zo ver mogelijk vereenvoudigd zijn, met de helen eruit; dat staat in de vraag. Anders is het fout, met een eigen tip.
  - **Afronden:** op 1, 2 of 3 decimalen. Ongeveer 1 op de 10 keer wordt een 9 een 10 (2,396 is 2,40; 2,4 is fout). Uitleg: 1. tik op het cijfer één decimaal verder; 2. vul alleen de laatste decimaal in (2,3…; bij een 9 die 10 wordt meer cijfers).
  - **Deel van een hoeveelheid:** delen door de noemer, keer de teller: 5/7 deel van 42 is 42 ÷ 7 × 5 = 30.
  - **Breuken + en −:** gelijknamig maken (elke noemer die past is goed), daarna **helen en breuken apart**; kan het niet, dan één hele inwisselen. **×:** helen in de breuk, teller × teller en noemer × noemer, **achteraf** vereenvoudigen, helen eruit.
  - **Procenten:** losse opgaven, als decimaal getal of als breuk.
  - **Veelgemaakte fouten:** voorrang vergeten; macht als keer; verkeerd afgerond (afgekapt of verkeerd aantal decimalen); deel van: alleen gedeeld of teller en noemer omgewisseld; niet vereenvoudigd; tellers en noemers opgeteld; helen los vermenigvuldigd; verkeerde plaats na de komma. De tips zijn goedgekeurd door de docent; de uitlegteksten zijn een voorstel van de bouwer.
- **Opgaven Pythagoras:** driehoeken met hoekpuntletters (bijv. driehoek PQR, ∠Q = 90°), wisselende letters en een gedraaide figuur. Getallen: een mix van ongeveer een derde mooie drietallen (heel antwoord) en de rest afronden op 1 decimaal; gegeven zijden zijn hele getallen of hebben 1 decimaal. Eerst alleen kale driehoeken, contextopgaven later.
- **App-naam op het toestel:** "Wiskunde Trainer" (ook de korte naam in het manifest).
- **Startscherm:** geen figuur van een onderwerp bovenaan (de leerling kiest het onderwerp nog). Alleen kop en introtekst, met een gele markeerstreep als accent.

### Een niveau of methode toevoegen (voor de bouwer)

- Niveau: voeg het toe aan `LEVELS` (`src/core/levels.ts`). De compiler dwingt dan af: een naam in `nl.levels`, generatorinstellingen per onderwerp (`LEVEL_SETTINGS`) en een standaardmethode per onderwerp (`defaultMethod`). De knop op het startscherm verschijnt vanzelf.
- Methode: een extra `TopicMethod` in het onderwerp (eigen controle/foutherkenning, tips en uitlegmodus) plus een naam in `nl.<onderwerp>.methods`. Bijvoorbeeld later voor 3 Havo bij Pythagoras: de formule a² + b² = c² (didactiek eerst met de docent afstemmen).

## 14. Nog open

- [ ] Goniometrie voor 3 Havo (docent zoekt uit wat nodig is).
- [ ] Vergelijkingen klas 3: ook wortelvergelijkingen met een antwoord op één decimaal? Met √(x + a) = b en hele getallen kan dat niet, met bijv. √(2x + 5) = 4 wel.
- [ ] Tips en uitlegteksten inklemmen en wortels goedkeuren.
- [ ] Teksten en verhaaltjes van inklemmen met dubbele tabel (klas 4) goedkeuren.
- [ ] Teksten van Lineaire vergelijkingen (2 en 3 Havo) goedkeuren.
- [ ] Uitlegteksten van Rekenen met getallen goedkeuren (de tips zijn goedgekeurd).
- [ ] Tweede onderwerp voor 1 Havo, en voor andere niveaus met minder dan 2 onderwerpen.
- [ ] Vergelijkingen voor 4 en 5 Havo.
- [ ] Pakketnaam voor de Play Store.
