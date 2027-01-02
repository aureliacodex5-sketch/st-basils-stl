// The part keys are shared by both resolutions and existing URLs.
const towers = STLlang.text("Towers and chapels","Torri e cappelle");
const domes = STLlang.text("Domes and spires","Cupole e cuspidi");
const crosses = STLlang.text("Crosses and finials","Croci e coronamenti");
const galleries = STLlang.text("Galleries and porches","Gallerie e portici");
const parts = {
  'zoccolo': [galleries, STLlang.text("Plinth","Basamento"), STLlang.text("The footprint of the cathedral at ground level.","L’ingombro della cattedrale al livello del suolo.")],
  'portico-nord': [galleries, STLlang.text("North porch","Portico nord"), STLlang.text("The covered stairs, pavilions and arches on the west front.","Scale coperte, padiglioni e archi della facciata ovest.")],
  'portico-sud': [galleries, STLlang.text("South porch","Portico sud"), STLlang.text("The covered stairs, pavilions and arches on the west front.","Scale coperte, padiglioni e archi della facciata ovest.")],
  'galleria': [galleries, STLlang.text("Outer gallery","Galleria esterna"), STLlang.text("The arcades and roofs that connect the nine churches.","Arcate e tetti che collegano le nove chiese.")],
  'raccordo': [galleries, STLlang.text("East passage","Passaggio est"), STLlang.text("The low building between the gallery and the bell tower.","Il corpo basso tra la galleria e il campanile.")],
  'giovanni': [towers, STLlang.text("St. John the Blessed","San Giovanni il Beato"), STLlang.text("The lower southeast chapel with its apse and pilasters.","La cappella inferiore a sudest con abside e lesene.")],
  'torre-centrale': [towers, STLlang.text("Church of the Intercession","Chiesa dell’Intercessione"), STLlang.text("The central tower with tiers of ornamental arches.","La torre centrale con ordini di archi ornamentali.")],
  'cuspide-centrale': [domes, STLlang.text("Central spire","Cuspide centrale"), STLlang.text("Eight flat roof faces with wrapped ridges, studs and rings below the lantern.","Otto falde piane con nastri sui costoloni, borchie e anelli sotto la lanterna.")],
  'lanterna': [domes, STLlang.text("Lantern and gold dome","Lanterna e cupola dorata"), STLlang.text("The windowed lantern and small dome that crown the central church.","La lanterna finestrata e la cupoletta che coronano la chiesa centrale.")],
  'croce-centrale': [crosses, STLlang.text("Central cross","Croce centrale"), STLlang.text("The finial of the tallest tower.","Il coronamento della torre più alta.")],
  'campanile': [towers, STLlang.text("Bell tower","Campanile"), STLlang.text("A square base with an icon on the south wall and two bells in the octagonal belfry.","Base quadrata con un’icona sulla parete sud e due campane nella cella ottagonale.")],
  'cuspide-campanile': [domes, STLlang.text("Bell tower spire","Cuspide del campanile"), STLlang.text("Three tiers of dormers rise to the small dome.","Tre ordini di abbaini salgono fino alla cupoletta.")],
  'croce-campanile': [crosses, STLlang.text("Bell tower cross","Croce del campanile"), STLlang.text("The finial at the southeast corner of the cathedral.","Il coronamento all’angolo sudest della cattedrale.")],
  'basilio': [towers, STLlang.text("St. Basil the Blessed","San Basilio il Beato"), STLlang.text("The lower northeast chapel with its own drum.","La cappella inferiore a nordest con il proprio tamburo.")],
  'cupola-basilio': [domes, STLlang.text("St. Basil’s dome","Cupola di San Basilio"), STLlang.text("Spiral ribs and rows of small pyramids on the northeast chapel.","Nervature a spirale e file di piccole piramidi sulla cappella nordest.")],
  'croce-basilio': [crosses, STLlang.text("St. Basil’s cross","Croce di San Basilio"), STLlang.text("The finial of the lower chapel.","Il coronamento della cappella inferiore.")]
};

const italianTowers = {
  "est": [
    "est",
    "Santissima Trinità",
    "Spirali verdi e avorio"
  ],
  "ovest": [
    "ovest",
    "Ingresso a Gerusalemme",
    "Scaglie rosse e verdi"
  ],
  "nord": [
    "nord",
    "Cipriano e Giustina",
    "Nervature blu e avorio"
  ],
  "sud": [
    "sud",
    "San Nicola",
    "Zigzag rossi e avorio"
  ],
  "nord-est": [
    "nordest",
    "Tre Patriarchi",
    "Fasce elicoidali blu e oro"
  ],
  "sud-est": [
    "sudest",
    "Alessandro di Svir",
    "Nervature verdi a spirale"
  ],
  "nord-ovest": [
    "nordovest",
    "Gregorio d’Armenia",
    "Reticolo verde e oro"
  ],
  "sud-ovest": [
    "sudovest",
    "Varlaam di Chutyn",
    "Rombi in rilievo"
  ]
};

for (const [key, side, name, pattern] of [
  ['est', 'East', 'Holy Trinity', 'Green and ivory spirals'],
  ['ovest', 'West', 'Entry into Jerusalem', 'Red and green scales'],
  ['nord', 'North', 'Cyprian and Justina', 'Blue and ivory ribs'],
  ['sud', 'South', 'St. Nicholas', 'Red and ivory zigzags'],
  ['nord-est', 'Northeast', 'Three Patriarchs', 'Twisted blue and gold bands'],
  ['sud-est', 'Southeast', 'Alexander of Svir', 'Twisted green ribs'],
  ['nord-ovest', 'Northwest', 'Gregory of Armenia', 'Green and gold latticework'],
  ['sud-ovest', 'Southwest', 'Barlaam of Khutyn', 'Raised diamonds']
]) {
  if (STLlang.current === 'it') {
    const [direction, title, ornament] = italianTowers[key];
    const scale = key.includes('-') ? 'minore' : 'maggiore';
    parts['torre-' + key] = [towers, title, 'La chiesa '+scale+' sul lato '+direction+', con tamburo e cornici.'];
    parts['cupola-' + key] = [domes, 'Cupola '+direction, ornament+' · '+title+'.'];
    parts['croce-' + key] = [crosses, 'Croce '+direction, 'Il coronamento della chiesa di '+title+'.'];
    continue;
  }
  const size = key.includes('-') ? 'smaller' : 'larger';
  parts['torre-' + key] = [towers, name, 'The ' + size + ' church on the ' + side.toLowerCase() + ' side, with its drum and cornices.'];
  parts['cupola-' + key] = [domes, side + ' dome', pattern + ' · ' + name + '.'];
  parts['croce-' + key] = [crosses, side + ' cross', 'The finial above the church of ' + name + '.'];
}

export function localizedPart(meta) {
  const [group, title, detail] = parts[meta.key];
  return { ...meta, group, title, detail };
}
