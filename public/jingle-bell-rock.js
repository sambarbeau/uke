// The attached chart gives the frets and chord placements. Playback uses a
// three-bar swung intro and a four-downstroke practice accompaniment.
const long = 2/3, short = 1/3;
const verse = 'C Cmaj7 | C6 Cmaj7 | C6 Cmaj7 | Dm G7 | Dm G7 | Dm G7';
const opening = ['', 'Jingle bell, ', 'jingle bell, ', 'jingle bell ', 'rock'];

export const jingleBellRock = {
  id:'jingle-bell-rock', title:'Jingle Bell Rock', credit:'Bobby Helms · in C',
  key:'C', meter:[4,4], bpm:104,
  pattern:{beats:4, counts:['1','2','3','4'], strokes:'DDDD', accents:[1,3],
    tip:'For the verses and chorus, strum down on each beat. Lean on 2 and 4. A lone ↓ means strum once and let it ring.'},
  chordGuide:'C6 is all four strings open. For C → Cmaj7 → C6 → Cmaj7, move along the A string from fret 3 to 2 to open, then back to 2. Tap a shape for its fingering.',
  chordTips:{
    C:'Put your ring finger on fret 3 of the A string. Leave the other three strings open.',
    Cmaj7:'CM7 on the sheet means C major seventh. Put your middle finger on fret 2 of A. Lift it for C6.',
    C6:'Strum all four strings open. They give you G, C, E and A, all four notes of C6. For Cmaj7, put your middle finger back on fret 2 of A.',
    Dm:'D minor. Index on fret 1 of E. At fret 2, put middle on G and ring on C. Let A ring open.',
    G7:'G seventh. Keep your index on fret 1 of E as you leave Dm. Put middle on C and ring on A, both at fret 2.',
    D7:'D seventh. Lay your index across G, C and E at fret 2. Add your middle finger on fret 3 of A.',
    'G+':'G+ means G augmented. Put your index on fret 2 of A. At fret 3, put middle on C and ring on E. The intro ends on those same three fretted notes.',
    C7:'C dominant seventh. Put your index on fret 1 of A. Compare it with Cmaj7, one fret higher on that string.',
    F:'Middle finger on fret 2 of G, index on fret 1 of E. Keep C and A open.',
    Fm:'F minor. At fret 1, put index on G and middle on E. Reach your ring finger to fret 3 of A. Leave C open.',
    D:'Lay your index across G, C and E at fret 2. Leave A open. Add fret 3 on A to turn this into D7.',
    A:'Middle finger on fret 2 of G, index on fret 1 of C. Leave E and A open.',
  },
  parts:[
    {label:'Picked intro', tip:'Pick the stacked numbers together. Keep the pair together through the slides at frets 5 and 3. The last grip adds the C string.',
      // Each attack gives its duration in beats and its frets, from A down to C.
      tab:[
        [[long,[7,8]],[short,[7,8]],[1,[7,8]], [long,[7,7]],[short,[7,7]],[1,[7,7]]],
        [[long,[7,8]],[short,[10,8]],[long,[3,3]],[short,[5,5]],
         [long,[5,5]],[short,[5,5],'up'],[long,[3,3],'down'],[short,[0,0]]],
        [[4,[2,3,3]]],
      ]},
    // Each lyric row starts with any words before the first chord, followed
    // by one phrase per printed chord. Keep split syllables joined on screen.
    {label:'Verse 1', lines:[0,2,4,6], music:verse+' | D7 | G+',
      phrases:[opening, ['', 'Jingle bell ', 'swing and ', 'jingle bells ', 'ring'],
        ['', 'Snowin’ and ', 'blowin’ up ', 'bushels of ', 'fun'], ['', 'Now the jingle hop ', 'has begun']]},
    {label:'Verse 2', lines:[0,2,4,6], music:verse+' | D7 G7 | C C7',
      phrases:[opening, ['', 'Jingle bells ', 'chime in ', 'jingle bell ', 'time'],
        ['', 'Dancin’ and ', 'prancin’ in ', 'Jingle Bell ', 'Square'], ['', 'In the ', 'frosty ', 'air', '']]},
    {label:'Chorus', lines:[0,2,4,6], music:'F | Fm | C | C7 | D | D7 | G7! | G+!',
      phrases:[['What a ', 'bright time, it’s the ', 'right time'], ['To ', 'rock the night a', 'way'],
        ['Jingle ', 'bell time, is a ', 'swell time'], ['', 'To go gliding on a ', 'one horse sleigh']]},
    {label:'Final verse', lines:[0,2,4,6], music:'C Cmaj7 | C6 Cmaj7 | C6 Cmaj7 | A | F | Fm | D7 G7 | C!',
      phrases:[['', 'Giddy up, ', 'jingle horse, ', 'pick up your ', 'feet'], ['', 'Jingle a', 'round the ', 'clock'],
        ['', 'Mix and mingle in a ', 'jinglin’ beat'], ['', 'That’s the ', 'jingle bell ', 'rock']]},
  ],
};
