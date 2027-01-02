// The games, in order. Each one is a slide at the top of the home page and has a page of its own.
// Image: img/<photo>.webp, wide 16:9. pos is the part to keep in view when a screen crops it. side: 'right' puts the name on the right, clear of what is in the photo. more: a second photo for its page.
window.GAMES = [
  { id: 'brake-late', photo: 'x-driver', pos: '23% 40%', name: 'Brake Late', kind: 'Racing', status: 'Coming soon', side: 'right',
    line: 'Night. Rain. Whoever brakes last wins.', alt: 'Racing driver in a yellow Super Excited helmet, strapped in at night in the rain',
    more: { photo: 'x-car', alt: 'Black and yellow Super Excited race car throwing sparks through a wet corner' } },
  { id: 'pull-later', photo: 'x-skydiver', pos: '88% 30%', name: 'Pull Later', kind: 'Skydiving', status: 'Coming soon',
    line: 'The longer you fall, the more you score.', alt: 'Skydiver in a Super Excited helmet screaming in freefall above the clouds' },
  { id: 'skip-gravity', photo: 'x-skateboarder', pos: '62% 0%', name: 'Skip Gravity', kind: 'Skateboarding', status: 'Coming soon',
    line: 'One bowl. No ceiling.', alt: 'Skateboarder high over a concrete bowl on a Super Excited deck' },
  { id: 'wake-the-mountain', photo: 'x-snowboarder', pos: '55% 30%', name: 'Wake the Mountain', kind: 'Snowboarding', status: 'Coming soon',
    line: 'You start the avalanche. Then you outrun it.', alt: 'Snowboarder off an alpine cornice, Super Excited across the board' },
  { id: 'eat-sand', photo: 'x-motocross', pos: '50% 50%', name: 'Eat Sand', kind: 'Motocross', status: 'Coming soon',
    line: 'Big dunes. Bigger mistakes.', alt: 'Motocross rider laid out over a desert dune on a Super Excited bike' },
];

// The swag. Order here is order on the page. Image: img/<photo>.webp
window.SWAG = [
  { id: 'race-jacket', photo: 's-jacket', name: 'Race Jacket', color: 'Black leather',        status: 'Coming soon' },
  { id: 'hoodie',      photo: 's-hoodie', name: 'Hoodie',      color: 'Washed black',         status: 'Coming soon' },
  { id: 'tour-tee',    photo: 's-tee',    name: 'Tour Tee',    color: 'Faded black',          status: 'Coming soon' },
  { id: 'moto-jersey', photo: 's-jersey', name: 'Moto Jersey', color: 'Yellow and black',     status: 'Coming soon' },
  { id: 'deck',        photo: 's-deck',   name: 'Deck',        color: 'Yellow, black flames', status: 'Coming soon' },
  { id: 'work-pants',  photo: 's-pants',  name: 'Work Pants',  color: 'Black, yellow stitch', status: 'Coming soon' },
  { id: 'skate-shoe',  photo: 's-shoe',   name: 'Skate Shoe',  color: 'Black, yellow sole',   status: 'Coming soon' },
  { id: 'camp-cap',    photo: 's-cap',    name: 'Camp Cap',    color: 'Yellow',               status: 'Coming soon' },
];
