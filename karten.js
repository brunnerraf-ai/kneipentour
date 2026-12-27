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
      'Steh 30 Sekunden auf einem Bein. Die anderen dürfen dich zum Lachen bringen.',
      'Mach der Person rechts von dir drei ehrliche Komplimente.',
      'Tanz 20 Sekunden ohne Musik.'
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
    alle: [
      'die heute schon auf dem Handy gescrollt haben, statt zuzuhören', 'die Geschwister haben', 'die schon mal in der Bahn eingeschlafen sind',
      'die weniger als 20 % Akku haben', 'die etwas Schwarzes tragen', 'die schon mal den falschen Leuten geschrieben haben',
      'die Mädchen sind', 'die Jungs sind', 'die in einer Beziehung sind', 'die Single sind',
      'die schon mal aus einem Club geflogen sind', 'die heute noch kein Wasser getrunken haben'
    ],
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
  const ART = {
    mut: { name: 'Mutprobe', kurz: 'Machen oder trinken' },
    eher: { name: 'Wer würde eher …', kurz: 'Abstimmen, die meisten Stimmen trinken' },
    kategorie: { name: 'Kategorie', kurz: 'Reihum nennen, 10 Sekunden Zeit' },
    alle: { name: 'Alle, die …', kurz: 'Wen es trifft, der trinkt' },
    regel: { name: 'Hausregel', kurz: 'Gilt, bis die nächste kommt' },
    joker: { name: 'Freie Wahl', kurz: 'Du suchst den Stapel aus' },
    wasserfall: { name: 'Wasserfall', kurz: 'Alle trinken los. Aufhören darf man erst, wenn die Person davor aufhört. Nach 10 Sekunden ist für alle Schluss.' },
    becher: { name: 'Becherwurf', kurz: 'Ball einmal auf dem Tisch aufkommen lassen und in den Becher treffen. Alle gleichzeitig. Wer als Letztes trifft, trinkt.' },
    ereignis: { name: 'Unterwegs', kurz: 'Irgendwas passiert immer' },
    wasser: { name: 'Wasserrunde', kurz: 'Alle trinken ein paar große Schlucke Wasser. Zählt für jeden, keine Ausreden.' }
  };
  const api = { K, ART };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Karten = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
