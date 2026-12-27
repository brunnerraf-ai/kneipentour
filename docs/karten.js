/* Alle Kartentexte. Selbst geschrieben. Der Server kennt nur die Nummern (ANZAHL in regeln.js), die Anzeige holt den Text hier. Neue Karten immer hinten anhängen. */
(function (root) {
  'use strict';
  const K = {
    mut: [
      'Bestell beim Rest der Runde einen Döner. Nur mit Händen und Füßen, ohne Worte.',
      'Sing den Refrain deines peinlichsten Lieblingslieds.',
      'Lies deine letzte verschickte Nachricht laut vor.',
      'Mach 10 Kniebeugen und erzähl dabei von deinem Tag.',
      'Sprich bis zu deinem nächsten Zug wie ein Nachrichtensprecher.',
      'Tausch ein Kleidungsstück oder Accessoire mit der Person links von dir.',
      'Halt eine feierliche Rede auf den Gegenstand, der dir am nächsten liegt.',
      'Mach jemanden aus der Runde nach, bis erraten wird, wer es ist.',
      'Zeig das fünfte Foto in deiner Galerie und erzähl die Geschichte dazu.',
      'Steh auf einem Bein und erzähl dabei deinen schlechtesten Witz.',
      'Mach der Person rechts von dir drei ehrliche Komplimente.',
      'Tanz ohne Musik, bis alle klatschen.'
    ],
    eher: [
      '… ist heute als Erstes betrunken?',
      '… verläuft sich auf dem Heimweg?',
      '… schreibt heute Nacht noch dem Ex?',
      '… schläft auf der Party im Sitzen ein?',
      '… verliert heute noch das Handy?',
      '… heiratet als Erstes?',
      '… bestellt um 4 Uhr früh drei Döner?',
      '… wird aus Versehen berühmt?',
      '… überlebt keine Woche ohne Internet?',
      '… weint bei einem Zeichentrickfilm?',
      '… freundet sich mit dem Türsteher an?',
      '… bucht betrunken einen Flug?'
    ],
    kategorie: [
      'Cocktails', 'Dinge, die man auf dem Klo macht', 'Ausreden fürs Zuspätkommen', 'Biersorten und Biermarken',
      'Dinge in einer Handtasche', 'Schlagersänger und Schlagersängerinnen', 'Pizzabeläge', 'Kosenamen für den Partner',
      'Sachen, die man seiner Mutter nicht erzählt', 'Städte mit M', 'Wörter für betrunken', 'Dinge, die nachts um 4 gut schmecken'
    ],
    alle: ['die etwas Schwarzes tragen', 'die etwas Rotes tragen', 'die Frauen sind', 'die Männer sind', 'die eine Brille oder Linsen tragen', 'die etwas Weißes tragen', 'die Single sind', 'die in einer Beziehung sind', 'die lange Haare haben', 'die Socken anhaben', 'die gerade Schmuck tragen', 'die etwas Blaues tragen', 'die weniger als 40 % Akku haben', 'die Geschwister haben', 'die eine Jeans tragen', 'die blonde Haare haben', 'die ein Tattoo haben', 'die geschminkt sind', 'die ein iPhone haben', 'die ein Android-Handy haben', 'die eine Kapuze am Oberteil haben', 'die Nagellack tragen', 'die eine Uhr tragen', 'die heute zu spät gekommen sind'],
    regel: [
      'Niemand darf mehr „trinken“ sagen.', 'Getrunken wird nur noch mit der linken Hand.', 'Keine Vornamen mehr. Alle brauchen Spitznamen.',
      'Wer aufs Handy schaut, ohne dran zu sein, trinkt.', 'Nach jedem Schluck wird „Prost, Chef!“ gesagt.', 'Ja und Nein sind verboten.',
      'Vor dem Trinken muss man jemandem in die Augen schauen.', 'Niemand darf mit dem Finger auf andere zeigen.', 'Wer flucht, trinkt.',
      'Alle siezen sich.'
    ],
    ereignis: [
      'Abkürzung durch den Hinterhof! 3 Felder vor.', 'Jacke in der letzten Kneipe vergessen. 3 Felder zurück.', 'Du läufst zufällig jemandem in die Arme. Ihr tauscht die Plätze.',
      'Der Nachtbus kommt! 5 Felder vor.', 'Türsteher sagt nein. 2 Felder zurück.', 'Runde aufs Haus! Alle bekommen einen Strich.',
      'Kurz frische Luft geschnappt. Du würfelst gleich noch mal.', 'Die ganze Gruppe zieht weiter. Alle 2 Felder vor.'
    ]
  };
  // Kurzwort fürs Glücksrad, gleiche Reihenfolge wie K.alle
  const RAD = ['Schwarz', 'Rot', 'Frauen', 'Männer', 'Brille', 'Weiß', 'Singles', 'Pärchen', 'Lange Haare', 'Socken', 'Schmuck', 'Blau', 'Akku leer', 'Geschwister', 'Jeans', 'Blonde', 'Tattoo', 'Lippenstift', 'iPhone', 'Android', 'Kapuze', 'Nagellack', 'Uhr', 'Zu spät'];
  const ART = {
    mut: { name: 'Mutprobe', kurz: 'Machen oder trinken' },
    eher: { name: 'Wer würde eher …', kurz: 'Abstimmen, die meisten Stimmen trinken' },
    kategorie: { name: 'Kategorie', kurz: 'Reihum nennen. Wem nichts mehr einfällt, der trinkt' },
    alle: { name: 'Glücksrad', kurz: 'Das Rad sucht eine Gruppe aus. Nur die trinkt' },
    regel: { name: 'Hausregel', kurz: 'Gilt, bis die nächste kommt' },
    joker: { name: 'Freie Wahl', kurz: 'Du suchst den Stapel aus' },
    wasserfall: { name: 'Wasserfall', kurz: 'Nur diese Gruppe trinkt los. Aufhören darf man erst, wenn die Person davor aufhört, spätestens nach ein paar Schlucken. Passt es auf niemanden, trinkt, wer dran ist.' },
    becher: { name: 'Becherwurf', kurz: 'Ball einmal auf dem Tisch aufkommen lassen und in den Becher treffen. Alle gleichzeitig. Wer als Letztes trifft, trinkt.' },
    item: { name: 'Überraschungskiste', kurz: 'Mach sie auf. Drin steckt ein Item für deine Tasche.' },
    slot: { name: 'Spielautomat', kurz: 'Zieh den Hebel. Drei gleiche bringen fette Gewinne, ein Paar 1 Schluck zum Verteilen, eine Niete kostet 1 Schluck.' },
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
  const SLOT = [['doener', 'Jackpot: 3 Striche und 3 Schlucke zum Verteilen'], ['bier', '4 Schlucke zum Verteilen'], ['wasser', 'Alle trinken ein Glas Wasser'], ['breze', '3 Felder vor'], ['stern', '2 Striche und ein Item']];
  const ITEM = {
    schild: { name: 'Türsteher', kurz: 'Blockt deine Strafe', lang: 'Du musst trinken? Der Türsteher lässt die Strafe nicht rein. Du trinkst nichts.', knopf: 'Blocken' },
    umleitung: { name: 'Umleitung', kurz: 'Jemand anderes trinkt', lang: 'Schick deine Strafe komplett an eine Person deiner Wahl.', knopf: 'Umleiten' },
    kumpel: { name: 'Mitgehangen', kurz: 'Jemand trinkt mit', lang: 'Du trinkst, aber nicht allein: Eine Person deiner Wahl trinkt genauso viel mit.', knopf: 'Mitziehen' },
    banane: { name: 'Bananenschale', kurz: '4 Felder zurück', lang: 'Wirf sie jemandem vor die Füße. Die Person rutscht 4 Felder zurück.', knopf: 'Werfen' },
    klaue: { name: 'Lange Finger', kurz: 'Klau ein Item', lang: 'Klau jemandem ein zufälliges Item. Ist die Tasche leer, nimmst du 2 Striche.', knopf: 'Klauen' },
    doppel: { name: 'Doppelwürfel', kurz: 'Zwei Würfel', lang: 'Bei deinem nächsten Wurf würfelst du mit zwei weißen Würfeln.', knopf: 'Einsetzen' }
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
