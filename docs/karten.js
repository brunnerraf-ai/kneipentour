/* Alle Kartentexte. Selbst geschrieben. Der Server kennt nur die Nummern (ANZAHL in regeln.js), die Anzeige holt den Text hier. Neue Karten immer hinten anhängen. */
(function (root) {
  'use strict';
  const L = t => t.split('\n'), RAD = [], G = t => L(t).map(z => { const [a, b] = z.split('|'); RAD.push(a); return 'die ' + b; }); // G: Kurzwort fürs Rad | Text
  const K = {
    mut: L(`Bestell beim Rest der Runde einen Döner. Nur mit Händen und Füßen, ohne Worte.
Sing den Refrain deines peinlichsten Lieblingslieds.
Lies deine letzte verschickte Nachricht laut vor.
Mach 10 Kniebeugen und erzähl dabei von deinem Tag.
Sprich bis zu deinem nächsten Zug wie ein Nachrichtensprecher.
Tausch ein Kleidungsstück oder Accessoire mit der Person links von dir.
Halt eine feierliche Rede auf den Gegenstand, der dir am nächsten liegt.
Mach jemanden aus der Runde nach, bis erraten wird, wer es ist.
Zeig das fünfte Foto in deiner Galerie und erzähl die Geschichte dazu.
Steh auf einem Bein und erzähl dabei deinen schlechtesten Witz.
Mach der Person rechts von dir drei ehrliche Komplimente.
Tanz ohne Musik, bis alle klatschen.
Flirte mit deinem Getränk, als wäre es ein erstes Date.
Zeig deinen besten Verführerblick. Die Runde vergibt Punkte von 1 bis 10.
Sag deinen besten Anmachspruch zur Person gegenüber.
Beschreib deinen Typ in genau drei Wörtern.
Lies eine Zutatenliste so erotisch vor, wie du kannst.
Stöhn einmal so, als hättest du den besten Döner der Welt gegessen.
Zeig deinen besten Hüftschwung.
Lass die Runde deinen neuen Status-Text für heute Abend bestimmen.
Verrate, was dich an einem Menschen sofort schwach macht.
Mach einen Laufsteg-Auftritt quer durch den Raum, mit Pose am Ende.
Erzähl von deinem schlimmsten ersten Date.
Sprich bis zu deinem nächsten Zug nur noch im Flüsterton.
Gib deinem Getränk einen Namen und stell es allen vor.
Mach ein Selfie mit deinem hässlichsten Gesicht und zeig es herum.
Erfinde einen Werbespot für Kondome.
Verkauf der Runde deine Socken, als wären sie Luxus.
Tanz einen Slow Dance mit einem Kissen oder einer Jacke.
Massier dir selbst die Schultern und kommentier es wie ein Sportreporter.
Rate mit geschlossenen Augen an der Stimme, wer „Prost, Süße“ sagt.
Sag das Alphabet rückwärts, so weit du kommst.
Mach den Sound deines Weckers nach.
Erzähl deine peinlichste Partygeschichte in drei Sätzen.
Verrate deinen ungewöhnlichsten Turn-on. Oder kneif und trink.
Zeig, wie du tanzt, wenn niemand zuschaut.
Mach ein Kompliment, das auch als Anmache durchgeht, an jemanden deiner Wahl.
Sprich eine Minute lang mit französischem Akzent.
Lass dir von der Runde eine neue Frisur machen und behalt sie bis zum nächsten Zug.
Zeig den letzten Sticker oder das letzte GIF, das du verschickt hast.
Beschreib deinen letzten Kuss wie eine Weinverkostung.
Gib eine Bewertung mit Sternen für dein letztes Date ab.
Spiel eine dramatische Trennung mit deinem Handy.
Stell eine berühmte Filmszene nach, ohne den Titel zu nennen. Die Runde rät.
Iss oder trink etwas, ohne die Hände zu benutzen.
Mach die Person links von dir mit einem Satz verlegen.
Erzähl, was du beim ersten Date auf keinen Fall sagen würdest. Und sag es dann.
Führ den Tanz auf, den du nach drei Bieren immer machst.
Schreib mit dem Hintern deinen Namen in die Luft.
Lies die letzte Suchanfrage in deinem Browser vor. Oder kneif und trink.
Zähl fünf Dinge auf, die im Schlafzimmer nichts verloren haben.
Mach deinen besten Tierlaut, bis jemand das Tier errät.
Erklär der Runde, wie man perfekt küsst. Nur mit Worten.
Sing „Alle meine Entchen“ wie eine Rockröhre.
Halt ein Plädoyer, warum genau du heute Nacht den Döner verdienst.
Zeig dein bestes Pokerface, während alle dich zum Lachen bringen wollen.
Erfinde einen neuen Cocktail aus drei Dingen auf dem Tisch. Nur erfinden, nicht trinken.
Verrate den Kosenamen, den du am peinlichsten findest.
Moderier die nächste Runde wie eine Dating-Show.
Zieh ein Kleidungsstück verkehrt herum an, bis du wieder dran bist.
Spiel Luftgitarre, bis jemand mitmacht.
Mach drei Liegestütze und sag bei jeder etwas Nettes über dich.
Beschreib die Person rechts wie ein Produkt im Teleshopping.
Verrate, wen aus der Runde du auf eine einsame Insel mitnehmen würdest und warum.
Sag einen Zungenbrecher dreimal schnell hintereinander.
Mach einen Heiratsantrag an jemanden aus der Runde, mit Kniefall.
Rappe vier Zeilen über den heutigen Abend.
Lass jemanden mit dem Finger ein Wort auf deinen Rücken schreiben und rate es.
Zeig dein ältestes Selfie auf dem Handy.
Erzähl eine Lüge und eine Wahrheit über dein Liebesleben. Die Runde rät.
Imitier deinen eigenen Orgasmus. Oder kneif, das ist völlig okay.
Balancier dein leeres Glas auf der Hand einmal um den Tisch.
Sprich bis zu deinem nächsten Zug von dir nur in der dritten Person.
Beschreib dein perfektes Date mit nur fünf Wörtern.
Zwinker jedem in der Runde einmal zu, aber jedes Mal anders.
Mach den Türsteher und entscheide, wer heute nicht reinkommt. Mit Begründung.
Erzähl von dem Menschen, bei dem du dich am meisten blamiert hast.
Lies die letzte Sprachnachricht als Hörbuch vor, mit Betonung.
Zeig, wie du jemanden auf der Tanzfläche ansprechen würdest.
Sag etwas Schmutziges in so sauberen Worten wie möglich.
Beschreib deine Unterwäsche, ohne sie zu zeigen. Die Runde darf nachfragen.
Mach eine Sprachnachricht mit deiner sexiesten Stimme und spiel sie nur der Runde vor.
Spiel eine Kellnerin oder einen Kellner und nimm von allen eine Bestellung auf.
Tanz den Ententanz so sexy wie möglich.
Verrate die beste Ausrede, mit der du ein Date beendet hast.
Lass die Runde raten, wie viele Leute du schon geküsst hast.
Mach einen Trinkspruch, der sich reimt.
Gähn so ansteckend, dass jemand mitgähnt.
Nenn drei Dinge, die du an der Person gegenüber attraktiv findest.
Halt mit jemandem Blickkontakt, ohne zu lachen. Wer lacht, verliert.
Gib deinen Körperteilen Noten. Nur gute.
Erfinde einen Dating-App-Text für die Person links von dir.
Mach dein Handy eine Runde lang aus der Hand und leg es in die Mitte.
Mach eine Statue nach. Die Runde darf dich in Pose bringen, mit deinem Okay.
Erzähl deine beste Sexpanne. Oder eine erfundene, die Runde rät.
Lies die Rückseite einer Flasche vor wie ein Liebesgedicht.
Mach die berühmteste Pose aus Titanic mit jemandem, der Lust hat.
Verrate einen Traum, den du niemandem erzählen wolltest.
Zeig deinen besten Move, um einen BH oder Gürtel zu öffnen. In der Luft.
Bedank dich in einer Oscar-Rede bei allen, die dich heute betrunken machen.`),
    eher: L(`… ist heute als Erstes betrunken?
… verläuft sich auf dem Heimweg?
… schreibt heute Nacht noch dem Ex?
… schläft auf der Party im Sitzen ein?
… verliert heute noch das Handy?
… heiratet als Erstes?
… bestellt um 4 Uhr früh drei Döner?
… wird aus Versehen berühmt?
… überlebt keine Woche ohne Internet?
… weint bei einem Zeichentrickfilm?
… freundet sich mit dem Türsteher an?
… bucht betrunken einen Flug?
… hat die meisten Dating-Apps auf dem Handy?
… knutscht heute noch jemanden?
… hat ein geheimes Spielzeug im Nachttisch?
… würde nackt baden gehen?
… flirtet, ohne es zu merken?
… hat schon mal ein Date über das Fenster verlassen?
… macht beim ersten Date den ersten Schritt?
… redet beim Sex zu viel?
… hat die wildeste Suchhistorie?
… würde für Geld strippen?
… verliebt sich im Urlaub?
… verschickt ein Nacktfoto an die falsche Person?
… hat Sex an einem verrückten Ort?
… verführt jemanden nur mit den Augen?
… vergisst morgen früh den Namen neben sich?
… geht mit einem Fremden Frühstück holen?
… landet auf einem Polizeifoto?
… tanzt heute auf dem Tisch?
… verliert beim Strip-Poker als Erstes alles?
… hat die meisten Leute aus der Runde schon mal im Traum geküsst?
… macht Schluss per Textnachricht?
… stalkt den neuen Schwarm bis ins Jahr 2014?
… tut so, als hätte er oder sie die Nachricht nicht gelesen?
… zieht für die Liebe in ein anderes Land?
… hat ein Tattoo, das er oder sie bereut?
… lässt sich zu einem Dreier überreden?
… wird auf der eigenen Hochzeit zu betrunken?
… wird mal steinreich?
… wird mal Influencer?
… gewinnt eine Reality-Show?
… fliegt aus einer Reality-Show als Erstes raus?
… isst Pizza vom Vortag zum Frühstück?
… kommt immer zu spät und hat immer eine Ausrede?
… bricht sich beim Tanzen etwas?
… hat fünf Wecker und verschläft trotzdem?
… würde einen Zombieangriff überleben?
… stirbt im Horrorfilm als Erstes?
… redet im Schlaf und verrät alles?
… lacht im unpassendsten Moment?
… wechselt heute noch dreimal die Location?
… singt am lautesten unter der Dusche?
… hat die teuerste Unterwäsche an?
… trägt heute gar keine Unterwäsche?
… hat schon mal so getan, als ob?
… macht beim Küssen die Augen auf?
… ist im Bett die Chefin oder der Chef?
… hat den ungewöhnlichsten Fetisch?
… kauft im Sexshop ein, ohne rot zu werden?
… gibt dem Kellner heimlich die eigene Nummer?
… hat die längste Liste an Verflossenen?
… bleibt am längsten Single und findet es super?
… hat ein Fake-Profil?
… liest heimlich Nachrichten auf fremden Handys mit?
… plaudert ein Geheimnis zuerst aus?
… würde für einen Döner jemanden verraten?
… überredet alle zu einer letzten Runde?
… verschwindet ohne Tschüss zu sagen?
… wacht morgen mit einem Straßenschild auf?
… hat morgen den schlimmsten Kater?
… macht morgen trotzdem Sport?
… verliert eine Wette und zieht es durch?
… weint nach drei Getränken?
… sagt nach drei Getränken allen, wie lieb er oder sie sie hat?
… fängt eine Polonaise an?
… bestellt Wasser und tut so, als wäre es Wodka?
… hat eine Playlist fürs Schlafzimmer?
… nimmt den Ex wieder zurück?
… verliebt sich in den Mitbewohner?
… hatte schon mal was mit jemandem aus dieser Runde?
… wird rot, wenn das Wort „Sex“ fällt?
… hat die beste Anmache?
… hat die schlechteste Anmache?
… schickt Sprachnachrichten über fünf Minuten?
… googelt die eigenen Symptome und stirbt laut Internet?
… adoptiert irgendwann zehn Katzen?
… wird mal Chef von allen hier?
… klaut im Hotel die Handtücher?
… trinkt aus dem falschen Glas?
… gibt beim Karaoke das Mikro nicht mehr her?
… würde bei „Wahrheit oder Pflicht“ immer Pflicht nehmen?
… hat Handschellen zu Hause?
… macht das beste Frühstück danach?
… geht nach dem Date gleich zum nächsten?
… fällt auf einen Heiratsschwindler rein?
… hat die dreckigste Lache?
… erzählt morgen allen von heute Abend?
… erinnert sich morgen an nichts?
… gewinnt heute den Döner?`),
    kategorie: L(`Cocktails
Dinge, die man auf dem Klo macht
Ausreden fürs Zuspätkommen
Biersorten und Biermarken
Dinge in einer Handtasche
Schlagersänger und Schlagersängerinnen
Pizzabeläge
Kosenamen für den Partner
Sachen, die man seiner Mutter nicht erzählt
Städte mit M
Wörter für betrunken
Dinge, die nachts um 4 gut schmecken
Apfelsorten
Arten von Unterwäsche
Sexspielzeug
Stellungen im Bett
Orte, an denen man Sex haben kann
Wörter für Brüste
Wörter für den Penis
Wörter für den Po
Dinge, die man beim Sex nicht sagen sollte
Dinge, die man beim ersten Date nicht sagen sollte
Erogene Zonen
Gründe, mit jemandem Schluss zu machen
Verhütungsmittel
Dinge, die man in einem Sexshop findet
Schlechte Anmachsprüche
Dinge, die länglich sind
Dinge, die feucht sind
Dinge, die vibrieren
Dinge, die man ausziehen kann
Geräusche aus dem Schlafzimmer der Nachbarn
Ausreden, um nicht mit nach Hause zu gehen
Dinge im Nachttisch
Filme, bei denen geknutscht wird
Rollenspiele fürs Schlafzimmer
Eigenschaften, die sexy sind
Eigenschaften, die sofort abturnen
Dinge, die man am Morgen danach bereut
Dating-Apps
Käsesorten
Nudelsorten
Eissorten
Gemüse, das wie etwas anderes aussieht
Obst mit Kernen
Automarken
Hunderassen
Hauptstädte in Europa
Inseln
Länder mit A
Tiere mit S
Berufe mit Uniform
Berufe, die sexy klingen
Sportarten mit Ball
Sportarten ohne Ball
Disneyfilme
Serien, die jeder gesehen hat
Horrorfilme
Songs, die auf jeder Party laufen
Boybands und Girlgroups
Instrumente
Superhelden
Superkräfte
Märchenfiguren
Dinge im Kühlschrank einer WG
Dinge, die unter dem Sofa liegen
Dinge, die man am Festival vergisst
Dinge, die man auf Mallorca macht
Gründe für einen Kater
Mittel gegen den Kater
Schnapssorten
Weinsorten
Alkoholfreie Getränke
Trinksprüche
Partyspiele
Döner-Zutaten
Soßen
Süßigkeiten
Frühstückszutaten
Chipssorten
Dinge, die man grillen kann
Fast-Food-Ketten
Supermärkte und Discounter
Modemarken
Parfümmarken
Schuhtypen
Tanzstile
Frisuren
Tattoo-Motive, die jeder hat
Schimpfwörter, die man vor Oma sagen darf
Vornamen, die nach Ärger klingen
Vornamen mit K
Dinge, die Männer nie zugeben
Dinge, die Frauen nie zugeben
Lügen, die jeder schon erzählt hat
Sachen, die man heimlich googelt
Emojis mit doppelter Bedeutung
Dinge, die man im Bett essen kann
Dinge, die in der Öffentlichkeit peinlich sind
Gründe, morgen im Bett zu bleiben`),
    nie: L(`… einem Ex betrunken geschrieben.
… jemanden geküsst, dessen Namen ich nicht wusste.
… nackt gebadet.
… im Auto rumgemacht.
… Sex an einem öffentlichen Ort gehabt.
… einen Orgasmus vorgespielt.
… ein Nacktfoto verschickt.
… ein Nacktfoto bekommen, das ich nicht wollte.
… mit jemandem aus dieser Runde geflirtet.
… jemanden aus dieser Runde geküsst.
… von jemandem aus dieser Runde geträumt.
… ein Sexspielzeug benutzt.
… einen One-Night-Stand gehabt.
… mich morgens heimlich rausgeschlichen.
… beim Sex gelacht.
… beim Sex an jemand anderen gedacht.
… bin beim Rummachen erwischt worden.
… andere beim Rummachen erwischt.
… Handschellen benutzt.
… ein Rollenspiel ausprobiert.
… einen Dreier gehabt.
… über einen Dreier nachgedacht.
… jemanden des gleichen Geschlechts geküsst.
… etwas mit dem Ex eines Freundes gehabt.
… zwei Leute an einem Abend geküsst.
… beim ersten Date Sex gehabt.
… ein Date einfach sitzen lassen.
… jemanden geghostet.
… bin geghostet worden.
… jemanden im Urlaub geküsst und nie wiedergesehen.
… einen Knutschfleck versteckt.
… auf einer Dating-App jemanden aus dem Bekanntenkreis gefunden.
… beim Alter geschummelt, um besser dazustehen.
… Unterwäsche bei jemandem vergessen.
… bin ohne Unterwäsche ausgegangen.
… Unterwäsche zwei Tage getragen.
… in einem Sexshop eingekauft.
… einen Strip hingelegt.
… bin in einem Stripclub gewesen.
… Strip-Poker gespielt.
… Dirty Talk probiert und mich dabei geschämt.
… schmutzige Nachrichten während der Arbeit geschrieben.
… eine Nachricht an die falsche Person geschickt.
… einen Screenshot an die Person geschickt, um die es ging.
… jemanden bis ganz nach unten im Profil gestalkt und aus Versehen geliked.
… für jemanden so getan, als würde ich seine Musik mögen.
… „Ich liebe dich“ gesagt und es nicht gemeint.
… per Nachricht Schluss gemacht.
… eine Affäre gehabt.
… mit jemandem von der Arbeit was gehabt.
… mit dem besten Freund oder der besten Freundin rumgemacht.
… Freundschaft Plus gehabt.
… beim Sex die Socken angelassen.
… bin beim Sex eingeschlafen.
… wegen Sex etwas kaputt gemacht.
… im Zelt Sex gehabt.
… unter der Dusche Sex gehabt.
… auf einer Party im Bad rumgemacht.
… Essen mit ins Bett genommen, und zwar nicht zum Essen.
… umsonst ein Kondom auf eine Party mitgenommen.
… so getan, als wäre ich Single.
… so getan, als wäre ich vergeben.
… jemandem eine falsche Nummer gegeben.
… einen Korb bekommen und so getan, als wäre es ein Witz.
… bin auf dem Heimweg eingeschlafen und an der Endstation aufgewacht.
… bin aus einem Club geflogen.
… bin an einem Türsteher gescheitert.
… auf einer Party geweint.
… mich in fremder Wohnung übergeben.
… einen kompletten Abend vergessen.
… am nächsten Tag Blutergüsse gefunden, die ich nicht erklären konnte.
… betrunken online eingekauft.
… betrunken eine Rede gehalten.
… auf einem Tisch getanzt.
… beim Karaoke gesungen und mich großartig gefunden.
… etwas aus einem Club oder einer Kneipe mitgehen lassen.
… mich krankgemeldet, weil ich verkatert war.
… verkatert ein wichtiges Gespräch geführt.
… Döner zum Frühstück gegessen.
… Essen vom Boden gegessen.
… in der Dusche gepinkelt.
… ins Schwimmbad gepinkelt.
… in der Öffentlichkeit gepinkelt.
… bin bei Rot über die Ampel gegangen, vor den Augen der Polizei.
… bin schwarzgefahren.
… jemandem ins Handy geschaut.
… ein Geheimnis weitererzählt, obwohl ich geschworen hatte.
… über jemanden gelästert, der hinter mir stand.
… ein Geschenk weiterverschenkt.
… eine Ausrede erfunden, um nicht auf eine Party zu müssen.
… mit offenen Augen in einem Meeting oder einer Vorlesung geschlafen.
… mich selbst gegoogelt.
… mit mir selbst vor dem Spiegel geredet.
… meine eigenen Nachrichten noch mal gelesen und mich gefeiert.
… ein Tattoo oder Piercing bereut.
… meine Haare selbst geschnitten und es bereut.
… einen Film nur wegen einer heißen Person geschaut.
… für jemanden geschwärmt, den ich nur vom Sehen kannte.
… mich in jemanden verliebt, der vergeben war.
… bei diesem Spiel gelogen.`),
    alle: G(`Schwarz|etwas Schwarzes tragen
Rot|etwas Rotes tragen
Frauen|Frauen sind
Männer|Männer sind
Brille|eine Brille oder Linsen tragen
Weiß|etwas Weißes tragen
Singles|Single sind
Pärchen|in einer Beziehung sind
Lange Haare|lange Haare haben
Socken|Socken anhaben
Schmuck|gerade Schmuck tragen
Blau|etwas Blaues tragen
Akku leer|weniger als 40 % Akku haben
Geschwister|Geschwister haben
Jeans|eine Jeans tragen
Blonde|blonde Haare haben
Tattoo|ein Tattoo haben
Geschminkt|geschminkt sind
iPhone|ein iPhone haben
Android|ein Android-Handy haben
Kapuze|eine Kapuze am Oberteil haben
Nagellack|Nagellack tragen
Uhr|eine Uhr tragen
Zu spät|heute zu spät gekommen sind
Spitze|heute Unterwäsche mit Spitze tragen
Ohne|heute etwas unter der Kleidung weggelassen haben
Tanga|einen Tanga besitzen
Boxershorts|Boxershorts tragen
Ungleich|Unterwäsche und Socken in verschiedenen Farben tragen
Verknallt|gerade in jemanden verknallt sind
Dating-App|schon mal eine Dating-App benutzt haben
Geküsst|in den letzten sieben Tagen jemanden geküsst haben
Trockenzeit|seit über einem Monat niemanden geküsst haben
Ex|noch Kontakt zum Ex haben
Knutschfleck|dieses Jahr einen Knutschfleck hatten
Spielzeug|ein Sexspielzeug besitzen
Kondom|gerade ein Kondom dabeihaben
Nackt|am liebsten nackt schlafen
Parfüm|heute Parfüm tragen
Rasiert|sich heute rasiert haben
Bart|einen Bart haben
Braun|braune Haare haben
Dunkel|schwarze Haare haben
Rote Haare|rote oder rötliche Haare haben
Gefärbt|gefärbte Haare haben
Locken|Locken haben
Kurzhaar|kurze Haare haben
Zopf|gerade einen Zopf oder Dutt tragen
Blaue Augen|blaue Augen haben
Braune Augen|braune Augen haben
Grüne Augen|grüne oder graue Augen haben
Piercing|ein Piercing haben, Ohrringe zählen
Ring|einen Ring tragen
Kette|eine Kette tragen
Armband|ein Armband tragen
Grau|etwas Graues tragen
Grün|etwas Grünes tragen
Rosa|etwas Rosafarbenes tragen
Gelb|etwas Gelbes tragen
Muster|etwas mit Muster tragen
Streifen|etwas mit Streifen tragen
Aufdruck|etwas mit Schrift oder Aufdruck tragen
Kurze Ärmel|kurze Ärmel oder gar keine tragen
Pulli|einen Pulli tragen
Hemd|ein Hemd oder eine Bluse tragen
Kleid|ein Kleid oder einen Rock tragen
Gürtel|einen Gürtel tragen
Sneaker|heute Sneaker anhatten
Barfuß|gerade barfuß sind
Weiße Socken|weiße Socken tragen
Loch|irgendwo ein Loch in der Kleidung haben
Jogginghose|eine Jogginghose tragen
Mütze|heute eine Mütze oder Kappe dabeihaben
Raucher|rauchen oder dampfen
Vegetarier|kein Fleisch essen
Döner|diese Woche schon Döner gegessen haben
Kaffee|heute Kaffee getrunken haben
Kein Wasser|heute noch kein Wasser getrunken haben
Bier|gerade ein Bier vor sich haben
Volles Glas|ein fast volles Glas haben
Leeres Glas|ein leeres Glas haben
Haustier|ein Haustier haben
Älteste|das älteste Geschwisterkind sind
Jüngste|das jüngste Geschwisterkind sind
Einzelkind|Einzelkind sind
Führerschein|einen Führerschein haben
Durchgefallen|schon mal durch eine Prüfung gefallen sind
Sport|diese Woche Sport gemacht haben
Fitness|ein Fitnessstudio bezahlen und nicht hingehen
Links|Linkshänder sind
Sommer|im Sommer Geburtstag haben
Winter|im Winter Geburtstag haben
A im Namen|ein A im Vornamen haben
Kurzer Name|höchstens vier Buchstaben im Vornamen haben
Mehr als 5|mehr als fünf Buchstaben im Vornamen haben
Allein|allein wohnen
WG|in einer WG oder bei der Familie wohnen
Frei|morgen ausschlafen können
Früh raus|morgen früh rausmüssen
Spicy|gerade an etwas Unanständiges gedacht haben`),
    regel: L(`Niemand darf mehr „trinken“ sagen.
Getrunken wird nur noch mit der linken Hand.
Keine Vornamen mehr. Alle brauchen Spitznamen.
Wer aufs Handy schaut, ohne dran zu sein, trinkt.
Nach jedem Schluck wird „Prost, Chef!“ gesagt.
Ja und Nein sind verboten.
Vor dem Trinken muss man jemandem in die Augen schauen.
Niemand darf mit dem Finger auf andere zeigen.
Wer flucht, trinkt.
Alle siezen sich.
Vor jedem Schluck wird das Glas geküsst.
Nach jedem Schluck wird einmal gestöhnt.
Alle nennen sich gegenseitig „Schatz“.
Vor dem Würfeln bekommt die Person links ein Kompliment.
Wer lacht, wenn jemand anderes trinkt, trinkt mit.
Niemand darf mehr „ich“ sagen.
Beim Trinken muss der kleine Finger abstehen.
Wer sich ins Gesicht fasst, trinkt.
Wer „Sex“ sagt, trinkt.
Wer „nein“ sagt, muss danach zwinkern.
Vor dem Trinken muss man sein Glas anflirten.
Ellenbogen sind auf dem Tisch verboten.
Getrunken wird nur noch im Stehen.
Wer aufs Klo will, muss einen Trinkspruch aufsagen.
Wer gähnt, trinkt.
Alle Sätze enden mit „Baby“, wenn man dran ist.
Vor dem Würfeln wird der Würfel angepustet.
Wer die Beine überschlägt, trinkt.
Niemand darf den Namen eines Ex sagen.
Wer „eigentlich“ sagt, trinkt.
Wer „Digga“ oder „Alter“ sagt, trinkt.
Wer „Bruder“ oder „Bro“ sagt, trinkt.
Englische Wörter sind verboten.
Fragen werden nur mit Gegenfragen beantwortet. Wer antwortet, trinkt.
Man darf nur noch flüstern, wenn man nicht dran ist.
Jeder Zug beginnt mit einem Handkuss in die Runde.
Wer sein Glas ohne Untersetzer abstellt, trinkt.
Wer einen anderen unterbricht, trinkt.
Getrunken wird nur mit geschlossenen Augen.
Nach jedem Würfeln wird einmal geklatscht.
Wer als Letztes klatscht, wenn jemand „Döner“ sagt, trinkt.
Wer „Döner“ sagt, muss sich über den Bauch streicheln.
Vor dem Trinken wird mit dem Nachbarn angestoßen.
Wer beim Anstoßen nicht in die Augen schaut, trinkt noch mal.
Alle reden mit Akzent, wenn sie dran sind.
Komplimente sind Pflicht. Wer einen Zug lang keins macht, trinkt.
Niemand darf „was?“ fragen.
Wer sich entschuldigt, trinkt.
Die Farbe Rot darf nicht ausgesprochen werden.
Zahlen sind verboten. Wer eine sagt, trinkt.
Wer sein Handy klingeln lässt, trinkt.
Wer eine Sprachnachricht abhört, muss sie allen vorspielen oder trinken.
Wer „betrunken“ sagt, trinkt.
Alle sitzen aufrecht. Wer hängt, trinkt.
Wer eine Runde aussetzt, bekommt lauten Applaus.
Vor jedem Schluck sagt man, wem man ihn widmet.
Alle bekommen einen Doppelnamen mit „von und zu“.
Man spricht nur noch in der Höflichkeitsform von Königen.
Wer die Haare anfasst, trinkt.
Wer „geil“ sagt, trinkt.
Statt „geil“ sagt man „vorzüglich“.
Statt „trinken“ sagt man „kuscheln“.
Statt „Schluck“ sagt man „Küsschen“.
Statt „Prost“ sagt man „Oh ja“.
Wer beim Reden mit den Händen fuchtelt, trinkt.
Wer die Person rechts zum Lachen bringt, darf einen Schluck verschenken.
Wer aus Versehen das falsche Glas nimmt, trinkt daraus nicht, sondern aus dem eigenen. Doppelt.
Niemand darf jemandem aus der Runde zuzwinkern, ohne zu trinken.
Wer rot wird, trinkt.
Wer aufs Klo geht, bestimmt vorher jemanden für einen Schluck.
Pärchen dürfen sich nur noch mit Nachnamen anreden.
Singles müssen einmal pro Runde mit jemandem flirten.
Nach jedem Zug macht die Runde eine La-Ola-Welle.
Wer „okay“ sagt, trinkt.
Wer „keine Ahnung“ sagt, trinkt.
Wer „halt“ sagt, trinkt.
Wer Musik mitsingt, muss dabei aufstehen.
Beim Refrain des laufenden Lieds müssen alle mitsingen.
Wer das Lied wechselt, trinkt.
Vor dem Würfeln muss man die gewünschte Zahl beschwören.
Wer eine 1 würfelt, bekommt von allen Mitleid. Laut.
Wer eine 4 würfelt, darf einmal tanzen.
Jacken und Pullis bleiben, wie sie sind. Wer etwas an- oder auszieht, trinkt.
Die jüngste Person darf jederzeit „Stopp“ rufen. Wer sich dann bewegt, trinkt.
Wer die Hand vor den Mund hält, trinkt.
Alle müssen beim Trinken ein Geräusch machen.
Wer „Mama“ sagt, trinkt.
Wer über die Arbeit oder die Uni redet, trinkt.
Politik ist verboten. Wer anfängt, trinkt.
Wer angibt, trinkt.
Wer jammert, trinkt.
Wer die Regel vergisst, sagt sie laut auf und trinkt.
Niemand darf das Wort „Regel“ sagen.
Wer auf dem Stuhl kippelt, trinkt.
Beim Sprechen wird der linke Nachbar angeschaut.
Der Daumenmeister ist, wer dran war. Daumen auf den Tisch, der Letzte trinkt.
Wer seufzt, muss sagen, an wen er gerade denkt.
Vor dem Trinken wird der Bizeps gezeigt.
Wer eine Anmache bringt, bei der niemand lacht, trinkt.
Jeder Schluck wird mit „Mmmh“ kommentiert.`),
    ereignis: L(`Abkürzung durch den Hinterhof! 3 Felder vor.
Jacke in der letzten Kneipe vergessen. 3 Felder zurück.
Du läufst zufällig jemandem in die Arme. Ihr tauscht die Plätze.
Der Nachtbus kommt! 5 Felder vor.
Türsteher sagt nein. 2 Felder zurück.
Runde aufs Haus! Alle bekommen einen Strich.
Kurz frische Luft geschnappt. Du würfelst gleich noch mal.
Die ganze Gruppe zieht weiter. Alle 2 Felder vor.
Ein E-Scooter steht einsam herum. 3 Felder vor.
Du musst noch mal aufs Klo. 3 Felder zurück.
Verwechslung im Dunkeln. Du tauschst mit jemandem den Platz.
Ein Fremder nimmt dich ein Stück mit. 5 Felder vor.
Du hast dem falschen Türsteher zugezwinkert. 2 Felder zurück.
Der Wirt hat Geburtstag. Alle bekommen einen Strich.
Dein Lied läuft, neue Energie! Du würfelst gleich noch mal.
Letzte Runde hier, alle raus. Alle 2 Felder vor.
Du folgst dem Dönergeruch. 3 Felder vor.
Dein Ex steht an der Bar. Rückzug! 3 Felder zurück.
Du knutschst im Gedränge und stehst plötzlich woanders. Platztausch.
Straßenbahn erwischt, in letzter Sekunde. 5 Felder vor.
Schnürsenkel offen, hingelegt. 2 Felder zurück.
Jemand hat im Lotto gewonnen und schmeißt eine Runde. Alle bekommen einen Strich.
Ein Fremder flirtet mit dir, du schwebst. Du würfelst gleich noch mal.
Polonaise durch die Altstadt! Alle 2 Felder vor.
Du kennst eine Abkürzung durch den Sexshop. 3 Felder vor.
Handy im Taxi liegen gelassen. 3 Felder zurück.
Auf dem Klo die falsche Tür genommen. Platztausch mit jemandem.
Eine Rikscha hält an, der Fahrer ist süß. 5 Felder vor.
Du diskutierst mit einem Laternenpfahl. 2 Felder zurück.
Happy End im Karaoke, das Publikum tobt. Alle bekommen einen Strich.
Ein Espresso rettet dich. Du würfelst gleich noch mal.
Junggesellenabschied zieht alle mit. Alle 2 Felder vor.
Rückenwind und gute Laune. 3 Felder vor.
Du hast deine Nummer verteilt und musst noch warten. 3 Felder zurück.
Zwei Mäntel, eine Verwechslung. Platztausch mit jemandem.
Die Freundin vom Türsteher fährt dich. 5 Felder vor.
Du hast den falschen Heimweg genommen. 2 Felder zurück.
Freibier-Glocke! Alle bekommen einen Strich.
Kalte Dusche im Regen, hellwach. Du würfelst gleich noch mal.
Alle rennen dem letzten Bus hinterher. Alle 2 Felder vor.`),
    falle: ['Offener Gully! Du fällst rein und kommst 4 Felder weiter hinten wieder raus.', 'Taschendieb! Ein Item ist weg. Hast du keins, nimmt er einen Strich.', 'In etwas Weiches getreten. Auf den Schreck trinkst du 2 Schlucke.', 'Blitzer! Du warst zu schnell unterwegs. 2 Striche Strafe.', 'Glück gehabt: ein versteckter Schatz! 3 Striche und ein Item für dich.']
  };
  const ART = {
    mut: { name: 'Mutprobe', kurz: 'Machen oder trinken' },
    eher: { name: 'Wer würde eher …', kurz: 'Abstimmen, die meisten Stimmen trinken' },
    kategorie: { name: 'Kategorie', kurz: 'Reihum nennen. Wem nichts mehr einfällt, der trinkt' },
    alle: { name: 'Glücksrad', kurz: 'Das Rad sucht eine Gruppe aus. Nur die trinkt' },
    regel: { name: 'Hausregel', kurz: 'Gilt, bis die nächste kommt' },
    nie: { name: 'Ich hab noch nie', kurz: 'Wer es schon getan hat, trinkt' },
    falle: { name: 'Falle!', kurz: 'Fallen liegen versteckt auf dem Brett' },
    werbung: { name: 'Werbepause', kurz: 'Ein kurzer Werbespot, dann geht es weiter' },
    strom: { name: 'Stromausfall!', kurz: 'Eine Runde lang ist es dunkel und alle flüstern. Wer laut redet, trinkt 1 Schluck.' },
    razzia: { name: 'Razzia!', kurz: 'Wer vorn liegt, wird kontrolliert und muss 4 Felder zurück.' },
    kisten: { name: 'Kistenregen!', kurz: 'Vom Laster gefallen: Alle bekommen ein Item.' },
    liebe: { name: 'Liebesalarm!', kurz: 'Zwei Leute sind eine Runde lang ein Paar: Trinkt eine Person, trinkt die andere mit.' },
    joker: { name: 'Freie Wahl', kurz: 'Du suchst den Stapel aus' },
    wasserfall: { name: 'Wasserfall', kurz: 'Nur diese Gruppe trinkt los. Aufhören darf man erst, wenn die Person davor aufhört, spätestens nach ein paar Schlucken. Passt es auf niemanden, trinkt, wer dran ist.' },
    becher: { name: 'Becherwurf', kurz: 'Ball einmal auf dem Tisch aufkommen lassen und in den Becher treffen. Alle gleichzeitig. Wer als Letztes trifft, trinkt.' },
    item: { name: 'Überraschungskiste', kurz: 'Mach sie auf. Drin steckt ein Item für deine Tasche.' },
    slot: { name: 'Spielautomat', kurz: 'Zieh den Hebel! Drei gleiche: Du verteilst 5 Schlucke, an wen du willst.' },
    ereignis: { name: 'Unterwegs', kurz: 'Irgendwas passiert immer' },
    happy: { name: 'Happy Hour!', kurz: 'Eine Runde lang gilt für alle: zwei weiße Würfel, dafür doppelte Schlucke. Danach gibt es Wasser.' },
    wasser: { name: 'Wasserrunde', kurz: 'Alle trinken ein paar große Schlucke Wasser. Zählt für jeden, keine Ausreden.' }
  };
  // Zwischenrufe der Figuren auf dem Brett
  const RUF = {
    normal: ['Ich kenn den Wirt!', 'Nur noch eins!', 'Wer zahlt eigentlich?', 'Folgt mir, ich weiß den Weg!', 'Hat wer Feuer?', 'Das ist mein Lied!', 'Ich bin gar nicht müde!', 'Morgen hab ich Uni.', 'Wo ist meine Jacke?', 'Ich liebe euch alle!', 'War das ein Taxi?', 'Zu dir oder zu mir?', 'Pssst, die Nachbarn!', 'Ein Foto noch!'],
    kurz: ['Trippel, trippel …', 'Meine Schuhe drücken.', 'Langsam, Freunde!'], weit: ['Wuhuuu!', 'Aus dem Weg!', 'Ich rieche Döner!'],
    ort: ['Eine Runde für alle!', 'Hier riecht’s nach früher.', 'Guten Abend, die Herrschaften!', 'Wir passen da alle rein!'], taxi: ['Fahren Sie dem Döner nach!', 'Stimmt so!']
  };
  const SLOT = [['doener', '5 Schlucke verteilen und 3 Striche'], ['bier', '5 Schlucke verteilen'], ['wasser', '5 Schlucke verteilen'], ['breze', '5 Schlucke verteilen und 3 Felder vor'], ['stern', '5 Schlucke verteilen und ein Item']];
  const ITEM = {
    schild: { name: 'Türsteher', kurz: 'Blockt deine Strafe', lang: 'Du musst trinken? Der Türsteher lässt die Strafe nicht rein. Du trinkst nichts.', knopf: 'Blocken' },
    umleitung: { name: 'Umleitung', kurz: 'Jemand anderes trinkt', lang: 'Schick deine Strafe komplett an eine Person deiner Wahl.', knopf: 'Umleiten' },
    kumpel: { name: 'Mitgehangen', kurz: 'Jemand trinkt mit', lang: 'Du trinkst, aber nicht allein: Eine Person deiner Wahl trinkt genauso viel mit.', knopf: 'Mitziehen' },
    spiegel: { name: 'Spiegel', kurz: 'Strafe prallt zurück', lang: 'Deine Strafe prallt auf die Person zurück, die gerade dran ist. Bist du selbst dran, trifft es irgendwen.', knopf: 'Spiegeln' },
    halbe: { name: 'Halbe Portion', kurz: 'Nur die Hälfte trinken', lang: 'Deine Strafe wird halbiert, es wird abgerundet. Aus 1 Schluck wird keiner.', knopf: 'Halbieren' },
    flasche: { name: 'Flaschendrehen', kurz: 'Die Flasche sucht wen', lang: 'Dreh die Flasche. Wen sie trifft, der trinkt statt dir. Dich trifft sie nie.', knopf: 'Drehen' },
    banane: { name: 'Bananenschale', kurz: '4 Felder zurück', lang: 'Wirf sie jemandem vor die Füße. Die Person rutscht 4 Felder zurück.', knopf: 'Werfen' },
    klaue: { name: 'Lange Finger', kurz: 'Klau ein Item', lang: 'Klau jemandem ein zufälliges Item. Ist die Tasche leer, nimmst du 2 Striche.', knopf: 'Klauen' },
    doppel: { name: 'Doppelwürfel', kurz: 'Zwei Würfel', lang: 'Bei deinem nächsten Wurf würfelst du mit zwei weißen Würfeln.', knopf: 'Einsetzen' },
    amor: { name: 'Amors Pfeil', kurz: 'Zwei trinken Brüderschaft', lang: 'Such eine Person aus. Sie trinkt Brüderschaft mit jemandem, den Amor zufällig trifft: je 2 Schlucke, Arme verschränkt.', knopf: 'Schießen' },
    tausch: { name: 'Platztausch', kurz: 'Tausch dein Feld', lang: 'Tausch dein Feld mit einer Person deiner Wahl. Am besten mit wem, der vorn liegt.', knopf: 'Tauschen' },
    scooter: { name: 'E-Scooter', kurz: '4 Felder vor', lang: 'Aufsteigen und losdüsen: sofort 4 Felder vor. Bis ins Ziel kommst du damit nicht.', knopf: 'Losfahren' }
  };
  // Vorrecht des Döner-Siegers
  const ERLASS = [
    { name: 'Mein Kellner', kurz: 'Eine Person bringt dir für den Rest des Abends die Getränke.', wen: true },
    { name: 'Döner-Gesetz', kurz: 'Du erfindest eine Regel, die den ganzen Abend gilt.', text: true },
    { name: 'Krönungsfoto', kurz: 'Alle posieren für ein Foto genau so, wie du es sagst.' },
    { name: 'Dönerbote', kurz: 'Wer Letzter ist, holt den nächsten Döner. Einen echten.' },
    { name: 'Königsrunde', kurz: 'Du verteilst 5 Schlucke, wie du willst.' }
  ];
  const api = { RAD, ITEM, ERLASS, SLOT, K, ART, RUF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Karten = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
