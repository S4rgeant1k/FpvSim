/* ===== i18n: Deutsch (Standard) / Englisch – Laufzeit-Übersetzung der angezeigten Texte ===== */
    (function() {
        var L = 'en'
          , _l = null;
        try {
            _l = localStorage.getItem('ssLang');
        } catch (e) {}
        if (_l !== 'de' && _l !== 'en' && _l !== 'zh' && _l !== 'ru') {
            try {
                var _m = /(?:^|;)ssLang=(de|en|zh|ru)(?:;|$)/.exec(window.name || '');
                if (_m)
                    _l = _m[1];
            } catch (e) {}
        }
        if (_l !== 'de' && _l !== 'en' && _l !== 'zh' && _l !== 'ru') {
            try {
                if (/^zh/i.test(navigator.language || ''))
                    _l = 'zh';
                else if (/^ru/i.test(navigator.language || ''))
                    _l = 'ru';
            } catch (e) {}
        }
        L = _l === 'de' ? 'de' : _l === 'zh' ? 'zh' : _l === 'ru' ? 'ru' : 'en';
        window.__lang = L;
        document.documentElement.lang = L;
        window.setLang = function(l) {
            try {
                localStorage.setItem('ssLang', l);
            } catch (e) {}
            try {
                window.name = (window.name || '').replace(/(?:^|;)ssLang=(?:de|en|zh|ru)(?=;|$)/, '') + ';ssLang=' + l;
            } catch (e) {}
            location.reload();
        }
        ;
        function wire() {
            document.querySelectorAll('[data-lang]').forEach(function(b) {
                b.classList.toggle('on', b.dataset.lang === L);
                b.addEventListener('click', function(ev) {
                    ev.stopPropagation();
                    if (b.dataset.lang !== L)
                        window.setLang(b.dataset.lang);
                });
            });
        }
        wire();
        if (L === 'de')
            return;
        var DICT = [["Lädt …", "Loading…"], ["Vollversion holen", "Get the full version"], ["Inklusive Android-Version (APK)", "Includes the Android version (APK)"], ["Mehr Schiffe, mehr Szenarien", "More ships, more scenarios"], ["+5 Schiffe in der Vollversion", "+5 ships in the full version"], ["+6 Szenarien", "+6 scenarios"], ["Vollversion ▸", "Full version ▸"], ["Eigene Löcher – keine Sterne", "Own holes – no stars"], ["Eigene Löcher geschlagen – dieser Einsatz zählt nicht für Sterne.", "You punched your own holes – this mission does not count for stars."], ["Torpedotreffer am Bug!", "Torpedo hit at the bow!"], ["Explosion am Bug – Seemine!", "Explosion at the bow – sea mine!"], ["Tutorial beenden", "End tutorial"], ["Schritt überspringen", "Skip step"], ["Weiter ▶", "Continue ▶"], ["🛟 Retten (R)", "🛟 Rescue (R)"], ["Achtung – ein Torpedo läuft auf den Bug zu!", "Look out – a torpedo is heading for the bow!"], ["Treffer! Wasser strömt in den Bug. Sieh zu: Die Crew bemerkt das Leck und schlägt Alarm.", "Hit! Water is pouring into the bow. Watch: the crew notices the leak and raises the alarm."], ["Schließe ein Schott: Tippe auf eine markierte rot-grüne Tür. So bleibt das Wasser in seinem Abschnitt.", "Close a bulkhead: tap a highlighted red-green door. That keeps the water in its section."], ["Mach ein Rettungsboot klar: Tippe mehrmals auf das markierte Boot – jeder Tipp bringt 20 %.", "Get a lifeboat ready: tap the highlighted boat several times – each tap adds 20 %."], ["Rette eine Person: Tippe jemanden an und dann auf „Retten“ (oder noch einmal tippen bzw. R). Sie kommt ins nächste Boot.", "Rescue someone: tap a person, then tap “Rescue” (or tap again / press R). They go into the nearest boat."], ["Geschafft! Der Einsatz läuft jetzt normal weiter – rette so viele wie möglich. Oben steht, wie viele bis zum nächsten Stern fehlen.", "Well done! The mission now carries on as normal – save as many as you can. The bar at the top shows how many you need for the next star."], ["Zwei Finger: Zoom", "two fingers: zoom"], ["Wellentunnel", "Shaft tunnel"], ["Turbinenraum", "Turbine room"], ["Turbinen", "Turbines"], ["Kohlenbunker", "Coal bunker"], ["Postraum", "Mail room"], ["Kabinen 1. Klasse", "First-class cabins"], ["Kabinen 2. Klasse", "Second-class cabins"], ["Kabinen 3. Klasse", "Third-class cabins"], ["Kab. 1. Klasse", "1st-cl. cabins"], ["Kab. 2. Klasse", "2nd-cl. cabins"], ["Kab. 3. Klasse", "3rd-cl. cabins"], ["Speisesaal 1. Klasse", "First-class dining saloon"], ["Speisesaal 2. Klasse", "Second-class dining saloon"], ["Speisesaal 3. Klasse", "Third-class dining saloon"], ["Rauchsalon", "Smoking room"], ["Ruhige Nacht", "Calm night"], ["Jeden Tag ein neues Schiff, Szenario, Wetter und Schaden – für alle gleich.", "A new ship, scenario, weather and damage every day – the same for everyone."], ["Nächster Stern: mehr selbst eingreifen", "Next star: take more action yourself"], ["Nächster Stern: Schiff halten statt räumen", "Next star: keep the ship afloat instead of evacuating"], ["Ohne eigenes Eingreifen gibt es höchstens Note B.", "Without your own actions the grade is capped at B."], ["Seemine", "Sea mine"], ["Torpedo", "Torpedo"], ["Freies Spiel", "Free play"], ["Maschinenleck", "Engine leak"], ["Maschinenbrand", "Engine fire"], ["Bugschaden", "Bow damage"], ["Eisberg", "Iceberg"], ["Kollision", "Collision"], ["Seemine", "Sea mine"], ["keine Sterne", "no stars"], ["Empfohlen", "Recommended"], ["Herausforderung:", "Challenge:"], ["Ohne Notruf", "No distress call"], ["Nacht und Sturm", "Night and storm"], ["Aus", "Off"], ["Herausforderung bestanden:", "Challenge completed:"], ["Herausforderung nicht geschafft:", "Challenge failed:"], ["(mindestens 2 Sterne nötig)", "(at least 2 stars needed)"], ["Funkanlage gestört – kein Notruf möglich", "Radio jammed – no distress call possible"], ["Bestandene Herausforderungen", "Completed challenges"], ["Kadett", "Cadet"], ["Dritter Offizier", "Third Officer"], ["Zweiter Offizier", "Second Officer"], ["Kommodore", "Commodore"], ["Neuer Rang:", "New rank:"], ["Nächster Rang:", "Next rank:"], ["Höchster Rang erreicht", "Highest rank reached"], ["Dein Rang: Summe deiner besten Sterne aus allen Szenarien.", "Your rank: the sum of your best stars across all scenarios."], ["Erster Einsatz", "First mission"], ["Leichter Einsatz mit Sternziel – jetzt zählt es!", "An easy mission with a star goal – now it counts!"], ["Schiff gerettet – doch nicht alle haben überlebt.", "Ship saved – but not everyone survived."], ["Schiff gerettet – wer noch an Bord war, ist in Sicherheit.", "Ship saved – everyone still on board is safe."], ["Crew lässt erstes Boot eigenmächtig zu Wasser", "Crew lowers the first boat on its own"], ["Erstes Boot im Wasser (vor dem Verlassen-Befehl)", "First boat in the water (before the abandon order)"], ["Tageseinsatz starten", "Start daily mission"], ["Ränge und Tageseinsatz", "Ranks and daily mission"], ["Sammle Sterne und steige im Rang auf. Im Menü wartet jeden Tag ein Tageseinsatz mit Serie, Szenarien wählst du per Kachel. Sterne gibt es nur noch, wenn du selbst eingreifst. Dazu: Grafikstufe „Minimal“ für schwache Geräte, aufgeräumtes Handy-Layout und ein stimmigerer Einsatzbericht.", "Collect stars and rise through the ranks. The menu now has a daily mission with a streak, and scenarios are picked as tiles. Stars now require you to step in yourself. Plus: a “Minimal” graphics level for weak devices, a tidier phone layout and a more consistent mission report."], ["Die Crew hat allein gehandelt. Für mehr Sterne musst du selbst eingreifen: Befehle geben, Türen und Boote anklicken.", "The crew acted on its own. For more stars you have to step in yourself: give orders, click doors and boats."], ["Nächster Stern: selbst eingreifen", "Next star: step in yourself"], ["Minimal (geringe Auflösung)", "Minimal (lower resolution)"], ["Ölleitung geplatzt – Brand im ", "Fuel line burst – fire in the "], ["Hoch", "High"], ["Erfolge", "Achievements"], ["Musik", "Music"], ["Mast schlägt beim Kentern aufs Wasser und knickt ab", "A mast slams into the water as the ship capsizes and snaps"], ["⚓ Dem Wrack folgen", "⚓ Follow the wreck"], ["🛟 An der Oberfläche bleiben", "🛟 Stay at the surface"], ["Bericht ▶", "Report ▶"], ["Ende der Runde", "End of round"], ["Dem Wrack folgen", "Follow the wreck"], ["An der Oberfläche bleiben", "Stay at the surface"], ["Direkt zum Bericht", "Straight to the report"], ["Großes Finale", "Grand finale"], ["Geht das Schiff unter, folgt die Kamera ihm bis auf den Meeresgrund – erst danach kommt der Bericht. Mit „Überspringen“ oder Enter geht es sofort weiter.", "When the ship goes down, the camera follows it to the seabed – only then does the report appear. \"Skip\" or Enter continues right away."], ["Neues Titelbild", "New title screen"], ["Das Hauptmenü zeigt dein Schiff jetzt in einer langsamen Kamerafahrt. In den Einstellungen kannst du den Spielstand zurücksetzen; der Browser warnt, wenn er nicht speichern kann.", "The main menu now shows your ship in a slow camera move. You can reset your progress in the settings; the game warns you if the browser cannot save."], ["Überspringen ▶", "Skip ▶"], ["Halte dein Schiff über Wasser – oder rette, wen du noch retten kannst.", "Keep your ship afloat – or save everyone you still can."], ["⚠ Dein Spielstand kann in diesem Browser nicht gespeichert werden (z. B. privater Modus). Fortschritt und Sterne gehen beim Schließen verloren.", "⚠ Your progress can't be saved in this browser (e.g. private mode). Progress and stars are lost when you close it."], ["⚠ Spielstand wird in diesem Browser nicht gespeichert.", "⚠ Progress is not saved in this browser."], ["Spielstand zurücksetzen", "Reset progress"], ["Wirklich alles löschen? Nochmal tippen", "Really delete everything? Tap again"], ["Wracks am Meeresgrund", "Wrecks on the seabed"], ["Sinkende Schiffe schlagen jetzt auf dem Meeresgrund auf: Bug oder Heck werden gestaucht, lange Rümpfe können in zwei Teile brechen, Schlamm wird aufgewirbelt. Nach dem Bericht kannst du dir das Wrack ansehen.", "Sinking ships now hit the seabed: bow or stern crumples, long hulls can break in two, mud is churned up. After the report you can go and look at the wreck."], ["Masten knicken ab", "Masts snap"], ["Masten brechen bei starker Schlagseite, unter Wasserdruck oder beim Aufschlag ab und sinken samt Stagen – die Seile hängen, schwingen und reißen.", "Masts break under heavy list, water pressure or on impact and sink with their stays – the ropes sag, swing and snap."], ["⚓ Wrack auf dem Meeresgrund ansehen", "⚓ View the wreck on the seabed"], ["Mast knickt bei der starken Schlagseite ab", "A mast snaps under the heavy list"], ["Der Wasserdruck reißt einen Mast ab", "Water pressure tears a mast off"], ["Das Wrack setzt sanft auf dem Meeresgrund auf", "The wreck settles gently on the seabed"], ["Der Bug schlägt auf dem Meeresgrund auf und wird gestaucht", "The bow slams into the seabed and crumples"], ["Das Heck schlägt auf dem Meeresgrund auf und wird gestaucht", "The stern slams into the seabed and crumples"], ["Masten brechen beim Aufschlag", "Masts break on impact"], ["Der Rumpf bricht beim Aufschlag in zwei Teile!", "The hull breaks in two on impact!"], ["Das Wrack kommt auf dem Meeresgrund zur Ruhe", "The wreck comes to rest on the seabed"], ["Unterkühlung", "Hypothermia"], ["Wie lange Menschen im Wasser durchhalten, hängt jetzt von der Wassertemperatur ab – von eiskalten −2 °C im Nordatlantik bis zu milden 20 °C im Morgengrauen. Die Temperatur steht in der Anzeige links.", "How long people survive in the water now depends on its temperature – from ice-cold −2 °C in the North Atlantic to a mild 20 °C at dawn. The temperature is shown on the left."], [": Je kälter das Wasser, desto kürzer überleben Menschen darin. Nachts und im Sturm zählt jede Minute bis zur Rettung.", ": the colder the water, the shorter people survive in it. At night and in a storm every minute until rescue counts."], ["Wassertemperatur", "Water temperature"], ["Das Wasser ist eiskalt – im Wasser bleiben nur Minuten.", "The water is ice-cold – people in it have only minutes."], ["Das Wasser ist kalt – Schwimmer kühlen schnell aus.", "The water is cold – swimmers lose heat quickly."], ["Das Wasser ist kühl – Schwimmer halten etwas länger durch.", "The water is cool – swimmers can hold out a little longer."], ["Wetter und Tageszeit", "Weather and time of day"], ["Jeder Einsatz bekommt seine eigene Stimmung: Sturmnacht, Morgengrauen, Mondnacht oder dichter Nebel – im Nebel brauchen die Retter länger. In den Einstellungen kannst du das Wetter auch festlegen. Dazu Plattengänge und Rostspuren am Rumpf.", "Every mission gets its own mood: stormy night, dawn, moonlit night or thick fog – in fog the rescuers take longer. You can also fix the weather in the settings. Plus hull plating and rust streaks."], ["Wetter", "Weather"], ["Zufall", "Random"], ["Sturmnacht", "Stormy night"], ["Morgengrauen", "Dawn"], ["Mondnacht", "Moonlit night"], ["Nebel", "Fog"], ["Leitstelle: Nebel auf See – die Retter brauchen länger", "Coastguard: fog at sea – rescuers will take longer"], ["6 Schiffe – vom Fischkutter bis zum Ozeandampfer", "6 ships – from a fishing trawler to an ocean liner"], ["Alle 7 Szenarien: Maschinenraumbrand mit CO₂-Anlage, Eisberg, Sturm, Kollision und mehr", "All 7 scenarios: engine room fire with CO₂ system, iceberg, storm, collision and more"], ["Jedes Schiff hat seinen eigenen Charakter: verrutschende Ladung, schwappendes Autodeck, zu wenige Rettungsboote", "Every ship has its own character: shifting cargo, sloshing car deck, too few lifeboats"], ["5 statt 2 Rettungen, 8× Tempo, Seegang und Crew-Größe einstellbar", "5 rescues instead of 2, 8× speed, adjustable sea state and crew size"], ["Sterne, Rekorde und Erfolge auf allen Schiffen", "Stars, records and achievements on every ship"], ["Einmal kaufen – alle künftigen Updates inklusive.", "Buy once – all future updates included."], ["DEMO · 6 Schiffe spielbar · Vollversion: alle Szenarien", "DEMO · 6 ships playable · Full version: all scenarios"], ["Als Nächstes in der Vollversion:", "Next up in the full version:"], ["Vollversion holen", "Get the full version"], ["MV Nordstern – Küstenfrachter mit 20 Mann. Schlecht gelaschte Ladung kann verrutschen und das Schiff auf die Seite legen.", "MV Nordstern – a coastal freighter with a crew of 20. Badly lashed cargo can shift and lay the ship on her side."], ["MS Aurora – Kreuzfahrtschiff mit vielen älteren Gästen. Wer bringt sie rechtzeitig über die Treppen?", "MS Aurora – a cruise ship with many elderly guests. Who gets them up the stairs in time?"], ["MV Kattegat – Autofähre. Wasser auf dem Fahrzeugdeck schwappt gefährlich weit.", "MV Kattegat – a car ferry. Water on the vehicle deck sloshes dangerously far."], ["RMS Atlantica – Ozeandampfer im Stil von 1912. Es gibt nicht genug Bootsplätze für alle.", "RMS Atlantica – an ocean liner in the style of 1912. There aren't enough lifeboat seats for everyone."], ["FK Seeschwalbe – Fischkutter mit 8 Mann und einer Rettungsinsel. Brecher fegen über das niedrige Deck.", "FV Seeschwalbe – a fishing trawler with 8 crew and one life raft. Breaking seas sweep her low deck."], ["Maschinenraum-Leck – das Herz des Schiffs läuft voll. Wie lange hält die Maschine durch?", "Engine room leak – the heart of the ship is flooding. How long will the engine hold out?"], ["Maschinenraumbrand – Rauch, Hitze und die CO₂-Löschanlage. Wann räumst du den Raum?", "Engine room fire – smoke, heat and the CO₂ system. When do you clear the room?"], ["Bug eingedrückt – das Wasser schießt durch den Bug ins Schiff.", "Bow door torn open – water shoots in through the bow."], ["Eisberg-Kollision – kleine Lecks über mehrere Abteilungen. Langsam, aber unaufhaltsam?", "Iceberg collision – small leaks across several compartments. Slow, but unstoppable?"], ["Kollision mittschiffs – ein anderes Schiff rammt dich genau in der Mitte.", "Collision amidships – another ship rams you right in the middle."], ["Sturmschaden – schwere See, Lecks und Schlagseite zugleich.", "Storm damage – heavy seas, leaks and a list all at once."], ["Kielwasser und weicher Rauch", "Wake and softer smoke"], ["Läuft die Maschine, zieht das Schiff Kielwasser hinter sich her und schiebt eine Bugwelle vor sich. Der Schornsteinrauch weht als weiche Fahne davon.", "While the engine runs, the ship leaves a wake behind it and pushes a bow wave ahead. Funnel smoke drifts away as a soft plume."], ["Taschenlampen und Ruder", "Flashlights and oars"], ["Bei Stromausfall holen Crew-Mitglieder mit Lampe diese heraus – nicht jeder hat eine. Manche Passagiere leuchten mit dem Handy. Im Dunkeln kommt man nur langsam voran und schließt sich lieber denen mit Licht an. Rettungsboote rudern vom Schiff weg, und die Insassen winken, wenn Hilfe naht.", "When the power fails, crew members who carry a flashlight get it out – not everyone has one. Some passengers use their phone light. In the dark people move slowly and prefer to follow those with light. Lifeboats row away from the ship, and the people in them wave when help approaches."], ["Geschafft! Rette so viele wie möglich – die Leiste oben zeigt, wie viele bis zum nächsten Stern fehlen. Nicht jedes Schiff ist verloren: Oben in der Brückenleiste triffst du die großen Entscheidungen.", "Well done! Save as many as you can – the bar at the top shows how many are missing for the next star. Not every ship is lost: the bridge bar at the top is where you make the big decisions."], [": Jedes Schiff und Szenario hat eigene Schwellen – der Bericht nennt „Nächster Stern ab x %“. Für 3 Sterne brauchst du mindestens 3 eigene Eingriffe im Schiff, Brückenbefehle zählen nicht. Wer ein Schiff räumen lässt, das sich gehalten hätte, bekommt höchstens 2 Sterne. Das Freie Spiel gibt keine Sterne.", ": every ship and scenario has its own thresholds – the report shows “Next star at x %”. For 3 stars you need at least 3 actions of your own inside the ship; bridge orders don't count. If you abandon a ship that would have stayed afloat, you get 2 stars at most. Free play gives no stars."], ["Brückenleiste", "Bridge bar"], ["Lecks", "Leaks"], [": Jeder Befehl hat Folgen. Der Alarm löst Gedränge aus, der Notruf braucht einige Sekunden, Stopp bremst Wasser und Risse, halbiert aber die Pumpenleistung und lässt das Schiff im Seegang quer laufen. Geschlossene Schotten können Menschen einschließen.", ": every order has consequences. The alarm causes a crush, the distress call takes a few seconds, stopping the engines slows the water and cracks but halves the pump output and lets the ship turn broadside in heavy seas. Closed bulkheads can trap people."], [": Risse können weiterlaufen und neue Lecks öffnen. Die Leckabwehr der Crew dichtet ab und stellt Lenzpumpen auf. Sie bleibt an Bord, bis „Verlassen“ befohlen wird.", ": cracks can spread and open new leaks. The crew's damage control team seals leaks and sets up bilge pumps. They stay aboard until “abandon ship” is ordered."], [": beobachtet, ob das Wasser steigt. Meldet er „Lage stabil“, lohnt sich der Kampf ums Schiff. Steigt das Wasser schnell, lässt er räumen – du kannst früher entscheiden.", ": watches whether the water is rising. If he reports “situation stable”, it is worth fighting for the ship. If the water rises fast, he orders everyone off – you can decide earlier."], ["Figuren mit Charakter", "Characters with personality"], ["Feine Konturen, Schatten und Licht machen die Menschen besser sichtbar. Brillen, Schals und Rucksäcke, viele neue Sprüche je nach Charakter, Crew-Kommandos, Winken, wenn Rettung naht, und Rufe von Eingeschlossenen.", "Fine outlines, shadows and light make people easier to see. Glasses, scarves and backpacks, many new lines depending on personality, crew commands, waving when rescue approaches and calls from trapped people."], ["Erster Offizier", "First Officer"], ["Kapitän: Lage stabil – wir halten das Schiff. Leckabwehr weitermachen!", "Captain: situation stable – we're keeping the ship. Damage control, carry on!"], ["Kapitän: Das Wasser steigt wieder – alle Mann bereithalten!", "Captain: the water is rising again – all hands stand by!"], [": Leckabwehr – wir bleiben an Bord und halten das Wasser auf", ": damage control – we stay aboard and hold back the water"], ["Tage", "days"], ["Tag", "day"], ["Heute", "Today"], ["Tageseinsatz", "Daily mission"], ["Schwere", "Severity"], ["Heute noch nicht gespielt", "Not played yet today"], ["Serie:", "Streak:"], ["Heute bestes Ergebnis:", "Today's best:"], ["Jeden Tag eine neue Lage. In der Vollversion wechseln auch Schiff und Szenario täglich.", "A new situation every day. In the full version the ship and scenario change daily too."], ["Jeden Tag ein neues Schiff, Szenario und Schaden – für alle gleich.", "A new ship, scenario and damage every day – the same for everyone."], ["Jeden Tag eine neue Lage – für alle gleich: Schiff, Szenario und Schaden stehen fest. Sammle Sterne und halte deine Serie am Leben. Der Knopf steht im Startmenü.", "A new situation every day – the same for everyone: ship, scenario and damage are fixed. Earn stars and keep your streak alive. The button is in the start menu."], ["Kapitän lässt die Maschinen stoppen", "Captain has the engines stopped"], ["Eine Person im Leckbereich eingeschlossen – Schott anklicken öffnet, lässt aber Wasser durch", "One person trapped in the flooded section – clicking a door opens it but lets water through"], ["Brückenbefehle mit Folgen", "Bridge orders with consequences"], ["Jeder Befehl hat jetzt Folgen: Der Alarm löst Gedränge aus, der Funker braucht Zeit für den Notruf, gestoppte Maschinen halbieren die Pumpenleistung und lassen das Schiff im Seegang quer laufen, geschlossene Schotten können Menschen einschließen. Die Lenzpumpen arbeiten jetzt wirklich. Befehle zählen nicht mehr als eigener Eingriff für den 3. Stern.", "Every order now has consequences: the alarm causes a crush, the radio officer needs time for the distress call, stopped engines halve the pump output and let the ship turn broadside in heavy seas, and closed bulkheads can trap people. The bilge pumps now really work. Orders no longer count as your own actions for the 3rd star."], ["Passagiere stürmen zu den Treppen – Gedränge!", "Passengers rush to the stairs – crush!"], ["Brücke: Funker eilt zur Funkstation", "Bridge: radio officer hurries to the radio room"], ["Ohne Fahrt dreht das Schiff quer zur See – es rollt stärker", "Without headway the ship turns broadside to the sea – it rolls harder"], ["Personen im Leckbereich eingeschlossen – Schott anklicken öffnet, lässt aber Wasser durch", "people trapped in the flooded section – clicking a door opens it but lets water through"], ["Schiffsalarm auslösen – alle eilen sofort los, an den Treppen wird es eng", "Sound the ship's alarm – everyone rushes off at once and the stairs get crowded"], ["Notruf absetzen – der Funker braucht einige Sekunden, ohne Strom geht nichts", "Send a distress call – the radio officer needs a few seconds, and nothing works without power"], ["Maschinen stoppen – weniger Wasser und langsamere Risse, aber halbe Pumpenleistung und im Seegang dreht das Schiff quer", "Stop the engines – less water and slower cracks, but half pump output, and in heavy seas the ship turns broadside"], ["Alle wasserdichten Schotten schließen oder öffnen – wer im Leckbereich ist, wird eingeschlossen", "Close or open all watertight doors – anyone in the flooded section gets trapped"], ["Lecks, die sich entwickeln", "Leaks that develop"], ["Risse in der Außenhaut können weiterlaufen und neue Lecks öffnen – Schotten schließen allein reicht nicht immer. Laufende Maschinen und Schlagseite beschleunigen das, Lenzpumpen und Reparaturtrupps halten dagegen. Jeder Einsatz verläuft anders.", "Cracks in the hull plating can spread and open new leaks – closing the bulkheads is not always enough. Running engines and a list speed this up; bilge pumps and repair crews fight back. Every mission plays out differently."], ["Riss läuft weiter – Leck in", "Crack spreads – leak in"], ["Tipp: Maschinen stoppen bremst den Riss – Pumpen und Reparaturtrupps halten dagegen.", "Tip: stopping the engines slows the crack – pumps and repair crews fight back."], ["Maschinen stoppen – weniger Wasser drückt durch das Leck, Risse laufen langsamer weiter", "Stop the engines – less water is forced through the leak and cracks spread more slowly"], ["Neues Schiff: FK Seeschwalbe", "New ship: FV Seeschwalbe"], ["Ein kleiner Fischkutter mit 8 Mann Besatzung und nur einer Rettungsinsel. Schnelle, harte Einsätze – bei Sturm kann er in Sekunden kentern.", "A small fishing trawler with a crew of 8 and only one life raft. Short, tough missions – in a storm it can capsize within seconds."], ["FK Seeschwalbe", "FV Seeschwalbe"], ["Fischkutter", "Fishing trawler"], ["Fischraum", "Fish hold"], ["Netzlast", "Net store"], ["Verarbeitung", "Processing deck"], ["Jedes Schiff mit Charakter", "Every ship has its character"], ["Nordstern: Ladung kann verrutschen. Kattegat: Wasser auf dem Fahrzeugdeck schwappt gefährlich weit. Aurora: viele ältere Gäste. Atlantica: nicht genug Bootsplätze für alle.", "Nordstern: cargo can shift. Kattegat: water on the vehicle deck sloshes dangerously far. Aurora: many elderly guests. Atlantica: not enough lifeboat seats for everyone."], ["Ladung im Frachtraum verrutscht – das Schiff liegt schief", "Cargo shifted in the hold – the ship is listing"], ["Alle in Sicherheit! Das Schiff hat sich übrigens gehalten – mit Schotten schließen und Lecks dichten wäre der 3. Stern drin gewesen.", "Everyone is safe! By the way, the ship stayed afloat – closing bulkheads and sealing leaks would have earned the 3rd star."], ["Tipp: Nicht jedes Leck versenkt das Schiff – beobachte Wasserstand und Schlagseite, bevor du räumen lässt.", "Tip: Not every leak sinks the ship – watch the water level and the list before you order everyone off."], ["Schiff gerettet! Das Wasser steigt nicht mehr – alle an Bord sind in Sicherheit", "Ship saved! The water has stopped rising – everyone on board is safe"], ["Das Schiff hat sich gehalten – es wäre zu retten gewesen. Unnötig aufgegeben: höchstens 2 Sterne.", "The ship stayed afloat – it could have been saved. Abandoned unnecessarily: 2 stars at most."], ["Schiff gerettet – niemand musste von Bord.", "Ship saved – nobody had to leave."], ["3. Stern braucht mindestens 3 eigene Eingriffe. Schiff gerettet – niemand musste von Bord.", "The 3rd star needs at least 3 actions of your own. Ship saved – nobody had to leave."], ["Alarm", "Alarm"], ["Notruf", "Mayday"], ["Stopp", "Stop"], ["Schotten", "Doors"], ["Verlassen", "Abandon"], ["Sicher?", "Sure?"], ["Schiffsalarm auslösen", "Sound the ship's alarm"], ["Notruf absetzen – Rettungsschiff und Hubschrauber kommen", "Send a distress call – rescue ship and helicopter come"], ["Maschinen stoppen – weniger Wasser drückt durch das Leck", "Stop the engines – less water is forced through the leak"], ["Alle wasserdichten Schotten schließen oder öffnen", "Close or open all watertight doors"], ["CO₂-Löschanlage für den größten Brand", "CO₂ system for the largest fire"], ["Befehl: Schiff verlassen", "Order: abandon ship"], ["Luftpolster und schwappendes Wasser", "Air pockets and sloshing water"], ["Abgeschlossene Räume halten Luft fest und kaufen Zeit – Luken und Schotten schließen lohnt sich. Wasser schwappt jetzt träge nach und kann das Schiff aufschaukeln. Die Kamera zeigt wichtige Ereignisse (abschaltbar).", "Sealed rooms trap air and buy time – closing hatches and bulkheads pays off. Water now sloshes with a delay and can rock the ship. The camera shows key events (can be turned off)."], ["Kamera zeigt Ereignisse", "Camera follows events"], ["Menschlichere Figuren", "More human characters"], ["Schwimmen und Untergang", "Swimming and sinking"], ["Licht und Strom", "Light and power"], ["Neue Zwischenfälle", "New incidents"], ["Rekorde und 7 neue Erfolge", "Records and 7 new achievements"], ["Neue Balance", "New balance"], ["Handy und Klang", "Mobile and sound"], ["Abschiedsumarmungen, Husten im Rauch, Angst im Gesicht, nasse Kleidung und Atemhauch in der kalten Nacht. Ärzte versorgen Verletzte.", "Farewell hugs, coughing in smoke, fear on their faces, wet clothes and visible breath on cold nights. Doctors treat the injured."], ["Menschen fallen, tauchen unter und schwimmen – Westen und Ringe entscheiden. Beim Untergang steigt eine Blasensäule auf, Treibgut taucht auf, und das Schiff verschwindet in der Tiefe.", "People fall, go under and swim – life jackets and rings matter. When the ship goes down, a column of bubbles rises, debris surfaces and the hull fades into the depths."], ["Stromausfall in Stufen: Batterie-Notlicht, Notstrom-Generator, Dunkelheit. Dazu Lichtstrahlen im Wasser, Fensterspiegelungen, Feuerschein und Funkenflug.", "Staged power failure: battery lights, emergency generator, darkness. Plus light shafts in the water, window reflections, fire glow and sparks."], ["Verletzte Offiziere, Panik in einem Raum, verzogene Türen (anklicken zum Aufbrechen) und beim Aufprall verbogene Davits (anklicken hilft beim Freimachen).", "Injured officers, panic in a room, warped doors (click to force them open) and davits bent by the impact (clicking helps free them)."], ["Dein Rekord pro Schiff und Szenario, der „knappste Moment“ im Einsatzbericht und 22 Erfolge insgesamt.", "Your record per ship and scenario, the “closest call” in the mission report and 22 achievements in total."], ["Die Szenarien sind schwerer: Ohne dein Eingreifen gibt es kaum noch drei Sterne. Boote legen nicht mehr halbleer ab.", "Scenarios are harder: you rarely get three stars without stepping in. Boats no longer leave half empty."], ["Schnellleiste mit Pause, Tempo und Neustart auf dem Handy, aufgeräumte Panels und 22 neue Sounds.", "Quick bar with pause, speed and restart on phones, tidier panels and 22 new sounds."], ["Rettungsboot", "Lifeboat"], ["Verzogene Tür", "Warped door"], [": anklicken beschleunigt das Klarmachen und löst verbogene Davits.", ": click to speed up preparing it and to free bent davits."], ["(gelb, geschlossen): anklicken bricht sie auf.", "(yellow, closed): click to force it open."], ["Technische Werte", "Technical values"], ["Hilfe", "Help"], ["Gefällt dir das Spiel?", "Enjoying the game?"], ["Nicht mehr anzeigen", "Don't show again"], [" · nur Batterie-Notlicht", " · battery emergency light only"], [" · Notbeleuchtung (Notstrom)", " · emergency lighting (emergency generator)"], ["Winde klemmt – klicken löst sie schneller", "winch jammed – click to free it faster"], ["wird im Gedränge zu Boden gedrückt", "is pushed to the ground in the crush"], ["schrammt an der Bordwand", "scrapes along the hull"], ["Durchsage: Alle Mann zu den Sammelplätzen und Rettungsbooten!", "Announcement: all hands to the muster stations and lifeboats!"], ["Kapitän: Durchsage – Ruhe bewahren, den Anweisungen der Offiziere folgen", "Captain: announcement – stay calm, follow the officers' instructions"], ["beruhigt", "calms"], ["Lebendigere Passagiere", "More lively passengers"], ["Passagiere schlendern jetzt auch in Nachbarräume, weichen Staus an Treppen und Türen aus und laufen mit, wenn sie andere fliehen sehen.", "Passengers now also stroll into neighboring rooms, avoid jams at stairs and doors, and follow the crowd when they see others fleeing."], ["Neues Menü, Erfolge und Foto-Modus", "New menu, achievements and photo mode"], ["Größere, farbige Schiffskarten mit Fortschrittsbalken, 15 Erfolge zum Freischalten und ein Foto-Modus (P): Kamera frei bewegen, Oberfläche ausblenden, Bild speichern. Die Steuerung klappt bei Ruhe von selbst weg.", "Bigger, colorful ship cards with progress bars, 15 achievements to unlock and a photo mode (P): move the camera freely, hide the interface, save a picture. The controls panel tucks away by itself when idle."], ["Foto", "Photo"], ["Bild speichern", "Save picture"], ["Wasserzeichen", "Watermark"], ["Foto beenden", "Exit photo mode"], ["Ziehen: Kamera bewegen · Mausrad: Zoom · P oder Esc: beenden", "Drag: move camera · Mouse wheel: zoom · P or Esc: exit"], ["✓ Bild gespeichert", "✓ Picture saved"], ["Mittel", "Medium"], ["Sprechblasen", "Speech bubbles"], ["Grafik", "Graphics"], ["Automatisch", "Automatic"], ["Niedrig (flüssiger)", "Low (smoother)"], ["Schlauere Passagiere", "Smarter passengers"], ["Paare und Freunde bleiben zusammen und suchen sich. Durchsagen bringen alle schneller in Bewegung, Gedränge bremst, Verschlafene und Betrunkene reagieren spät, und Sprechblasen zeigen, was die Leute denken.", "Couples and friends stay together and look for each other. Announcements get everyone moving faster, crowds slow people down, sleepers and drunks react late, and speech bubbles show what people think."], ["Durchsage: Alle Passagiere zu den Sammelplätzen und Rettungsbooten!", "Announcement: all passengers to the muster stations and lifeboats!"], ["Echte Sounds", "Real sound effects"], ["Das Schiff knarrt, Wasser rauscht, Alarm, Feuer, Hubschrauber, Rettungsboote und mehr: Das Spiel hat jetzt eine neue Klangkulisse.", "The ship creaks, water roars, alarms, fire, helicopter, lifeboats and more: the game now has a brand-new soundscape."], ["Zwei neue Szenarien und Ergebnis teilen", "Two new scenarios and share your result"], ["Neu: Kollision mittschiffs und Sturmschaden. Im Einsatzbericht wählst du jetzt direkt das nächste Szenario und teilst dein Ergebnis als Bild.", "New: Collision amidships and Storm damage. In the mission report you can now pick the next scenario directly and share your result as an image."], ["Kollision mittschiffs", "Collision amidships"], ["Sturmschaden", "Storm damage"], ["📤 Ergebnis teilen", "📤 Share result"], ["✓ Bild gespeichert", "✓ Image saved"], ["✓ Geteilt", "✓ Shared"], ["▶ Starten", "▶ Start"], ["Szenario wählen", "Choose scenario"], ["Das Schiff ist stabil – kein weiterer Wassereinbruch. Du kannst den Einsatz beenden.", "The ship is stable – no further flooding. You can end the mission."], ["💥 Schaden: An", "💥 Damage: on"], ["💥 Schaden: Aus", "💥 Damage: off"], ["👥 Besatzung", "👥 Crew roster"], ["Besatzung und Passagiere", "Crew and passengers"], ["Schadensmodus und Besatzungsliste", "Damage mode and crew roster"], ["Schlage Löcher nur, wenn du willst: Schadensmodus mit Taste D ausschalten, dann die Ansicht mit der Maus ziehen. Die Besatzungsliste (Taste L) zeigt, wer wo ist.", "Punch holes only when you want to: switch damage mode off with the D key, then drag to move the view. The crew roster (L key) shows who is where."], ["Szenario", "Scenario"], ["Chinesisch", "Chinese"], ["Das Spiel gibt es jetzt auch auf Chinesisch (中文). Umschalten im Menü oder in den Einstellungen.", "The game is now also available in Chinese (中文). Switch in the menu or in the settings."], ["Vollbild", "Fullscreen"], ["Neuer Vollbild-Knopf im Menü und in den Einstellungen – oder Taste F.", "New fullscreen button in the menu and in the settings – or press F."], ["Szenario und Ton im Menü", "Scenario and sound in the menu"], ["Wähle das Szenario schon im Startmenü und stelle Ton und Lautstärke dort ein. Dein letztes Szenario ist vorgewählt.", "Pick the scenario right in the start menu and set sound and volume there. Your last scenario is preselected."], ["⛶ Vollbild beenden", "⛶ Exit fullscreen"], ["⛶ Vollbild", "⛶ Fullscreen"], ["Nächster Schritt", "Next step"], ["Überspringen", "Skip"], ["Tutorial wiederholen", "Replay tutorial"], ["Tippe auf den Rumpf unter der Wasserlinie. So schlägst du ein Leck – das Schiff läuft voll.", "Tap the hull below the water line. This punches a hole – the ship starts to flood."], ["Die Crew bemerkt das Leck und gibt Alarm. Tippe jetzt auf ein rot-grünes Schott, um es zu schließen und das Wasser aufzuhalten.", "The crew notices the leak and raises the alarm. Now tap a red/green bulkhead door to close it and hold back the water."], ["Tippe mehrmals auf ein Rettungsboot: Jeder Tipp macht es 20 % klarer. Bei 100 % ist es bereit.", "Tap a lifeboat several times: each tap makes it 20 % more ready. At 100 % it is ready to board."], ["Tippe auf eine Person, dann noch einmal (oder R): Sie wird ins nächste klare Boot gerettet. Rettungen sind begrenzt.", "Tap a person, then tap again (or press R): they are saved into the nearest ready boat. Rescues are limited."], ["Geschafft! Rette so viele wie möglich – die Leiste oben zeigt, wie viele bis zum nächsten Stern fehlen.", "Well done! Save as many as you can – the bar at the top shows how many are missing for the next star."], ["Einsatz beenden", "End mission"], ["Wirklich beenden?", "Really end?"], ["Einsatzbericht", "Mission report"], ["Zeitleiste", "Timeline"], ["Todesursachen", "Causes of death"], ["Im Schiff ertrunken", "Drowned inside the ship"], ["Im Wasser ertrunken", "Drowned at sea"], ["Erstickt (Rauch/CO₂)", "Suffocated (smoke/CO₂)"], ["Verbrannt", "Burned"], ["Keine Verluste", "No casualties"], ["Nochmal", "Retry"], ["Nächstes Szenario", "Next scenario"], ["Freies Spiel – keine Sterne", "Free play – no stars"], ["3. Stern braucht mindestens 3 eigene Eingriffe.", "The 3rd star needs at least 3 actions of your own."], ["Fehler in der Simulation", "Simulation error"], ["Die Simulation wurde angehalten. Mit „Neustart“ beginnst du den Einsatz neu.", "The simulation was stopped. Press “Restart” to begin the mission again."], ["Die Simulation wurde angehalten. Bitte lade die Seite neu.", "The simulation was stopped. Please reload the page."], ["Seite neu laden", "Reload page"], ["Enter: Nochmal · N: Nächstes · Esc: Menü", "Enter: Retry · N: Next · Esc: Menu"], [": retten (Rettungen sind begrenzt).", ": rescue (rescues are limited)."], [": Jedes Schiff und Szenario hat eigene Schwellen – der Bericht nennt „Nächster Stern ab x %“. Für 3 Sterne brauchst du mindestens 3 eigene Eingriffe. Das Freie Spiel gibt keine Sterne.", ": every ship and scenario has its own thresholds – the report shows “Next star at x %”. For 3 stars you need at least 3 actions of your own. Free play gives no stars."], ["Vollversion kaufen", "Buy full version"], ["Schiffsstatus", "Ship status"], ["Sinkrate", "Sink rate"], ["Tiefgang (Kiel)", "Draft (keel)"], ["Neigung (Trim)", "Heel / trim"], ["Wasser im Schiff", "Water in ship"], ["Leck-Zufluss", "Leak inflow"], ["Gewicht / max. Auftrieb", "Weight / max. buoyancy"], ["Bordsystem", "Ship systems"], ["Lage", "Status"], ["Schotten", "Bulkhead doors"], ["Brand / Rauch", "Fire / smoke"], ["alle offen", "all open"], ["An Bord", "On board"], ["Besatzung lebend", "Crew alive"], ["Passagiere lebend", "Passengers alive"], ["Boote klar", "Boats ready"], ["Im Wasser", "In the water"], ["Gerettet (Boote)", "Rescued (boats)"], ["Verluste", "Casualties"], ["Zeit", "Time"], ["Retten (R)", "Rescue (R)"], ["Steuerung", "Controls"], ["Pause", "Pause"], ["Neustart", "Restart"], ["Menü", "Menu"], ["Szenarien", "Scenarios"], ["Freies Spiel (selbst Löcher schlagen)", "Free play (punch your own holes)"], ["Torpedotreffer Bug", "Torpedo hit, bow"], ["Maschinenraum-Leck", "Engine room leak"], ["Maschinenraumbrand", "Engine room fire"], ["Bug eingedrückt", "Bow stove in"], ["Eisberg-Kollision", "Iceberg collision"], ["Einstellungen", "Settings"], ["Lochradius (Klick)", "Hole radius (click)"], ["Crew-Größe (ab Neustart)", "Crew size (from restart)"], ["Seegang", "Sea state"], ["Ton an/aus", "Sound on/off"], ["Ton an", "Sound on"], ["Ton aus", "Sound off"], ["Ton", "Sound"], ["Lautstärke", "Volume"], ["Auto-Schotten Unterdeck (20 s nach Alarm)", "Auto-close lower deck doors (20 s after alarm)"], ["Klick/Tippen", "Click/tap"], ["auf Rumpf/Raum: Hüllenbruch (unter der Wasserlinie flutet es; erneuter Klick vergrößert das Loch).", "on hull/room: hull breach (below the waterline it floods; clicking again enlarges the hole)."], ["Schott", "Door"], ["(rot/grün): öffnen/schließen – geschlossene Schotten blockieren auch die Crew. Das Unterdeck schließt nach dem Alarm automatisch (abschaltbar).", "(red/green): open/close – closed bulkhead doors also block the crew. The lower deck closes automatically after the alarm (can be turned off)."], ["Luke", "Hatch"], ["im Deck: öffnen/schließen.", "in the deck: open/close."], ["Crew", "Crew"], [": Kamera folgt. Zweiter Klick /", ": camera follows. Second click /"], [": retten (5 Rettungen).", ": rescue (5 rescues)."], ["Ton an/aus ·", "Sound on/off ·"], ["Leertaste", "Space"], ["Pause ·", "Pause ·"], ["Tempo ·", "Speed ·"], ["Fokus lösen · Mausrad: Zoom", "release focus · mouse wheel: zoom"], ["Schiff wählen", "Choose ship"], ["Raum antippen für Details", "Tap a room for details"], ["Start", "Start"], ["1–6 wählen · Enter starten · M Ton", "1–6 select · Enter start · M sound"], ["Tipp: Schlage ein Loch unter die Wasserlinie – oder wähle ein Szenario.", "Tip: punch a hole below the waterline – or pick a scenario."], ["Nur in der Vollversion", "Full version only"], ["Vollversion", "Full version"], ["Kapitän", "Captain"], ["Panels", "Panels"], ["Szenario wählen oder „Neustart“ drücken", "Choose a scenario or press “Restart”"], ["EINSATZBERICHT", "MISSION REPORT"], ["Gerettet:", "Rescued:"], ["Verluste:", "Casualties:"], ["Alarm ausgelöst", "Alarm raised"], ["Alarm gegeben", "Alarm raised"], ["Notruf abgesetzt", "Distress call sent"], ["Kein Notruf abgesetzt", "No distress call sent"], ["Schiff-verlassen-Befehl", "Abandon-ship order"], ["Erstes Boot im Wasser", "First boat in the water"], ["Untergang", "Sinking"], ["Aus dem Wasser geholt (Rettungsschiff)", "Pulled from the water (rescue ship)"], ["Bootsinsassen vom Rettungsschiff aufgenommen", "Boat occupants picked up by rescue ship"], ["Überlebende:", "Survivors:"], ["DAS SCHIFF IST GESUNKEN", "THE SHIP HAS SUNK"], ["⚠ ALARM – SCHIFF HAVARIERT ⚠", "⚠ ALARM – SHIP DAMAGED ⚠"], ["PAUSE", "PAUSE"], ["Weiter", "Resume"], ["Kein Brand an Bord", "No fire on board"], ["Schaden unbemerkt", "Damage unnoticed"], ["Netz OK", "Power OK"], ["BLACKOUT", "BLACKOUT"], ["Notstrom aktiv", "Emergency power on"], ["Notstrom (Brücke)", "Emergency power (bridge)"], ["Teilausfall (", "Partial failure ("], ["Generator ausgefallen", "Generator failed"], ["Hauptschalttafel ausgefallen", "Main switchboard failed"], ["Stromausfall – Notstrom in ca.", "Power failure – emergency power in approx."], ["Maschine läuft", "Engine running"], ["Maschine steht", "Engine stopped"], ["Notruf nicht möglich: Funkanlage ohne Strom", "Distress call impossible: radio has no power"], ["ALARM! Schiffsalarm ausgelöst", "ALARM! Ship alarm sounded"], ["ALARM! Schiffsalarm von der Brücke ausgelöst", "ALARM! Ship alarm sounded from the bridge"], ["Brücke informiert", "Bridge informed"], ["Brücke: Maschinen stoppen", "Bridge: stop engines"], ["Brücke: Maschinen wieder voraus", "Bridge: engines ahead again"], ["Brücke: Schotten werden geöffnet", "Bridge: opening the bulkhead doors"], ["Brücke: alle wasserdichten Schotten schließen", "Bridge: closing all watertight doors"], ["Crew prüft Schaden", "Crew inspecting the damage"], ["MAYDAY!", "MAYDAY!"], ["Notruf seit", "Distress call for"], ["Kapitän befiehlt: Schiff verlassen!", "Captain orders: abandon ship!"], ["Kapitän: Durchsage – Ältere und Verletzte zuerst, nicht drängeln", "Captain: announcement – elderly and injured first, no pushing"], ["Kapitän: Durchsage – Rettungswesten anlegen, zu den Booten gehen", "Captain: announcement – put on life jackets, go to the boats"], ["Kapitän: Durchsage – Ruhe bewahren, den Anweisungen der Crew folgen", "Captain: announcement – stay calm, follow the crew's instructions"], ["Leitstelle: Rettungsschiff alarmiert", "Control: rescue ship alerted"], ["Rettungsschiff in", "Rescue ship in"], ["Rettungsschiff vor Ort (", "Rescue ship on scene ("], ["SAR-Hubschrauber im Anflug", "SAR helicopter inbound"], ["Hubschrauber voll – fliegt ab", "Helicopter full – departing"], ["Hubschrauber windet", "Helicopter is hoisting"], ["Hubschrauber: Seegang zu hoch für Windenrettung", "Helicopter: sea too rough for hoist rescue"], ["Druckwelle reißt den Schiffsboden auf: Wassereinbruch in", "Blast tears open the hull bottom: flooding in"], ["Hitze schwächt die Außenhaut: Rumpf in", "Heat weakens the hull plating: hull in"], ["Rumpf aufgerissen:", "Hull breached:"], ["Leck in", "Leak in"], ["Gegenstände treiben in", "Objects are floating in"], ["Kurzschluss durch eindringendes Wasser in", "Short circuit from incoming water in"], ["EXPLOSION in", "EXPLOSION in"], ["FEUER in", "FIRE in"], ["Feuer greift von", "Fire spreads from"], ["Brand in", "Fire in"], ["CO₂-Warnung in", "CO₂ warning in"], ["CO₂-Löschanlage ausgelöst in", "CO₂ extinguishing system released in"], ["CO₂-Löschanlage läuft bereits", "CO₂ extinguishing system already running"], ["🧯 CO₂-Löschanlage (größter Brand)", "🧯 CO₂ extinguishing system (largest fire)"], ["🧯 CO₂ aktiv in", "🧯 CO₂ active in"], ["🧯 CO₂-Warnung", "🧯 CO₂ warning"], ["Davit-Winde von Boot", "Davit winch of boat"], [": Raum räumen – Auslösung in 10 s", ": evacuate room – release in 10 s"], [": Schott nicht mehr sicher zu schließen – Rückzug", ": door can no longer be closed safely – retreat"], [": Wasser erreicht die Generatoren – Kurzschluss, Rauch", ": water reaches the generators – short circuit, smoke"], [": Wasser erreicht die Kessel – Feuer erlischt", ": water reaches the boilers – fires go out"], [": Wasser erreicht die Maschine – Maschine fällt aus", ": water reaches the engine – engine fails"], ["Luke aufgesprungen:", "Hatch burst open:"], ["Luke klemmt:", "Hatch jammed:"], ["Luke:", "Hatch:"], ["Schott gebrochen:", "Door broken:"], ["Schott klemmt:", "Door jammed:"], ["Schott:", "Door:"], ["Tür aufgedrückt:", "Door forced open:"], ["Tür zwischen", "Door between"], ["Tür:", "Door:"], ["– lässt sich nicht mehr schließen", "– can no longer be closed"], ["– lässt sich nicht schließen", "– cannot be closed"], ["aufgehalten – klicken zum Loslassen", "held open – click to release"], ["geschlossen – klicken zum Öffnen", "closed – click to open"], ["offen – klicken zum Schließen", "open – click to close"], ["zu (gibt bei Wasserdruck nach) – klicken zum Aufhalten", "closed (gives way under water pressure) – click to hold open"], ["durch Wasserdruck aufgesprungen", "burst open by water pressure"], ["durch Wasserdruck gebrochen", "broken by water pressure"], ["vom Wasserdruck aufgedrückt", "forced open by water pressure"], ["⚙ Maschinen stoppen", "⚙ Stop engines"], ["⚙ Maschinen wieder voraus", "⚙ Engines ahead again"], ["🚪 Schotten wieder öffnen", "🚪 Reopen bulkhead doors"], ["🚪 Wasserdichte Schotten schließen", "🚪 Close watertight doors"], ["⏸ Pause", "⏸ Pause"], ["▶ Weiter", "▶ Resume"], ["⏸ PAUSE", "⏸ PAUSE"], ["⚓ Schiffsstatus", "⚓ Ship status"], ["⚓ Kapitän", "⚓ Captain"], ["↺ Neustart", "↺ Restart"], ["⌂ Menü", "⌂ Menu"], ["☰ Panels", "☰ Panels"], ["🔊 Ton an", "🔊 Sound on"], ["🔇 Ton aus", "🔇 Sound off"], ["🔒 Nur in der Vollversion", "🔒 Full version only"], ["befiehlt: Schiff verlassen!", "orders: abandon ship!"], ["bemerkt Wasser/Einschlag", "notices water/impact"], ["bricht ab und stürzt ins Wasser", "breaks off and crashes into the water"], ["bricht hustend zusammen", "collapses coughing"], ["brennt durch", "burns through"], ["dichtet ein Leck ab (", "seals a leak ("], ["dichtet ein Leck ab", "seals a leak"], ["drängelt", "pushes past"], ["eilt zum Brand in", "rushes to the fire in"], ["eilt zu einem Verletzten", "rushes to an injured person"], ["eilt zu", "rushes to"], ["erstarrt vor Angst", "freezes in fear"], ["erstickt im CO₂", "suffocates in the CO₂"], ["erstickt im Rauch", "suffocates in the smoke"], ["ertrinkt im Wasser", "drowns"], ["führt", "leads"], ["geführt", "led"], ["geht über Bord", "goes overboard"], ["gelöscht", "extinguished"], ["gibt die Aufgabe auf und flieht", "gives up and flees"], ["greift einen Rettungsring", "grabs a life ring"], ["greift einen treibenden Rettungsring", "grabs a floating life ring"], ["hört Wasser rauschen", "hears water rushing"], ["hört lautes Wasserrauschen", "hears loud rushing water"], ["in Betrieb", "in operation"], ["ist erschöpft", "is exhausted"], ["ist ertrunken", "has drowned"], ["kann sich nicht mehr festhalten", "can no longer hold on"], ["klammert sich fest", "clings on"], ["klar zum Besteigen", "ready to board"], ["legt ab (", "casts off ("], ["lässt", "lets"], ["nimmt Rettungsboot", "takes lifeboat"], ["nimmt eine Lenzpumpe in", "takes a bilge pump in"], ["prallt gegen die Wand", "hits the wall"], ["rutscht in", "slides into"], ["rutscht von der Leiter ab", "slips off the ladder"], ["rutscht über die Reling ins Wasser", "slides over the rail into the water"], ["schließt Luke (", "closes hatch ("], ["schließt Schott (", "closes door ("], ["schließt Schott", "closes door"], ["setzt Notruf ab – Position übermittelt", "sends a distress call – position transmitted"], ["sieht Wasser:", "sees water:"], ["springt mit Rettungsring ins Wasser", "jumps into the water with a life ring"], ["stirbt bei der Explosion", "dies in the explosion"], ["stürzt auf der Treppe", "falls on the stairs"], ["stürzt", "falls"], ["trifft am Havaristen ein", "arrives at the stricken ship"], ["und befreit Eingeschlossene", "and frees trapped people"], ["undicht – Wassereinbruch!", "leaking – flooding!"], ["verbrennt im Feuer", "burns in the fire"], ["verliert auf dem schrägen Boden den Halt", "loses footing on the sloping floor"], ["wurde versorgt und kann selbst gehen", "has been treated and can walk"], ["zieht sich vom Brand zurück", "retreats from the fire"], ["zu Hilfe", "to help"], ["zur Krankenstation", "to the sick bay"], ["· Auto in", "· auto in"], ["· nur Batterie-Notlicht", "· battery emergency light only"], ["· Luftpolster", "· air pocket"], ["· Notbeleuchtung", "· emergency lighting"], ["(Notstrom)", "(emergency generator)"], ["· Panik", "· panic"], ["· Rauch", "· smoke"], ["· ohne Strom", "· no power"], ["öffnet", "opens"], ["über", "over"], ["– Brand!", "– fire!"], ["– Funk ohne Strom!", "– radio without power!"], ["– kann sich selbst retten", "– can save themselves"], ["– wird per Rettungsboot evakuiert", "– evacuated by lifeboat"], ["– ziehen und werfen", "– drag and throw"], ["(am Rettungsring)", "(on a life ring)"], ["(schwer verletzt) zum Rettungsboot", "(seriously injured) to the lifeboat"], ["auf (", "on ("], ["aus dem Wasser,", "from the water,"], ["befreien (eingeschlossen:", "free (trapped:"], ["den Vortritt", "precedence"], ["erste Hilfe", "first aid"], ["Besatzung</div>", "crew</div>"], ["·   noch an Bord / im Wasser:", "·   still on board / in the water:"], ["·  Deck", "·  Deck"], ["·  davon gerettet:", "·  of which rescued:"], ["% geflutet", "% flooded"], ["% klar – klicken beschleunigt das Klarmachen", "% ready – click to speed up preparation"], ["% · Kraft", "% · power"], ["% · Rettungen übrig:", "% · rescues left:"], ["Decks ·", "decks ·"], ["Bootsinsassen)", "boat occupants)"], ["bekämpft einen Brand", "fights a fire"], ["bereit in der Krankenstation", "ready in the sick bay"], ["bereitet sich auf die Flucht vor", "prepares to flee"], ["bringt Patient zur Krankenstation", "brings a patient to the sick bay"], ["das Schott", "the door"], ["die Luke", "the hatch"], ["erhält erste Hilfe", "receives first aid"], ["flüchtet vor dem Wasser", "flees from the water"], ["geht die Treppe hinauf", "climbs the stairs"], ["geht die Treppe hinunter", "goes down the stairs"], ["geht seiner Arbeit nach", "goes about their work"], ["hangelt sich Richtung Rettungsboot", "pulls themself toward the lifeboat"], ["hangelt sich zum nächsten Halt", "pulls themself to the next handhold"], ["horcht auf (Geräusch)", "listens up (noise)"], ["hustet im Rauch", "coughs in the smoke"], ["hält sich fest", "holds on"], ["im Wasser", "in the water"], ["in Sicherheit", "safe"], ["legt Rettungsweste an", "puts on a life jacket"], ["leistet erste Hilfe", "gives first aid"], ["leitet die Evakuierung (Brücke)", "directs the evacuation (bridge)"], ["liegt am Boden", "lies on the floor"], ["läuft zum Rettungsboot", "runs to the lifeboat"], ["macht Boot klar (Selbsthilfe)", "prepares a boat (self-help)"], ["macht Rettungsboot klar", "prepares a lifeboat"], ["meldet den Schaden", "reports the damage"], ["prüft den Schaden", "inspects the damage"], ["richtet eine Lenzpumpe ein", "sets up a bilge pump"], ["rutscht über den schrägen Boden", "slides across the sloping floor"], ["schaufelt Kohle in den Kessel", "shovels coal into the boiler"], ["schließt Schott/Luke", "closes door/hatch"], ["schließt ein Schott", "closes a door"], ["sucht den Weg nach oben", "looks for a way up"], ["sucht einen Ausweg", "looks for a way out"], ["treibt am Rettungsring", "drifts on a life ring"], ["unauffällig", "average"], ["unterhält sich", "chats"], ["untersucht einen Patienten", "examines a patient"], ["warnt Passagiere", "warns passengers"], ["wartet an Deck", "waits on deck"], ["wartet auf Befehle", "waits for orders"], ["wartet auf den Arzt", "waits for the doctor"], ["wartet mit Rettungsring", "waits with a life ring"], ["wird abgeschleppt", "is being towed"], ["wird untersucht", "is being examined"], ["wird zur Krankenstation geführt", "is led to the sick bay"], ["ängstlich", "anxious"], ["Gehirnerschütterung", "Concussion"], ["Knochenbruch", "Broken bone"], ["Platzwunde mit Blutverlust", "Laceration with blood loss"], ["Prellung", "Bruise"], ["Schürfwunden", "Scrapes"], ["Verstauchung", "Sprain"], ["Chefoffizier", "Chief Officer"], ["Offizier", "Officer"], ["1. Offizier", "1st Officer"], ["2. Offizier", "2nd Officer"], ["3. Offizier", "3rd Officer"], ["4. Offizier", "4th Officer"], ["5. Offizier", "5th Officer"], ["Funkoffizier", "Radio operator"], ["Maschinist", "Engineer"], ["Heizer", "Stoker"], ["Steward", "Steward"], ["Matrose", "Seaman"], ["Schiffsarzt", "Ship's doctor"], ["Sanitäter", "Paramedic"], ["Passagiere", "Passengers"], ["Passagier", "Passenger"], ["Kind", "Child"], ["Besatzung", "Crew"], ["Kpt.", "Capt."], ["Gesellschaft", "Company"], ["Passagierfrachter", "Passenger freighter"], ["Küstenmotorschiff", "Coaster"], ["Kreuzfahrtschiff", "Cruise ship"], ["Autofähre (RoPax)", "Car ferry (RoPax)"], ["Ozeandampfer (Vier-Schornstein-Liner)", "Ocean liner (four-funnel liner)"], ["Küstenwache Falken", "Coast Guard Falken"], ["Seenotkreuzer Hermine", "Lifeboat cruiser Hermine"], ["Länge", "Length"], ["Ankerwinde", "Windlass"], ["Bibliothek", "Library"], ["Bugstrahlraum", "Bow thruster room"], ["Bugtank", "Bow tank"], ["Café", "Café"], ["Crew-Kabinen", "Crew cabins"], ["Fahrzeugdeck", "Vehicle deck"], ["Fracht/Technik", "Cargo/Technical"], ["Frachtraum", "Cargo hold"], ["Funkraum", "Radio room"], ["Generatorraum", "Generator room"], ["Große Treppe", "Grand Staircase"], ["Kab.", "Cab."], ["Kabinen Bug", "Cabins bow"], ["Kabinen Heck", "Cabins stern"], ["Kabinen", "Cabins"], ["Kasino", "Casino"], ["Kesselraum", "Boiler room"], ["Kombüse", "Galley"], ["Krankenstation", "Sick bay"], ["Laderaum", "Cargo hold"], ["(oben)", "(upper)"], ["Lager Bug", "Storeroom bow"], ["Lager", "Storeroom"], ["Lounge", "Lounge"], ["Mannschaftsraum", "Crew quarters"], ["Maschinenraum", "Engine room"], ["Medizin/Funk", "Medical/Radio"], ["Messe", "Mess"], ["Offiziersmesse", "Officers' mess"], ["Restaurant", "Restaurant"], ["Ruderraum", "Steering gear room"], ["Salon", "Salon"], ["Sonstiges", "Other"], ["Tankraum", "Tank room"], ["Theater", "Theatre"], ["Treppe", "Stairs"], ["Werkstatt", "Workshop"], ["Brücke", "Bridge"], ["Decks", "Decks"], ["Deck", "Deck"], ["Boot", "Boat"], ["Rettungsboote", "Lifeboats"], ["Rettungsboot:", "Lifeboat:"], ["Rettungsring", "Life ring"], ["Schornsteine", "Funnels"], ["Schornstein", "Funnel"], ["Strom", "Power"], ["Maschinenteil", "Engine part"], ["Maschine", "Engine"], ["Tank", "Tank"], ["Kessel", "Boilers"], ["Fahrrad", "Bicycle"], ["Fass", "Barrel"], ["Gepäckwagen", "Luggage cart"], ["Kanister", "Jerrycan"], ["Kiste", "Crate"], ["Koffer", "Suitcase"], ["Kohlesack", "Coal sack"], ["Liegestuhl", "Deck chair"], ["Palette", "Pallet"], ["Postsack", "Mail sack"], ["Sack", "Sack"], ["Schrankkoffer", "Trunk"], ["Sitzbank", "Bench"], ["Stuhl", "Chair"], ["Tauwerk", "Rope"], ["Tisch", "Table"], ["Topfpflanze", "Potted plant"], ["Werkzeugkiste", "Toolbox"], ["Wasser", "Water"], ["hilft", "helps"], ["sucht", "looks for"], ["bringt", "brings"], ["untersucht", "examines"], ["will", "wants to"], ["Zonen)", "zones)"], ["Personen)", "people)"], ["und", "and"], ["(verletzt)", "(injured)"], ["an Bord", "on board"], ["befreit Eingeschlossene", "frees trapped people"], ["Brandherd", "fire source"], ["Rauch", "Smoke"], ["(Heck ↓)", "(stern ↓)"], ["(Bug ↓)", "(bow ↓)"], ["besonnen", "level-headed"], ["mutig", "brave"], ["hilfsbereit", "helpful"], ["egoistisch", "selfish"], ["stur", "stubborn"], ["ahnungslos", "unaware"], ["flieht", "fleeing"], ["gerettet", "rescued"], ["ertrunken", "drowned"], ["schwimmt", "swimming"], ["sitzt", "sitting"], ["klettert", "climbing"], ["untergetaucht", "submerged"], ["DEMO · SS Meridian · Vollversion: 5 Schiffe, 8 Szenarien", "DEMO · SS Meridian · Full version: 5 ships, 8 scenarios"], ["Schiff wählen · 8 Schiffe · 15 Szenarien", "Choose ship · 8 ships · 15 scenarios"], ["Exklusiv", "Exclusive"], ["Produktentanker", "Product tanker"], ["Arktischer Eisbrecher", "Arctic icebreaker"], ["Kesselbruch", "Boiler burst"], ["Gasexplosion", "Gas explosion"], ["Monsterwelle", "Rogue wave"], ["Rumpfbruch", "Hull fracture"], ["Meuterei", "Mutiny"], ["Kentern", "Capsize"], ["Monsterwelle: Aufbauten zertrümmert, Wasser dringt von oben ein", "Rogue wave: superstructure smashed, water pours in from above"], ["Dieses Schiff: nur in der Vollversion", "This ship: full version only"], ["8×-Zeitraffer: nur in der Vollversion", "8× time lapse: full version only"], ["8×-Zeitraffer: Vollversion", "8× time lapse: full version"], ["Weiter mit der Demo", "Continue with the demo"], ["5 Schiffe, u. a. RMS Atlantica", "5 ships, including RMS Atlantica"], ["8 Szenarien", "8 scenarios"], ["Seegang, Crew-Größe, 8× Tempo", "Sea state, crew size, 8× speed"], ["Unbegrenzte Rettungen", "Unlimited rescues"], ["Keine Werbung", "No ads"], ["Kauf wiederherstellen", "Restore purchase"], ["Prüfe Käufe …", "Checking purchases …"], ["Kauf abgebrochen.", "Purchase cancelled."], ["Kein früherer Kauf gefunden.", "No previous purchase found."], ["Kauf nicht möglich:", "Purchase not possible:"], ["★ Vollversion freischalten", "★ Unlock full version"], ["Vollversion freischalten", "Unlock full version"], ["▶ SPIELEN", "▶ PLAY"], [": retten (5 Rettungen pro Einsatz).", ": rescue (5 rescues per mission)."], ["Crew-Größe", "Crew size"], ["Spielbar", "Playable"], ["Zentrieren", "Center"], ["Status", "Status"], ["Tempo", "Speed"], ["Enter starten · M Ton", "Enter start · M sound"], ["Demo:", "Demo:"], ["Nur im Menü", "Menu only"], ["✦ Update-Log", "✦ Update log"], ["Update-Log", "Update log"], ["Neu in diesem Update", "New in this update"], ["Sternesystem", "Star system"], ["Bis zu 3 Sterne pro Szenario und Schiff, je nach Rettungsquote. Dein Bestwert wird gespeichert.", "Up to 3 stars per scenario and ship, based on your rescue rate. Your best result is saved."], ["Deutsch und Englisch", "German and English"], ["Das ganze Spiel gibt es jetzt in beiden Sprachen. Umschalten im Menü oder in den Einstellungen.", "The whole game is now available in both languages. Switch in the menu or in the settings."], ["RMS Atlantica überarbeitet", "RMS Atlantica reworked"], ["Der Vierschornstein-Liner wirkt realistischer: neue Schornsteine, Aufbauten und Offiziere mit Rängen.", "The four-funnel liner looks more realistic: new funnels, superstructure and officers with ranks."], ["Schließen", "Close"], ["Neuer Bestwert!", "New best!"], ["Alle Sterne!", "All stars!"], ["Sterne", "Stars"], [": ★ ab 50 %, ★★ ab 75 %, ★★★ ab 90 % Gerettete – der Bestwert wird je Schiff und Szenario gespeichert.", ": ★ at 50 %, ★★ at 75 %, ★★★ at 90 % rescued – your best is saved per ship and scenario."]];
        var ZHEN = {
            "Loading…": "加载中…",
            "Get the full version": "获取完整版",
            "Includes the Android version (APK)": "含安卓版（APK）",
            "More ships, more scenarios": "更多船只，更多场景",
            "+5 ships in the full version": "完整版另有 5 艘船",
            "+6 scenarios": "另有 6 个场景",
            "Full version ▸": "完整版 ▸",
            "Own holes – no stars": "自己打的洞——不计星级",
            "You punched your own holes – this mission does not count for stars.": "你自己打了洞——本次任务不计星级。",
            "Torpedo hit at the bow!": "船首被鱼雷击中！",
            "Explosion at the bow – sea mine!": "船首爆炸——水雷！",
            "End tutorial": "结束教程",
            "Skip step": "跳过此步",
            "Continue ▶": "继续 ▶",
            "🛟 Rescue (R)": "🛟 救援（R）",
            "Look out – a torpedo is heading for the bow!": "注意——一枚鱼雷正冲向船首！",
            "Hit! Water is pouring into the bow. Watch: the crew notices the leak and raises the alarm.": "命中！海水正涌入船首。看：船员发现漏水并拉响警报。",
            "Close a bulkhead: tap a highlighted red-green door. That keeps the water in its section.": "关闭一道水密门：点击标亮的红绿色门，把水挡在该舱段内。",
            "Get a lifeboat ready: tap the highlighted boat several times – each tap adds 20 %.": "准备救生艇：多次点击标亮的救生艇——每次点击增加20%。",
            "Rescue someone: tap a person, then tap “Rescue” (or tap again / press R). They go into the nearest boat.": "救一个人：先点击一个人，再点击“救援”（或再点一次／按R）。此人会进入最近的救生艇。",
            "Well done! The mission now carries on as normal – save as many as you can. The bar at the top shows how many you need for the next star.": "完成！任务现在正常继续——尽可能多地救人。顶部栏显示距离下一颗星还差多少人。",
            "two fingers: zoom": "双指：缩放",
            "Shaft tunnel": "轴隧",
            "Turbine room": "涡轮机舱",
            "Turbines": "涡轮机",
            "Coal bunker": "煤舱",
            "Mail room": "邮件室",
            "First-class cabins": "头等舱客房",
            "Second-class cabins": "二等舱客房",
            "Third-class cabins": "三等舱客房",
            "1st-cl. cabins": "头等客房",
            "2nd-cl. cabins": "二等客房",
            "3rd-cl. cabins": "三等客房",
            "First-class dining saloon": "头等舱餐厅",
            "Second-class dining saloon": "二等舱餐厅",
            "Third-class dining saloon": "三等舱餐厅",
            "Smoking room": "吸烟室",
            "Calm night": "平静之夜",
            "A new ship, scenario, weather and damage every day – the same for everyone.": "每天都有新的船只、情景、天气和损伤——所有人都一样。",
            "Next star: take more action yourself": "下一颗星：多亲自操作",
            "Next star: keep the ship afloat instead of evacuating": "下一颗星：保住船只，不要弃船",
            "Without your own actions the grade is capped at B.": "没有亲自操作时，评级最高为B。",
            "Torpedo": "鱼雷",
            "First Officer": "大副",
            "Free play": "自由模式",
            "Engine leak": "机舱漏水",
            "Engine fire": "机舱火灾",
            "Bow damage": "船首受损",
            "Iceberg": "冰山",
            "Collision": "碰撞",
            "Sea mine": "水雷",
            "no stars": "无星级",
            "Recommended": "推荐",
            "Challenge:": "挑战：",
            "No distress call": "禁止求救",
            "Night and storm": "暴风雨之夜",
            "Off": "关闭",
            "Challenge completed:": "挑战完成：",
            "Challenge failed:": "挑战未完成：",
            "(at least 2 stars needed)": "（至少需要2颗星）",
            "Radio jammed – no distress call possible": "无线电受干扰——无法发出求救信号",
            "Completed challenges": "已完成的挑战",
            "Cadet": "实习生",
            "Third Officer": "三副",
            "Second Officer": "二副",
            "Commodore": "准将",
            "New rank:": "新军衔：",
            "Next rank:": "下一军衔：",
            "Highest rank reached": "已达最高军衔",
            "Your rank: the sum of your best stars across all scenarios.": "你的军衔：所有场景最佳星数之和。",
            "First mission": "首次任务",
            "An easy mission with a star goal – now it counts!": "带星级目标的简单任务——这次要动真格了！",
            "Ship saved – but not everyone survived.": "船保住了——但并非所有人都幸存。",
            "Ship saved – everyone still on board is safe.": "船保住了——仍在船上的人都安全了。",
            "Crew lowers the first boat on its own": "船员擅自放下第一艘救生艇",
            "First boat in the water (before the abandon order)": "第一艘救生艇下水（弃船命令之前）",
            "Start daily mission": "开始每日任务",
            "Ranks and daily mission": "军衔与每日任务",
            "Collect stars and rise through the ranks. The menu now has a daily mission with a streak, and scenarios are picked as tiles. Stars now require you to step in yourself. Plus: a “Minimal” graphics level for weak devices, a tidier phone layout and a more consistent mission report.": "收集星星，提升军衔。菜单中每天都有带连续记录的每日任务，场景改为卡片选择。现在只有亲自介入才能获得星星。此外：为低性能设备新增“最低”画质、整理了手机布局，任务报告也更加一致。",
            "The crew acted on its own. For more stars you have to step in yourself: give orders, click doors and boats.": "船员自行处置了险情。想要更多星星，你必须亲自介入：下达命令、点击舱门和救生艇。",
            "Next star: step in yourself": "下一颗星：亲自介入",
            "Minimal (lower resolution)": "最低（降低分辨率）",
            "Fuel line burst – fire in the ": "燃油管道破裂，起火：",
            "High": "高",
            "Achievements": "成就",
            "Tutorial": "教程",
            "Music": "音乐",
            "A mast slams into the water as the ship capsizes and snaps": "船只倾覆时桅杆砸到水面并折断",
            "⚓ Follow the wreck": "⚓ 跟随残骸",
            "🛟 Stay at the surface": "🛟 留在水面",
            "Report ▶": "报告 ▶",
            "End of round": "回合结束",
            "Follow the wreck": "跟随残骸",
            "Stay at the surface": "留在水面",
            "Straight to the report": "直接查看报告",
            "Grand finale": "壮观的结局",
            "When the ship goes down, the camera follows it to the seabed – only then does the report appear. \"Skip\" or Enter continues right away.": "船沉没时，镜头会一直跟随到海底——之后才显示报告。按“跳过”或回车键可立即继续。",
            "New title screen": "全新标题画面",
            "The main menu now shows your ship in a slow camera move. You can reset your progress in the settings; the game warns you if the browser cannot save.": "主菜单现在以缓慢的镜头运动展示你的船。你可以在设置中重置进度；如果浏览器无法保存，游戏会提醒你。",
            "Skip ▶": "跳过 ▶",
            "Keep your ship afloat – or save everyone you still can.": "让你的船浮在水面——或者救出所有还能救的人。",
            "⚠ Your progress can't be saved in this browser (e.g. private mode). Progress and stars are lost when you close it.": "⚠ 此浏览器无法保存你的进度（例如隐私模式）。关闭后进度和星星将丢失。",
            "⚠ Progress is not saved in this browser.": "⚠ 此浏览器不保存进度。",
            "Reset progress": "重置进度",
            "Really delete everything? Tap again": "真的要全部删除吗？再点一次",
            "Wrecks on the seabed": "海底残骸",
            "Sinking ships now hit the seabed: bow or stern crumples, long hulls can break in two, mud is churned up. After the report you can go and look at the wreck.": "沉船现在会撞上海底：船首或船尾被挤压变形，长船体可能断成两截，泥沙被搅起。报告之后你可以去查看残骸。",
            "Masts snap": "桅杆折断",
            "Masts break under heavy list, water pressure or on impact and sink with their stays – the ropes sag, swing and snap.": "桅杆会在严重倾斜、水压或撞击时折断，并连同支索一起下沉——缆绳会下垂、摆动并断裂。",
            "⚓ View the wreck on the seabed": "⚓ 查看海底残骸",
            "A mast snaps under the heavy list": "桅杆因严重倾斜而折断",
            "Water pressure tears a mast off": "水压扯断了一根桅杆",
            "The wreck settles gently on the seabed": "残骸轻轻落在海底",
            "The bow slams into the seabed and crumples": "船首撞上海底并被挤压变形",
            "The stern slams into the seabed and crumples": "船尾撞上海底并被挤压变形",
            "Masts break on impact": "桅杆在撞击中折断",
            "The hull breaks in two on impact!": "船体在撞击中断成两截！",
            "The wreck comes to rest on the seabed": "残骸在海底静止下来",
            "Bow stove in": "船首撞瘪",
            "Hypothermia": "失温",
            "How long people survive in the water now depends on its temperature \u2013 from ice-cold \u22122 \u00b0C in the North Atlantic to a mild 20 \u00b0C at dawn. The temperature is shown on the left.": "人在水中能坚持多久现在取决于水温——从北大西洋冰冷的 −2 °C 到黎明时温和的 20 °C。水温显示在左侧面板中。",
            ": the colder the water, the shorter people survive in it. At night and in a storm every minute until rescue counts.": "：水越冷，人在水中存活的时间越短。夜间和风暴中，获救前的每一分钟都很关键。",
            "Water temperature": "水温",
            "The water is ice-cold – people in it have only minutes.": "海水冰冷——落水者只有几分钟。",
            "The water is cold – swimmers lose heat quickly.": "海水寒冷——落水者很快失温。",
            "The water is cool – swimmers can hold out a little longer.": "海水较凉——落水者能多坚持一会儿。",
            "Weather and time of day": "天气与时间",
            "Every mission gets its own mood: stormy night, dawn, moonlit night or thick fog \u2013 in fog the rescuers take longer. You can also fix the weather in the settings. Plus hull plating and rust streaks.": "每次任务都有自己的氛围：暴风雨之夜、黎明、月夜或浓雾——起雾时救援需要更长时间。你也可以在设置中固定天气。另外船壳增加了钢板接缝和锈迹。",
            "Weather": "天气",
            "Random": "随机",
            "Stormy night": "暴风雨之夜",
            "Dawn": "黎明",
            "Moonlit night": "月夜",
            "Fog": "雾",
            "Coastguard: fog at sea – rescuers will take longer": "海岸警卫队：海上有雾——救援需要更长时间",
            "6 ships – from a fishing trawler to an ocean liner": "6 艘船——从渔船到远洋客轮",
            "All 7 scenarios: engine room fire with CO₂ system, iceberg, storm, collision and more": "全部 7 个场景：带 CO₂ 灭火系统的机舱火灾、冰山、风暴、碰撞等",
            "Every ship has its own character: shifting cargo, sloshing car deck, too few lifeboats": "每艘船各有特点：移位的货物、晃荡的车辆甲板、不够用的救生艇",
            "5 rescues instead of 2, 8× speed, adjustable sea state and crew size": "5 次救援而非 2 次、8 倍速、可调海况和船员人数",
            "Stars, records and achievements on every ship": "所有船只的星级、纪录和成就",
            "Buy once – all future updates included.": "一次购买——包含所有后续更新。",
            "DEMO · 6 ships playable · Full version: all scenarios": "试玩版 · 6艘船可玩 · 完整版：全部场景",
            "Next up in the full version:": "完整版中的下一个挑战：",
            "Get the full version": "获取完整版",
            "MV Nordstern – a coastal freighter with a crew of 20. Badly lashed cargo can shift and lay the ship on her side.": "MV Nordstern——20 人船员的近海货船。没绑牢的货物可能移位，让船侧倾。",
            "MS Aurora – a cruise ship with many elderly guests. Who gets them up the stairs in time?": "MS Aurora——载有许多年长游客的邮轮。谁能及时带他们上楼梯？",
            "MV Kattegat – a car ferry. Water on the vehicle deck sloshes dangerously far.": "MV Kattegat——汽车渡轮。车辆甲板上的水晃荡得危险地远。",
            "RMS Atlantica – an ocean liner in the style of 1912. There aren't enough lifeboat seats for everyone.": "RMS Atlantica——1912 年风格的远洋客轮。救生艇座位不够所有人用。",
            "FV Seeschwalbe – a fishing trawler with 8 crew and one life raft. Breaking seas sweep her low deck.": "渔船 Seeschwalbe——8 名船员、一只救生筏。巨浪扫过低矮的甲板。",
            "Engine room leak – the heart of the ship is flooding. How long will the engine hold out?": "机舱进水——船的心脏正在被淹。主机能撑多久？",
            "Engine room fire – smoke, heat and the CO₂ system. When do you clear the room?": "机舱火灾——浓烟、高温和 CO₂ 灭火系统。你何时清空舱室？",
            "Bow door torn open – water shoots in through the bow.": "艏门被撕开——海水从船头涌入。",
            "Iceberg collision – small leaks across several compartments. Slow, but unstoppable?": "冰山碰撞——多个舱段出现小破口。缓慢，却无法阻止？",
            "Collision amidships – another ship rams you right in the middle.": "船中碰撞——另一艘船正好撞在你的船中部。",
            "Storm damage – heavy seas, leaks and a list all at once.": "风暴损伤——巨浪、破口和倾斜同时出现。",
            "Wake and softer smoke": "尾流和更柔和的烟",
            "While the engine runs, the ship leaves a wake behind it and pushes a bow wave ahead. Funnel smoke drifts away as a soft plume.": "主机运转时，船后会留下尾流，船头推起艏浪。烟囱的烟会化作柔和的烟带飘散。",
            "Flashlights and oars": "手电筒和船桨",
            "When the power fails, crew members who carry a flashlight get it out – not everyone has one. Some passengers use their phone light. In the dark people move slowly and prefer to follow those with light. Lifeboats row away from the ship, and the people in them wave when help approaches.": "停电时，带着手电筒的船员会把它拿出来——并非人人都有。有些乘客用手机照明。在黑暗中人们行动缓慢，更愿意跟随有光的人。救生艇划离大船，艇上的人在救援临近时挥手。",
            "Well done! Save as many as you can – the bar at the top shows how many are missing for the next star. Not every ship is lost: the bridge bar at the top is where you make the big decisions.": "干得好！尽可能多救人——顶部的进度条显示距离下一颗星还差多少人。并非每艘船都会沉没：顶部的舰桥栏是你做出重大决定的地方。",
            ": every ship and scenario has its own thresholds – the report shows “Next star at x %”. For 3 stars you need at least 3 actions of your own inside the ship; bridge orders don't count. If you abandon a ship that would have stayed afloat, you get 2 stars at most. Free play gives no stars.": "：每艘船和每个场景都有各自的门槛——报告会显示“下一颗星需 x %”。获得三颗星需要你在船内至少进行 3 次自主操作，舰桥命令不计入。如果放弃了一艘本可浮着的船，最多只能得 2 颗星。自由模式不计星。",
            "Bridge bar": "舰桥栏",
            "Leaks": "破口",
            ": every order has consequences. The alarm causes a crush, the distress call takes a few seconds, stopping the engines slows the water and cracks but halves the pump output and lets the ship turn broadside in heavy seas. Closed bulkheads can trap people.": "：每个命令都有后果。警报会引发拥挤，求救需要几秒钟，停车能减缓进水和裂缝，但会让排水泵功率减半，并使船在大浪中横向漂流。关闭的水密门可能把人困住。",
            ": cracks can spread and open new leaks. The crew's damage control team seals leaks and sets up bilge pumps. They stay aboard until “abandon ship” is ordered.": "：裂缝可能延伸并撕开新的破口。船员的损管队会堵漏并架设排水泵，直到下令弃船前都会留在船上。",
            ": watches whether the water is rising. If he reports “situation stable”, it is worth fighting for the ship. If the water rises fast, he orders everyone off – you can decide earlier.": "：观察水位是否上涨。如果他报告“局势稳定”，就值得为保住船而奋战。如果水位上涨很快，他会下令撤离——你可以更早做出决定。",
            "Characters with personality": "有个性的人物",
            "Fine outlines, shadows and light make people easier to see. Glasses, scarves and backpacks, many new lines depending on personality, crew commands, waving when rescue approaches and calls from trapped people.": "细致的轮廓、阴影和光照让人物更清晰。眼镜、围巾和背包，根据性格的许多新台词，船员口令，救援临近时挥手，以及被困者的呼喊。",
            "First officer": "大副",
            "Captain: situation stable – we're keeping the ship. Damage control, carry on!": "船长：局势稳定——我们保住这艘船。损管队继续！",
            "Captain: the water is rising again – all hands stand by!": "船长：水位再次上涨——全体人员待命！",
            ": damage control – we stay aboard and hold back the water": "：损管队——我们留在船上挡住进水",
            "days": "天",
            "day": "天",
            "Today": "今天",
            "Daily mission": "每日任务",
            "Severity": "严重程度",
            "Not played yet today": "今天尚未游玩",
            "Streak:": "连续：",
            "Today's best:": "今日最佳：",
            "A new situation every day. In the full version the ship and scenario change daily too.": "每天都有新局面。完整版中船只和场景也每天更换。",
            "A new ship, scenario and damage every day – the same for everyone.": "每天都有新的船只、场景和损伤——对所有人都一样。",
            "A new situation every day – the same for everyone: ship, scenario and damage are fixed. Earn stars and keep your streak alive. The button is in the start menu.": "每天都有新局面——对所有人都一样：船只、场景和损伤都是固定的。赢取星星，保持你的连续纪录。按钮在开始菜单中。",
            "Captain has the engines stopped": "船长下令停车",
            "One person trapped in the flooded section – clicking a door opens it but lets water through": "一人被困在进水区——点击水密门可打开，但水也会涌入",
            "Bridge orders with consequences": "有后果的舰桥命令",
            "Every order now has consequences: the alarm causes a crush, the radio officer needs time for the distress call, stopped engines halve the pump output and let the ship turn broadside in heavy seas, and closed bulkheads can trap people. The bilge pumps now really work. Orders no longer count as your own actions for the 3rd star.": "每个命令现在都有代价：警报会引发拥挤，报务员需要时间发出求救信号，停车会使排水泵功率减半并让船在大浪中横向漂流，关闭的水密门可能把人困住。排水泵现在真正发挥作用。命令不再算作获得第三颗星所需的自主操作。",
            "Passengers rush to the stairs – crush!": "乘客冲向楼梯——发生拥挤！",
            "Bridge: radio officer hurries to the radio room": "舰桥：报务员赶往无线电室",
            "Without headway the ship turns broadside to the sea – it rolls harder": "失去航速后船横向迎浪——横摇加剧",
            "people trapped in the flooded section – clicking a door opens it but lets water through": "人被困在进水区——点击水密门可打开，但水也会涌入",
            "Sound the ship's alarm – everyone rushes off at once and the stairs get crowded": "拉响警报——所有人立即奔跑，楼梯会变得拥挤",
            "Send a distress call – the radio officer needs a few seconds, and nothing works without power": "发出求救信号——报务员需要几秒钟，没有电就无法发出",
            "Stop the engines – less water and slower cracks, but half pump output, and in heavy seas the ship turns broadside": "停车——进水更少、裂缝扩展更慢，但排水泵功率减半，且大浪中船会横向漂流",
            "Close or open all watertight doors – anyone in the flooded section gets trapped": "关闭或打开所有水密门——进水区内的人会被困住",
            "Leaks that develop": "会扩展的破口",
            "Cracks in the hull plating can spread and open new leaks \u2013 closing the bulkheads is not always enough. Running engines and a list speed this up; bilge pumps and repair crews fight back. Every mission plays out differently.": "船壳上的裂缝可能继续延伸并撕开新的破口——仅关闭水密门并不总是足够。主机运转和船体倾斜会加快这一过程，排水泵和抢修队可以与之对抗。每次任务都各不相同。",
            "Crack spreads \u2013 leak in": "裂缝延伸——破口位于",
            "Tip: stopping the engines slows the crack \u2013 pumps and repair crews fight back.": "提示：停车可以减缓裂缝扩展——排水泵和抢修队可以与之对抗。",
            "Stop the engines \u2013 less water is forced through the leak and cracks spread more slowly": "停车——涌入破口的水更少，裂缝扩展更慢",
            "New ship: FV Seeschwalbe": "新船：渔船 Seeschwalbe",
            "A small fishing trawler with a crew of 8 and only one life raft. Short, tough missions \u2013 in a storm it can capsize within seconds.": "一艘只有8名船员和一只救生筏的小型渔船。任务短促而艰难——风暴中它可能在几秒内倾覆。",
            "Fishing trawler": "渔船",
            "Fish hold": "鱼舱",
            "Net store": "网具舱",
            "Processing deck": "加工甲板",
            "FV Seeschwalbe": "渔船 Seeschwalbe",
            "Every ship has its character": "每艘船都有自己的特点",
            "Nordstern: cargo can shift. Kattegat: water on the vehicle deck sloshes dangerously far. Aurora: many elderly guests. Atlantica: not enough lifeboat seats for everyone.": "Nordstern：货物可能移位。Kattegat：车辆甲板上的水会危险地大幅晃动。Aurora：年长乘客众多。Atlantica：救生艇座位不足以容纳所有人。",
            "Cargo shifted in the hold – the ship is listing": "货舱里的货物移位——船体倾斜",
            "Captain: announcement – elderly and injured first, no pushing": "船长广播——老人和伤员优先，不要推挤",
            "· battery emergency light only": "· 仅电池应急灯",
            "(emergency generator)": "（应急发电机）",
            "Buy full version": "购买完整版",
            "Everyone is safe! By the way, the ship stayed afloat – closing bulkheads and sealing leaks would have earned the 3rd star.": "所有人都安全了！顺便说一句，船一直浮着——关闭水密门并堵住漏洞就能拿到第3颗星。",
            "Tip: Not every leak sinks the ship – watch the water level and the list before you order everyone off.": "提示：并非每个漏洞都会让船沉没——下令弃船前，先观察水位和倾斜。",
            "Ship saved! The water has stopped rising – everyone on board is safe": "船得救了！水位不再上升——船上所有人都安全了",
            "The ship stayed afloat – it could have been saved. Abandoned unnecessarily: 2 stars at most.": "船一直浮在水面——本可以保住。不必要地弃船：最多2颗星。",
            "Ship saved – nobody had to leave.": "船得救了——无人需要离船。",
            "The 3rd star needs at least 3 actions of your own. Ship saved – nobody had to leave.": "第3颗星至少需要你亲自操作3次。船得救了——无人需要离船。",
            "Alarm": "警报",
            "Mayday": "求救",
            "Stop": "停机",
            "Doors": "水密门",
            "Abandon": "弃船",
            "Sure?": "确定？",
            "Sound the ship's alarm": "拉响船舶警报",
            "Send a distress call – rescue ship and helicopter come": "发出求救信号——救援船和直升机将赶来",
            "Stop the engines – less water is forced through the leak": "停机——减少从破口涌入的水",
            "Close or open all watertight doors": "关闭或打开所有水密门",
            "CO₂ system for the largest fire": "对最大火源启动二氧化碳灭火",
            "Order: abandon ship": "命令：弃船",
            "Air pockets and sloshing water": "气垫与晃动的水",
            "Sealed rooms trap air and buy time \u2013 closing hatches and bulkheads pays off. Water now sloshes with a delay and can rock the ship. The camera shows key events (can be turned off).": "密闭舱室会困住空气、争取时间——关闭舱口和水密门很有用。水会滞后晃动，可能让船摇晃加剧。镜头会展示重要事件（可关闭）。",
            "Camera follows events": "镜头跟随事件",
            "· air pocket": "· 气垫",
            "More human characters": "更有人情味的角色",
            "Swimming and sinking": "游泳与沉没",
            "Light and power": "灯光与电力",
            "New incidents": "新的突发事件",
            "Records and 7 new achievements": "纪录与7个新成就",
            "New balance": "新的平衡性",
            "Mobile and sound": "手机与音效",
            "Farewell hugs, coughing in smoke, fear on their faces, wet clothes and visible breath on cold nights. Doctors treat the injured.": "告别拥抱、在烟雾中咳嗽、脸上的恐惧、湿透的衣服和寒夜里呼出的白气。船医会救治伤员。",
            "People fall, go under and swim – life jackets and rings matter. When the ship goes down, a column of bubbles rises, debris surfaces and the hull fades into the depths.": "人们会坠落、沉入水中再游起来——救生衣和救生圈至关重要。船沉没时会涌起气泡柱，漂浮物浮出水面，船体消失在深处。",
            "Staged power failure: battery lights, emergency generator, darkness. Plus light shafts in the water, window reflections, fire glow and sparks.": "分阶段停电：电池应急灯、应急发电机、一片黑暗。还有水中的光束、窗户倒影、火光和飞溅的火星。",
            "Injured officers, panic in a room, warped doors (click to force them open) and davits bent by the impact (clicking helps free them).": "军官受伤、舱室恐慌、门变形（点击撬开），以及撞击中变形的吊艇架（点击可帮助松开）。",
            "Your record per ship and scenario, the “closest call” in the mission report and 22 achievements in total.": "每艘船和每个场景的个人纪录、任务报告中的“最关键的时刻”，共22个成就。",
            "Scenarios are harder: you rarely get three stars without stepping in. Boats no longer leave half empty.": "场景更难了：不亲自干预几乎拿不到三颗星。救生艇不再半空离开。",
            "Quick bar with pause, speed and restart on phones, tidier panels and 22 new sounds.": "手机上新增暂停、速度和重新开始的快捷栏，面板更简洁，并新增22种音效。",
            "Lifeboat": "救生艇",
            "Warped door": "变形的门",
            ": click to speed up preparing it and to free bent davits.": "：点击可加快准备并松开变形的吊艇架。",
            "(yellow, closed): click to force it open.": "（黄色，关闭）：点击将其撬开。",
            "Technical values": "技术数据",
            "Help": "帮助",
            "Enjoying the game?": "喜欢这款游戏吗？",
            "Don't show again": "不再显示",
            " · battery emergency light only": " · 仅电池应急灯",
            " · emergency lighting (emergency generator)": " · 应急照明（应急发电机）",
            "winch jammed – click to free it faster": "绞车卡住——点击可更快排除",
            "is pushed to the ground in the crush": "在拥挤中被挤倒",
            "scrapes along the hull": "擦着船舷",
            "Announcement: all hands to the muster stations and lifeboats!": "通告：全体人员前往集合点和救生艇！",
            "Captain: announcement – stay calm, follow the officers' instructions": "船长通告：保持冷静，听从高级船员指挥",
            "calms": "安抚",
            "More lively passengers": "更生动的乘客",
            "Passengers now also stroll into neighboring rooms, avoid jams at stairs and doors, and follow the crowd when they see others fleeing.": "乘客现在也会走进相邻的房间，会避开楼梯和门口的拥堵，看到别人逃生时也会跟着跑。",
            "New menu, achievements and photo mode": "全新菜单、成就和照片模式",
            "Bigger, colorful ship cards with progress bars, 15 achievements to unlock and a photo mode (P): move the camera freely, hide the interface, save a picture. The controls panel tucks away by itself when idle.": "更大的彩色船只卡片和进度条，15个可解锁的成就，以及照片模式（P）：自由移动镜头、隐藏界面并保存图片。闲置时控制面板会自动收起。",
            "Photo": "照片",
            "Save picture": "保存图片",
            "Watermark": "水印",
            "Exit photo mode": "退出照片模式",
            "Drag: move camera · Mouse wheel: zoom · P or Esc: exit": "拖动：移动镜头 · 滚轮：缩放 · P 或 Esc：退出",
            "✓ Picture saved": "✓ 图片已保存",
            "Medium": "中",
            "Speech bubbles": "对话气泡",
            "Graphics": "画质",
            "Automatic": "自动",
            "Low (smoother)": "低（更流畅）",
            "Smarter passengers": "更聪明的乘客",
            "Couples and friends stay together and look for each other. Announcements get everyone moving faster, crowds slow people down, sleepers and drunks react late, and speech bubbles show what people think.": "情侣和朋友会待在一起并互相寻找。广播让大家行动更快，拥挤会拖慢速度，睡着的和喝醉的人反应较慢，对话气泡显示人们的想法。",
            "Announcement: all passengers to the muster stations and lifeboats!": "广播：所有乘客前往集合点和救生艇！",
            "Real sound effects": "真实音效",
            "The ship creaks, water roars, alarms, fire, helicopter, lifeboats and more: the game now has a brand-new soundscape.": "船体吱嘎作响，海水咆哮，警报、火焰、直升机、救生艇等——游戏现在拥有全新的音效。",
            "Two new scenarios and share your result": "两个新场景和分享成绩",
            "New: Collision amidships and Storm damage. In the mission report you can now pick the next scenario directly and share your result as an image.": "新增：船中部碰撞和风暴损坏。现在可以在任务报告中直接选择下一个场景，并将成绩作为图片分享。",
            "Collision amidships": "船中部碰撞",
            "Storm damage": "风暴损坏",
            "📤 Share result": "📤 分享成绩",
            "✓ Image saved": "✓ 图片已保存",
            "✓ Shared": "✓ 已分享",
            "▶ Start": "▶ 开始",
            "Choose scenario": "选择场景",
            "The ship is stable – no further flooding. You can end the mission.": "船已稳定——不再进水。你可以结束任务了。",
            "💥 Damage: on": "💥 伤害：开",
            "💥 Damage: off": "💥 伤害：关",
            "👥 Crew roster": "👥 人员名单",
            "Crew and passengers": "船员和乘客",
            "Damage mode and crew roster": "伤害模式和人员名单",
            "Punch holes only when you want to: switch damage mode off with the D key, then drag to move the view. The crew roster (L key) shows who is where.": "只在需要时才打洞：按 D 键关闭伤害模式，然后拖动鼠标移动视角。人员名单（L 键）显示谁在哪里。",
            "Scenario": "场景",
            "Chinese": "中文",
            "The game is now also available in Chinese (中文). Switch in the menu or in the settings.": "游戏现已提供中文版。可在菜单或设置中切换。",
            "Fullscreen": "全屏",
            "New fullscreen button in the menu and in the settings – or press F.": "菜单和设置中新增全屏按钮——也可以按 F 键。",
            "Scenario and sound in the menu": "在菜单中选择场景和声音",
            "Pick the scenario right in the start menu and set sound and volume there. Your last scenario is preselected.": "直接在开始菜单中选择场景，并调节声音和音量。会自动预选你上次玩的场景。",
            "Next step": "下一步",
            "Skip": "跳过",
            "Replay tutorial": "重玩教程",
            "Tap the hull below the water line. This punches a hole – the ship starts to flood.": "点击水线以下的船体。这会打出一个洞——船开始进水。",
            "The crew notices the leak and raises the alarm. Now tap a red/green bulkhead door to close it and hold back the water.": "船员发现漏水并拉响警报。现在点击红/绿色的舱壁门将其关闭，挡住海水。",
            "Tap a lifeboat several times: each tap makes it 20 % more ready. At 100 % it is ready to board.": "多次点击救生艇：每次点击使准备度提高20%。达到100%即可登艇。",
            "Tap a person, then tap again (or press R): they are saved into the nearest ready boat. Rescues are limited.": "点击一个人，再点一次（或按R）：他会被送上最近的已就绪救生艇。救援次数有限。",
            "Well done! Save as many as you can – the bar at the top shows how many are missing for the next star.": "干得好！尽可能多救人——顶部的进度条显示距离下一颗星还差多少人。",
            "End mission": "结束任务",
            "Really end?": "确定结束？",
            "Mission report": "任务报告",
            "Timeline": "时间线",
            "Causes of death": "死亡原因",
            "Drowned inside the ship": "在船内溺亡",
            "Drowned at sea": "在海中溺亡",
            "Suffocated (smoke/CO₂)": "窒息（烟雾/CO₂）",
            "Burned": "烧死",
            "No casualties": "无人死亡",
            "Retry": "重试",
            "Next scenario": "下一个场景",
            "Free play – no stars": "自由模式——无星级",
            "The 3rd star needs at least 3 actions of your own.": "第3颗星至少需要你亲自操作3次。",
            "Simulation error": "模拟出错",
            "The simulation was stopped. Press “Restart” to begin the mission again.": "模拟已停止。按“重新开始”再次开始任务。",
            "The simulation was stopped. Please reload the page.": "模拟已停止。请刷新页面。",
            "Reload page": "刷新页面",
            "Enter: Retry · N: Next · Esc: Menu": "Enter：重试 · N：下一个 · Esc：菜单",
            ": rescue (rescues are limited).": "：救援（次数有限）。",
            ": every ship and scenario has its own thresholds – the report shows “Next star at x %”. For 3 stars you need at least 3 actions of your own. Free play gives no stars.": "：每艘船和每个场景都有各自的门槛——报告会显示“下一颗星需 x %”。要拿3颗星，你至少要亲自操作3次。自由模式没有星级。",
            "Ship status": "船只状态",
            "Sink rate": "下沉速度",
            "Draft (keel)": "吃水（龙骨）",
            "Heel / trim": "横倾 / 纵倾",
            "Water in ship": "船内进水",
            "Leak inflow": "漏水流量",
            "Weight / max. buoyancy": "重量 / 最大浮力",
            "Ship systems": "船载系统",
            "Status": "状态",
            "Bulkhead doors": "舱壁门",
            "Fire / smoke": "火灾 / 烟雾",
            "all open": "全部开启",
            "On board": "船上人数",
            "Crew alive": "存活船员",
            "Passengers alive": "存活乘客",
            "Boats ready": "就绪救生艇",
            "In the water": "在水中",
            "Rescued (boats)": "已获救（救生艇）",
            "Casualties": "伤亡",
            "Time": "时间",
            "Rescue (R)": "救援（R）",
            "Controls": "操作",
            "Pause": "暂停",
            "Restart": "重新开始",
            "Menu": "菜单",
            "Scenarios": "场景",
            "Free play (punch your own holes)": "自由模式（自己打洞）",
            "Torpedo hit, bow": "鱼雷命中船头",
            "Engine room leak": "机舱漏水",
            "Engine room fire": "机舱火灾",
            "Bow door torn open": "艏门被撕开",
            "Iceberg collision": "冰山碰撞",
            "Settings": "设置",
            "Hole radius (click)": "洞口半径（点击）",
            "Crew size (from restart)": "船员人数（重新开始后生效）",
            "Sea state": "海况",
            "Sound on/off": "声音 开/关",
            "Sound on": "声音开",
            "Sound off": "声音关",
            "Sound": "声音",
            "Volume": "音量",
            "Auto-close lower deck doors (20 s after alarm)": "自动关闭下层甲板门（警报后20秒）",
            "Click/tap": "点击/轻触",
            "on hull/room: hull breach (below the waterline it floods; clicking again enlarges the hole).": "船体/舱室：造成破口（水线以下会进水；再次点击会扩大洞口）。",
            "Door": "门",
            "(red/green): open/close – closed bulkhead doors also block the crew. The lower deck closes automatically after the alarm (can be turned off).": "（红/绿）：开/关——关闭的舱壁门也会挡住船员。警报后下层甲板会自动关门（可关闭此功能）。",
            "Hatch": "舱口",
            "in the deck: open/close.": "位于甲板：开/关。",
            "Crew": "船员",
            ": camera follows. Second click /": "：镜头跟随。再次点击 /",
            ": rescue (5 rescues).": "：救援（5次）。",
            "Sound on/off ·": "声音 开/关 ·",
            "Space": "空格",
            "Pause ·": "暂停 ·",
            "Speed ·": "速度 ·",
            "release focus · mouse wheel: zoom": "取消聚焦 · 鼠标滚轮：缩放",
            "Choose ship": "选择船只",
            "Tap a room for details": "点击舱室查看详情",
            "Start": "开始",
            "1–6 select · Enter start · M sound": "1–6 选择 · Enter 开始 · M 声音",
            "Tip: punch a hole below the waterline – or pick a scenario.": "提示：在水线以下打个洞——或者选择一个场景。",
            "Full version only": "仅限完整版",
            "Full version": "完整版",
            "Captain": "船长",
            "Panels": "面板",
            "Choose a scenario or press “Restart”": "选择一个场景或按“重新开始”",
            "MISSION REPORT": "任务报告",
            "Rescued:": "获救：",
            "Casualties:": "伤亡：",
            "Alarm raised": "已拉响警报",
            "Distress call sent": "已发出求救",
            "No distress call sent": "未发出求救",
            "Abandon-ship order": "弃船命令",
            "First boat in the water": "首艘救生艇入水",
            "Sinking": "沉没",
            "Pulled from the water (rescue ship)": "被救援船从水中救起",
            "Boat occupants picked up by rescue ship": "艇上人员被救援船接走",
            "Survivors:": "幸存者：",
            "THE SHIP HAS SUNK": "船已沉没",
            "⚠ ALARM – SHIP DAMAGED ⚠": "⚠ 警报——船只受损 ⚠",
            "PAUSE": "暂停",
            "Resume": "继续",
            "No fire on board": "船上无火情",
            "Damage unnoticed": "尚未发现损伤",
            "Power OK": "电力正常",
            "BLACKOUT": "全船断电",
            "Emergency power on": "应急电源已启动",
            "Emergency power (bridge)": "应急电源（驾驶台）",
            "Partial failure (": "部分故障（",
            "Generator failed": "发电机故障",
            "Main switchboard failed": "主配电盘故障",
            "Power failure – emergency power in approx.": "断电——应急电源约在",
            "Engine running": "主机运转",
            "Engine stopped": "主机停转",
            "Distress call impossible: radio has no power": "无法求救：无线电没有电",
            "ALARM! Ship alarm sounded": "警报！船上警报响起",
            "ALARM! Ship alarm sounded from the bridge": "警报！驾驶台拉响船上警报",
            "Bridge informed": "已通知驾驶台",
            "Bridge: stop engines": "驾驶台：停车",
            "Bridge: engines ahead again": "驾驶台：恢复前进",
            "Bridge: opening the bulkhead doors": "驾驶台：正在打开舱壁门",
            "Bridge: closing all watertight doors": "驾驶台：关闭所有水密门",
            "Crew inspecting the damage": "船员正在检查损伤",
            "MAYDAY!": "MAYDAY！",
            "Distress call for": "求救已持续",
            "Captain orders: abandon ship!": "船长下令：弃船！",
            "Captain: announcement – children and elderly first, no pushing": "船长广播：儿童和老人优先，不要拥挤",
            "Captain: announcement – put on life jackets, go to the boats": "船长广播：穿上救生衣，前往救生艇",
            "Captain: announcement – stay calm, follow the crew's instructions": "船长广播：保持冷静，听从船员指挥",
            "Control: rescue ship alerted": "调度中心：已通知救援船",
            "Rescue ship in": "救援船将在",
            "Rescue ship on scene (": "救援船已到场（",
            "SAR helicopter inbound": "搜救直升机正在赶来",
            "Helicopter full – departing": "直升机已满员——离开",
            "Helicopter is hoisting": "直升机正在吊救",
            "Helicopter: sea too rough for hoist rescue": "直升机：海况太差，无法吊救",
            "Blast tears open the hull bottom: flooding in": "爆炸撕裂船底：进水于",
            "Heat weakens the hull plating: hull in": "高温削弱外板：船体于",
            "Hull breached:": "船体破裂：",
            "Leak in": "漏水于",
            "Objects are floating in": "物品漂浮于",
            "Short circuit from incoming water in": "进水导致短路于",
            "EXPLOSION in": "爆炸于",
            "FIRE in": "着火于",
            "Fire spreads from": "火势从",
            "Fire in": "火灾于",
            "CO₂ warning in": "CO₂警告于",
            "CO₂ extinguishing system released in": "CO₂灭火系统已启动于",
            "CO₂ extinguishing system already running": "CO₂灭火系统已在运行",
            "🧯 CO₂ extinguishing system (largest fire)": "🧯 CO₂灭火系统（最大火场）",
            "🧯 CO₂ active in": "🧯 CO₂已启动于",
            "🧯 CO₂ warning": "🧯 CO₂警告",
            "Davit winch of boat": "救生艇吊艇绞车",
            ": evacuate room – release in 10 s": "：撤离舱室——10秒后释放",
            ": door can no longer be closed safely – retreat": "：无法再安全关门——撤退",
            ": water reaches the generators – short circuit, smoke": "：水淹到发电机——短路、冒烟",
            ": water reaches the boilers – fires go out": "：水淹到锅炉——炉火熄灭",
            ": water reaches the engine – engine fails": "：水淹到主机——主机失灵",
            "Hatch burst open:": "舱口被冲开：",
            "Hatch jammed:": "舱口卡死：",
            "Hatch:": "舱口：",
            "Door broken:": "门损坏：",
            "Door jammed:": "门卡死：",
            "Door:": "门：",
            "Door forced open:": "门被冲开：",
            "Door between": "门位于",
            "– can no longer be closed": "——无法再关闭",
            "– cannot be closed": "——无法关闭",
            "held open – click to release": "已固定为开启——点击释放",
            "closed – click to open": "已关闭——点击打开",
            "open – click to close": "已打开——点击关闭",
            "closed (gives way under water pressure) – click to hold open": "已关闭（水压下会被冲开）——点击固定为开启",
            "burst open by water pressure": "被水压冲开",
            "broken by water pressure": "被水压损坏",
            "forced open by water pressure": "被水压顶开",
            "⚙ Stop engines": "⚙ 停车",
            "⚙ Engines ahead again": "⚙ 恢复前进",
            "🚪 Reopen bulkhead doors": "🚪 重新打开舱壁门",
            "🚪 Close watertight doors": "🚪 关闭水密门",
            "⏸ Pause": "⏸ 暂停",
            "▶ Resume": "▶ 继续",
            "⏸ PAUSE": "⏸ 暂停",
            "⚓ Ship status": "⚓ 船只状态",
            "⚓ Captain": "⚓ 船长",
            "↺ Restart": "↺ 重新开始",
            "⌂ Menu": "⌂ 菜单",
            "☰ Panels": "☰ 面板",
            "🔊 Sound on": "🔊 声音开",
            "🔇 Sound off": "🔇 声音关",
            "🔒 Full version only": "🔒 仅限完整版",
            "orders: abandon ship!": "下令：弃船！",
            "notices water/impact": "发现进水/撞击",
            "breaks off and crashes into the water": "支撑不住，坠入水中",
            "collapses coughing": "咳嗽着倒下",
            "burns through": "被烧穿",
            "seals a leak (": "堵住了一处漏洞（",
            "seals a leak": "堵住了一处漏洞",
            "pushes past": "挤开",
            "rushes to the fire in": "冲向起火处：",
            "rushes to an injured person": "冲向伤员",
            "rushes to": "冲向",
            "freezes in fear": "吓得呆住",
            "suffocates in the CO₂": "在CO₂中窒息",
            "suffocates in the smoke": "在烟雾中窒息",
            "drowns": "溺水",
            "leads": "带领",
            "led": "被带领",
            "goes overboard": "落水",
            "extinguished": "已扑灭",
            "gives up and flees": "放弃并逃离",
            "grabs a life ring": "抓住救生圈",
            "grabs a floating life ring": "抓住漂浮的救生圈",
            "hears water rushing": "听到水声",
            "hears loud rushing water": "听到巨大的水声",
            "in operation": "运行中",
            "is exhausted": "精疲力竭",
            "has drowned": "已溺亡",
            "can no longer hold on": "再也撑不住了",
            "clings on": "紧紧抓住",
            "ready to board": "可以登艇",
            "casts off (": "离岸（",
            "lets": "让",
            "takes lifeboat": "登上救生艇",
            "starts a bilge pump in": "在此启动排水泵：",
            "hits the wall": "撞到墙上",
            "slides into": "滑进",
            "slips off the ladder": "从梯子上滑落",
            "slides over the rail into the water": "滑过栏杆掉进水里",
            "closes hatch (": "关闭舱口（",
            "closes door (": "关闭门（",
            "closes door": "关闭门",
            "sends a distress call – position transmitted": "发出求救——位置已发送",
            "sees water:": "看到水：",
            "jumps into the water with a life ring": "抱着救生圈跳入水中",
            "dies in the explosion": "在爆炸中丧生",
            "falls on the stairs": "在楼梯上摔倒",
            "falls": "摔倒",
            "arrives at the stricken ship": "抵达遇险船只",
            "and frees trapped people": "并救出被困者",
            "leaking – flooding!": "漏水——进水中！",
            "burns in the fire": "在火中烧死",
            "loses footing on the sloping floor": "在倾斜的地板上站不稳",
            "has been treated and can walk": "已得到救治，可以自己行走",
            "to help": "去帮忙",
            "to the sick bay": "前往医务室",
            "· auto in": "· 自动，剩",
            "· emergency lighting": "· 应急照明",
            "· panic": "· 恐慌",
            "· smoke": "· 烟雾",
            "· no power": "· 无电",
            "opens": "打开",
            "over": "到",
            "– fire!": "——着火！",
            "– radio without power!": "——无线电没电！",
            "– can save themselves": "——可以自救",
            "– evacuated by lifeboat": "——乘救生艇撤离",
            "– drag and throw": "——拖拽并抛出",
            "(on a life ring)": "（抱着救生圈）",
            "(seriously injured) to the lifeboat": "（重伤）前往救生艇",
            "on (": "于（",
            "from the water,": "从水中，",
            "free (trapped:": "去救（被困：",
            "precedence": "优先通行",
            "first aid": "急救",
            "crew</div>": "船员</div>",
            "·   still on board / in the water:": "·   仍在船上 / 水中：",
            "·  Deck": "·  甲板",
            "·  of which rescued:": "·  其中获救：",
            "% flooded": "% 已进水",
            "% ready – click to speed up preparation": "% 就绪——点击加快准备",
            "% · power": "% · 电力",
            "% · rescues left:": "% · 剩余救援次数：",
            "decks ·": "层甲板 ·",
            "boat occupants)": "艇上人员）",
            "fights a fire": "正在灭火",
            "ready in the sick bay": "在医务室待命",
            "brings a patient to the sick bay": "送伤员去医务室",
            "the door": "门",
            "the hatch": "舱口",
            "receives first aid": "正在接受急救",
            "flees from the water": "躲避海水",
            "climbs the stairs": "上楼梯",
            "goes down the stairs": "下楼梯",
            "goes about their work": "在做自己的工作",
            "pulls themself toward the lifeboat": "拉着扶手走向救生艇",
            "pulls themself to the next handhold": "拉着扶手挪向下一个抓点",
            "listens up (noise)": "留意到声响",
            "coughs in the smoke": "在烟雾中咳嗽",
            "holds on": "抓紧不放",
            "in the water": "在水中",
            "safe": "安全",
            "puts on a life jacket": "穿上救生衣",
            "gives first aid": "进行急救",
            "directs the evacuation (bridge)": "指挥撤离（驾驶台）",
            "lies on the floor": "躺在地上",
            "runs to the lifeboat": "跑向救生艇",
            "prepares a boat (self-help)": "准备救生艇（自救）",
            "prepares a lifeboat": "准备救生艇",
            "reports the damage": "报告损伤",
            "inspects the damage": "检查损伤",
            "sets up a bilge pump": "架设排水泵",
            "slides across the sloping floor": "在倾斜的地板上滑行",
            "shovels coal into the boiler": "往锅炉里铲煤",
            "closes door/hatch": "关闭门/舱口",
            "closes a door": "关上一扇门",
            "looks for a way up": "寻找上去的路",
            "looks for a way out": "寻找出路",
            "drifts on a life ring": "抱着救生圈漂流",
            "average": "普通",
            "anxious": "焦虑",
            "warns passengers": "提醒乘客",
            "waits on deck": "在甲板等待",
            "waits for orders": "等待命令",
            "waits for the doctor": "等待医生",
            "waits with a life ring": "拿着救生圈等待",
            "is being towed": "被拖带中",
            "is being examined": "正在接受检查",
            "is led to the sick bay": "被带往医务室",
            "chats": "聊天",
            "examines a patient": "检查伤员",
            "Concussion": "脑震荡",
            "Broken bone": "骨折",
            "Laceration with blood loss": "撕裂伤伴失血",
            "Bruise": "瘀伤",
            "Scrapes": "擦伤",
            "Sprain": "扭伤",
            "Chief Officer": "大副",
            "Officer": "驾驶员",
            "1st Officer": "大副",
            "2nd Officer": "二副",
            "3rd Officer": "三副",
            "4th Officer": "四副",
            "5th Officer": "五副",
            "Radio operator": "报务员",
            "Engineer": "轮机员",
            "Stoker": "司炉",
            "Steward": "乘务员",
            "Seaman": "水手",
            "Ship's doctor": "船医",
            "Paramedic": "医护员",
            "Passengers": "乘客",
            "Passenger": "乘客",
            "Child": "儿童",
            "Capt.": "船长",
            "Company": "公司",
            "Passenger freighter": "客货船",
            "Coaster": "沿海货船",
            "Cruise ship": "邮轮",
            "Car ferry (RoPax)": "汽车渡轮（RoPax）",
            "Ocean liner (four-funnel liner)": "远洋客轮（四烟囱）",
            "Coast Guard Falken": "海岸警卫队“猎鹰”号",
            "Lifeboat cruiser Hermine": "救生巡逻艇“赫敏”号",
            "Length": "船长",
            "Windlass": "起锚机",
            "Library": "图书馆",
            "Bow thruster room": "艏侧推器舱",
            "Bow tank": "艏尖舱",
            "Café": "咖啡厅",
            "Crew cabins": "船员舱",
            "Vehicle deck": "车辆甲板",
            "Cargo/Technical": "货物/技术",
            "Cargo hold": "货舱",
            "Radio room": "无线电室",
            "Generator room": "发电机舱",
            "Grand Staircase": "大楼梯",
            "Cab.": "客舱",
            "Cabins bow": "艏部客舱",
            "Cabins stern": "艉部客舱",
            "Cabins": "客舱",
            "Casino": "赌场",
            "Boiler room": "锅炉舱",
            "Galley": "厨房",
            "Sick bay": "医务室",
            "(upper)": "（上层）",
            "Storeroom bow": "艏部储藏室",
            "Storeroom": "储藏室",
            "Lounge": "休息厅",
            "Crew quarters": "船员宿舍",
            "Engine room": "机舱",
            "Medical/Radio": "医疗/无线电",
            "Mess": "食堂",
            "Officers' mess": "高级船员餐厅",
            "Restaurant": "餐厅",
            "Steering gear room": "舵机舱",
            "Salon": "沙龙",
            "Other": "其他",
            "Tank room": "油舱",
            "Theatre": "剧院",
            "Stairs": "楼梯",
            "Workshop": "工作间",
            "Bridge": "驾驶台",
            "Decks": "甲板",
            "Deck": "甲板",
            "Boat": "救生艇",
            "Lifeboats": "救生艇",
            "Lifeboat:": "救生艇：",
            "Life ring": "救生圈",
            "Funnels": "烟囱",
            "Funnel": "烟囱",
            "Power": "电力",
            "Engine part": "机器零件",
            "Engine": "主机",
            "Tank": "油箱",
            "Boilers": "锅炉",
            "Bicycle": "自行车",
            "Barrel": "木桶",
            "Luggage cart": "行李车",
            "Jerrycan": "油桶",
            "Crate": "板条箱",
            "Suitcase": "手提箱",
            "Coal sack": "煤袋",
            "Deck chair": "躺椅",
            "Pallet": "托盘",
            "Mail sack": "邮袋",
            "Sack": "麻袋",
            "Trunk": "大箱子",
            "Bench": "长凳",
            "Chair": "椅子",
            "Rope": "绳索",
            "Table": "桌子",
            "Potted plant": "盆栽",
            "Toolbox": "工具箱",
            "Water": "水",
            "helps": "帮助",
            "looks for": "寻找",
            "brings": "带来",
            "examines": "检查",
            "wants to": "想要",
            "zones)": "区域）",
            "people)": "人）",
            "and": "和",
            "(injured)": "（受伤）",
            "on board": "在船上",
            "frees trapped people": "救出被困者",
            "fire source": "火源",
            "Smoke": "烟雾",
            "(stern ↓)": "（艉部下沉 ↓）",
            "(bow ↓)": "（艏部下沉 ↓）",
            "level-headed": "沉着",
            "brave": "勇敢",
            "helpful": "乐于助人",
            "selfish": "自私",
            "stubborn": "固执",
            "unaware": "毫无察觉",
            "fleeing": "逃跑中",
            "rescued": "已获救",
            "drowned": "已溺亡",
            "swimming": "游泳中",
            "sitting": "坐着",
            "climbing": "攀爬中",
            "submerged": "没入水中",
            "DEMO · SS Meridian · Full version: 5 ships, 8 scenarios": "试玩版 · SS Meridian · 完整版：5艘船、8个场景",
            "Choose ship · 8 ships · 15 scenarios": "选择船只 · 8艘船 · 15个场景",
            "Exclusive": "独家", "Boiler burst": "锅炉爆炸", "Gas explosion": "燃气爆炸", "Rogue wave": "异常巨浪", "Hull fracture": "船体断裂", "Mutiny": "哗变", "Capsize": "倾覆",
            "Product tanker": "成品油轮",
            "Arctic icebreaker": "北极破冰船",
            "This ship: full version only": "这艘船：仅限完整版",
            "8× time lapse: full version only": "8倍快进：仅限完整版",
            "8× time lapse: full version": "8倍快进：完整版",
            "Continue with the demo": "继续试玩",
            "5 ships, including RMS Atlantica": "5艘船，包括 RMS Atlantica",
            "8 scenarios": "8个场景",
            "Sea state, crew size, 8× speed": "海况、船员人数、8倍速",
            "Unlimited rescues": "无限次救援",
            "No ads": "无广告",
            "Restore purchase": "恢复购买",
            "Checking purchases …": "正在检查购买记录……",
            "Purchase cancelled.": "购买已取消。",
            "No previous purchase found.": "未找到之前的购买记录。",
            "Purchase not possible:": "无法购买：",
            "★ Unlock full version": "★ 解锁完整版",
            "Unlock full version": "解锁完整版",
            "▶ PLAY": "▶ 开始游戏",
            ": rescue (5 rescues per mission).": "：救援（每次任务5次）。",
            "Crew size": "船员人数",
            "Playable": "可玩",
            "Center": "居中",
            "Speed": "速度",
            "Enter start · M sound": "Enter 开始 · M 声音",
            "Demo:": "试玩版：",
            "Menu only": "仅限菜单",
            "✦ Update log": "✦ 更新日志",
            "Update log": "更新日志",
            "New in this update": "本次更新内容",
            "Star system": "星级系统",
            "Up to 3 stars per scenario and ship, based on your rescue rate. Your best result is saved.": "每艘船的每个场景最多3颗星，取决于你的获救率。最佳成绩会被保存。",
            "German and English": "德语、英语和中文",
            "The whole game is now available in both languages. Switch in the menu or in the settings.": "整个游戏现已支持多种语言。可在菜单或设置中切换。",
            "RMS Atlantica reworked": "RMS Atlantica 全面改版",
            "The four-funnel liner looks more realistic: new funnels, superstructure and officers with ranks.": "四烟囱客轮更加逼真：全新的烟囱、上层建筑，以及带军衔的高级船员。",
            "Close": "关闭",
            "New best!": "新纪录！",
            "All stars!": "满星！",
            "Stars": "星级",
            ": ★ at 50 %, ★★ at 75 %, ★★★ at 90 % rescued – your best is saved per ship and scenario.": "：获救50%得★，75%得★★，90%得★★★——每艘船、每个场景的最佳成绩都会被保存。",
            "takes a bilge pump in": "启动排水泵于",
            "retreats from the fire": "从火场撤退",
            "prepares to flee": "准备逃离",
            "⛶ Fullscreen": "⛶ 全屏",
            "⛶ Exit fullscreen": "⛶ 退出全屏"
        };
        var WB_RU_RULES = window.WB_RU_RULES || [];
        var ZRULES = ["已救 $1/$2 – 自己打的洞（不计星级）", "已救 $1/$2 – 下一颗星需 $3 %（还差 $4 人）", "已救 $1/$2 – 已获得全部星级", "已救 $1/$2 – 自由模式（无星级）", "下一颗星需 $1 %（还差 $2 人）", "下一颗星需救出 $1 %", "$1 让 $2 先行", "$1 冲向 $2（受伤）", "冲去帮助 $1", "$1 把 $2 推开", "$1 被 $2 击中", "$1 在 $2 滑动脱落", "$1 带着 $2", "由 $1 带领", "$1 在 $2 启动了排水泵", "$1 接收了救生艇 $2（$3 人）", "救生艇 $1 离岸（$2 人）", "$1 前去救 $2（被困：$3）", "$1 打开门，救出了被困者", "$1 打开舱口，救出了被困者", "$1 为 $2 进行急救", "$1 的漏洞已堵住", "$1 与 $2 之间的门被烧穿", "救生艇 $1 的吊艇绞车卡死", "直升机正在吊起 $1", "$1 / $2 已关闭$3", "获救：$1 / $2（$3）", "物品漂浮于 $1", "火势从 $1 蔓延到 $2", "1 处火源$1", "$1 处火源$2", "第$1号救生艇空艇浮起——落水者可以爬进去", "第$1号救生艇：吊艇架在撞击中变形——点击可帮助松开", "第$1号救生艇：吊艇架被巨浪打弯——点击可帮助松开", "$1被坠落的碎片砸伤", "$1发生恐慌：人们涌向出口", "门已变形：$1 / $2——有人被困。点击该门将其撬开", "门已撬开：$1恢复通行", "船仍浮在水面——$1人留在船上，将被救出", "$1的气垫正在逸出", "$1上方的舱口被气压冲开", "第$1号救生艇在仓促放下时倾覆——$2人落水"];
        if (L === 'zh') {
            DICT = DICT.map(function(p) {
                return [p[0], ZHEN[p[1]] || p[1]];
            });
        }
        if (L === 'ru') {
            var RU = window.WB_RU || {};
            DICT = DICT.map(function(p) {
                return [p[0], RU[p[1]] || p[1]];
            });
            if (typeof ZHEN !== 'undefined')
                ZHEN = null;
        }
        if (L === 'ru' && window.WB_RU_EXTRA) {
            Object.keys(window.WB_RU_EXTRA).forEach(function(k) {
                var hit = false;
                for (var i = 0; i < DICT.length; i++) {
                    if (DICT[i][0] === k) {
                        DICT[i][1] = window.WB_RU_EXTRA[k];
                        hit = true;
                        break;
                    }
                }
                if (!hit)
                    DICT.push([k, window.WB_RU_EXTRA[k]]);
            });
        }
        var MAP = new Map();
        DICT.forEach(function(p) {
            MAP.set(p[0], p[1]);
        });
        var keys = Array.from(MAP.keys()).sort(function(a, b) {
            return b.length - a.length;
        });
        var LET = 'A-Za-zÄÖÜäöüß';
        function esc(s) {
            return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }
        var re = new RegExp(keys.map(function(k) {
            return (/^[A-Za-zÄÖÜäöüß]/.test(k) ? '(?<![' + LET + '])' : '') + esc(k) + (/[A-Za-zÄÖÜäöüß]$/.test(k) ? '(?![' + LET + '])' : '');
        }).join('|'),'g');
        var RULES = [["^Gerettet (\\d+)/(\\d+) – Eigene Löcher \\(keine Sterne\\)$", "Rescued $1/$2 – own holes (no stars)"], ["^Gerettet (\\d+)/(\\d+) – nächster Stern bei (\\d+) % \\(noch (\\d+)\\)$", "Rescued $1/$2 – next star at $3 % ($4 to go)"], ["^Gerettet (\\d+)/(\\d+) – alle Sterne erreicht$", "Rescued $1/$2 – all stars reached"], ["^Gerettet (\\d+)/(\\d+) – Freies Spiel \\(keine Sterne\\)$", "Rescued $1/$2 – Free play (no stars)"], ["^Nächster Stern ab (\\d+) % \\(noch (\\d+)\\)$", "Next star at $1 % ($2 to go)"], ["^Nächster Stern ab (\\d+) % gerettet$", "Next star at $1 % rescued"], ["^(.+?) lässt (.+?) den Vortritt$", "$1 lets $2 go first"], ["^(.+?) eilt zu (.+?) \\(verletzt\\)$", "$1 rushes to $2 (injured)"], ["eilt (.+?) zu Hilfe", "rushes to help $1"], ["^(.+?) drängelt (.+?) beiseite$", "$1 pushes $2 aside"], ["^(.+?) wird von einem (.+?) getroffen$", "$1 is hit by a $2"], ["^(.+?) rutscht in (.+?) los$", "$1 slides loose in $2"], ["^(.+?) führt (.+?) mit$", "$1 leads $2 along"], ["wird von ([^:·]+?) geführt", "is led by $1"], ["^(.+?) nimmt eine Lenzpumpe in (.+?) in Betrieb$", "$1 starts a bilge pump in $2"], ["^(.+?) nimmt Rettungsboot (\\d+) auf \\((\\d+) Personen\\)$", "$1 picks up lifeboat $2 ($3 people)"], ["^Boot (\\d+) legt ab \\((\\d+) Personen\\)$", "Boat $1 casts off ($2 people)"], ["^(.+?) will (.+?) befreien \\(eingeschlossen: (.+?)\\)$", "$1 goes to free $2 (trapped: $3)"], ["^(.+?) öffnet das Schott und befreit Eingeschlossene$", "$1 opens the door and frees trapped people"], ["^(.+?) öffnet die Luke und befreit Eingeschlossene$", "$1 opens the hatch and frees trapped people"], ["^(.+?) leistet (.+?) erste Hilfe$", "$1 gives $2 first aid"], ["^Leck in (.+?) abgedichtet$", "Leak in $1 sealed"], ["^Tür zwischen (.+?) und (.+?) brennt durch$", "Door between $1 and $2 burns through"], ["^Davit-Winde von Boot (\\d+) klemmt$", "Davit winch of boat $1 jams"], ["^Hubschrauber windet (.+?) hoch$", "Helicopter hoists $1"], ["^(\\d+) von (\\d+) zu(.*)$", "$1 of $2 closed$3"], ["^Gerettet: (\\d+) von (\\d+) \\((.+)\\)$", "Rescued: $1 of $2 ($3)"], ["^Gegenstände treiben in (.+?) auf$", "Objects are floating in $1"], ["^Feuer greift von (.+?) auf (.+?) über$", "Fire spreads from $1 to $2"], ["^1 Brandherd( · .*)?$", "1 fire source$1"], ["^(\\d+) Brandherde( · .*)?$", "$1 fire sources$2"], ["^Boot (\\d+) schwimmt leer auf – Schwimmer können hinein$", "Boat $1 floats off empty – swimmers can climb in"], ["^Boot (\\d+): Davit beim Aufprall verbogen – klicken hilft beim Freimachen$", "Boat $1: davit bent by the impact – clicking helps free it"], ["^Boot (\\d+): Davit beim Seeschlag verbogen – klicken hilft beim Freimachen$", "Boat $1: davit bent by a heavy sea – clicking helps free it"], ["^(.+?) wird von herabstürzenden Trümmern verletzt$", "$1 is injured by falling debris"], ["^Panik in (.+?): Menschen drängen zum Ausgang$", "Panic in $1: people push towards the exit"], ["^Tür verzogen: (.+?) / (.+?) – Menschen eingeschlossen\\. Klicke die Tür, um sie aufzubrechen$", "Door warped: $1 / $2 – people trapped. Click the door to force it open"], ["^Tür aufgebrochen: (.*?) ist wieder frei$", "Door forced open: $1 is free again"], ["^Das Schiff hält sich über Wasser – (\\d+) Menschen bleiben an Bord und werden geborgen$", "The ship stays afloat – $1 people remain aboard and are recovered later"], ["^Luftpolster in (.+?) entweicht$", "Air pocket in $1 escapes"], ["^Luke über (.+?) wird vom Luftdruck aufgesprengt$", "Hatch above $1 is blown open by the air pressure"], ["^Boot (\\d+) kippt beim überstürzten Fieren – (\\d+) Menschen stürzen ins Wasser$", "Boat $1 tips over while being lowered in a rush – $2 people fall into the water"]].map(function(r) {
            return [new RegExp(r[0]), r[1]];
        });
        if (L === 'zh') {
            RULES = RULES.map(function(r, i) {
                return [r[0], ZRULES[i] || r[1]];
            });
        }
        if (L === 'ru' && WB_RU_RULES.length) {
            // порядок совпадает с немецким списком — заменяем по индексу
            RULES = RULES.map(function(r, i) {
                var e = WB_RU_RULES[i];
                if (Array.isArray(e))
                    e = e[1];
                return [r[0], typeof e === 'string' && e ? e : r[1]];
            });
        }
        var cache = new Map();
        function core(s) {
            var e = MAP.get(s);
            if (e !== undefined)
                return e;
            var out = s;
            for (var q = 0; q < RULES.length; q++) {
                if (RULES[q][0].test(s)) {
                    out = s.replace(RULES[q][0], RULES[q][1]);
                    break;
                }
            }
            return out.replace(re, function(m) {
                var r = MAP.get(m);
                return r === undefined ? m : r;
            });
        }
        function tr(s) {
            if (typeof s !== 'string' || s.length < 3)
                return s;
            var c = cache.get(s);
            if (c !== undefined)
                return c;
            var out = s;
            if (/[A-Za-zÄÖÜäöüß]{3,}/.test(s)) {
                var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
                out = m[1] + core(m[2]) + m[3];
            }
            if (L === 'zh' && /[：。！？][ \u00a0]/.test(out))
                out = out.replace(/([：。！？])[ \u00a0]+/g, '$1');
            // nach vollbreiten Satzzeichen kein Leerzeichen
            if (cache.size > 6000)
                cache.clear();
            cache.set(s, out);
            return out;
        }
        window.tr = tr;
        /* Canvas-Texte */
        var P = CanvasRenderingContext2D.prototype;
        ['fillText', 'strokeText', 'measureText'].forEach(function(n) {
            var o = P[n];
            P[n] = function(t) {
                arguments[0] = typeof t === 'string' ? tr(t) : t;
                return o.apply(this, arguments);
            }
            ;
        });
        /* DOM-Texte */
        var done = new WeakMap();
        function node(n) {
            if (n.nodeType === 3) {
                var pn = n.parentNode;
                if (pn && (pn.tagName === 'SCRIPT' || pn.tagName === 'STYLE'))
                    return;
                var v = n.nodeValue;
                if (done.get(n) === v)
                    return;
                var t = tr(v);
                if (L === 'zh' && /^[ \u00a0]/.test(t)) {
                    var ps = n.previousSibling;
                    if (ps && /：$/.test(ps.textContent || ''))
                        t = t.replace(/^[ \u00a0]+/, '');
                }
                if (t !== v) {
                    n.nodeValue = t;
                }
                done.set(n, n.nodeValue);
            } else if (n.nodeType === 1) {
                if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE')
                    return;
                ['title', 'aria-label', 'placeholder'].forEach(function(a) {
                    if (n.hasAttribute && n.hasAttribute(a)) {
                        var v = n.getAttribute(a)
                          , t = tr(v);
                        if (t !== v)
                            n.setAttribute(a, t);
                    }
                });
                for (var c = n.firstChild; c; c = c.nextSibling)
                    node(c);
            }
        }
        var busy = false;
        function run() {
            node(document.documentElement);
        }
        run();
        new MutationObserver(function(ms) {
            if (busy)
                return;
            busy = true;
            for (var i = 0; i < ms.length; i++) {
                var m = ms[i];
                if (m.type === 'characterData')
                    node(m.target);
                else if (m.type === 'attributes')
                    node(m.target);
                else
                    m.addedNodes.forEach(node);
            }
            busy = false;
        }
        ).observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['title', 'aria-label']
        });
        document.title = tr(document.title);
        var st = document.createElement('style');
        st.textContent = '.mitem.lock::after{content:"🔒 ' + (L === 'zh' ? '完整版' : L === 'ru' ? 'Полная версия' : 'Full version') + '"!important}';
        document.head.appendChild(st);
    }
    )();
