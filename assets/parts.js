// The part keys are shared by both resolutions and existing URLs.
const towers = 'Towers and chapels';
const domes = 'Domes and spires';
const crosses = 'Crosses and finials';
const galleries = 'Galleries and porches';
const parts = {
  'zoccolo': [galleries, 'Plinth', 'The footprint of the cathedral at ground level.'],
  'portico-nord': [galleries, 'North porch', 'The covered stairs, pavilions and arches on the west front.'],
  'portico-sud': [galleries, 'South porch', 'The covered stairs, pavilions and arches on the west front.'],
  'galleria': [galleries, 'Outer gallery', 'The arcades and roofs that connect the nine churches.'],
  'raccordo': [galleries, 'East passage', 'The low building between the gallery and the bell tower.'],
  'giovanni': [towers, 'St. John the Blessed', 'The lower southeast chapel with its apse and pilasters.'],
  'torre-centrale': [towers, 'Church of the Intercession', 'The central tower with tiers of ornamental arches.'],
  'cuspide-centrale': [domes, 'Central spire', 'Eight flat roof faces with wrapped ridges, studs and rings below the lantern.'],
  'lanterna': [domes, 'Lantern and gold dome', 'The windowed lantern and small dome that crown the central church.'],
  'croce-centrale': [crosses, 'Central cross', 'The finial of the tallest tower.'],
  'campanile': [towers, 'Bell tower', 'A square base with an icon on the south wall and two bells in the octagonal belfry.'],
  'cuspide-campanile': [domes, 'Bell tower spire', 'Three tiers of dormers rise to the small dome.'],
  'croce-campanile': [crosses, 'Bell tower cross', 'The finial at the southeast corner of the cathedral.'],
  'basilio': [towers, 'St. Basil the Blessed', 'The lower northeast chapel with its own drum.'],
  'cupola-basilio': [domes, 'St. Basil’s dome', 'Spiral ribs and rows of small pyramids on the northeast chapel.'],
  'croce-basilio': [crosses, 'St. Basil’s cross', 'The finial of the lower chapel.']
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
  const size = key.includes('-') ? 'smaller' : 'larger';
  parts['torre-' + key] = [towers, name, 'The ' + size + ' church on the ' + side.toLowerCase() + ' side, with its drum and cornices.'];
  parts['cupola-' + key] = [domes, side + ' dome', pattern + ' · ' + name + '.'];
  parts['croce-' + key] = [crosses, side + ' cross', 'The finial above the church of ' + name + '.'];
}

export function englishPart(meta) {
  const [group, title, detail] = parts[meta.key];
  return { ...meta, group, title, detail };
}
