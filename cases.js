const exhibits = [
  {
    id:'address', number:'01', clue:'The address', place:'221B doorway', title:'The borrowed address',
    image:'doorway', alt:'A brick façade with flower boxes and a numbered fanlight above the entrance.',
    card:'Look up above the museum door.', photo:'IMG_5912 · Museum entrance', model:'The 221B door',
    intro:'A number from a book turns up on a real building. Examine the entrance to find the detail that connects the two.',
    prompt:'Find the address in the street photograph.', hint:'Lower your gaze from the flower boxes to the glass above the door.',
    points:[[24,28,'Upper window'],[76,57,'Flower box'],[62,89,'Numbered fanlight']], target:2,
    observed:'Gold lettering spells out 221B in the fanlight. The photograph records a real sign bearing a literary address.',
    question:'What can this photograph establish?', answers:['Holmes rented this building.','The museum uses the address from the stories.','The novelist lived above this door.'], correct:1,
    redirect:'A photograph can document the lettering. Think about who gave that lettering its meaning.',
    fragment:'A visitor tilts their head. Three numerals and a letter shine above the threshold.',
    shots:[
      ['The threshold','At the last step, a reader stops with one hand in her coat pocket.'],
      ['The fanlight','She tilts her head. Three numbers and a letter catch the morning light.'],
      ['The envelope','She takes out an envelope. On the front, in her own handwriting, is the same address.']
    ],
    storyTitle:'A reader on the doorstep', story:'The visitor has never walked this street, yet the number feels like an introduction. They take out a phone, step back, and leave room for the next reader to do the same.',
    note:'Arthur Conan Doyle gave Holmes a fictional home at 221B. The museum uses the address to recreate the world of the stories. The sign brings a literary memory into a street photograph.',
    source:'Physical Objects Collection · IMG_5912 / History & Heritage', evidence:'The gold 221B lettering'
  },
  {
    id:'detective', number:'02', clue:'The detective', place:'Museum window', title:'The second glance',
    image:'window',alt:'A glass display window with small objects on shelves and reflections of the street opposite.',
    card:'Read the two layers of a shop window.', photo:'IMG_5895 · Display window', model:'The pocket magnifier',
    intro:'Look at the glass as well as the objects behind it. A second image occupies the display.',
    prompt:'Find the buildings reflected in the glass.', hint:'Look at the upper panes, above the shelf of objects.',
    points:[[62,22,'Upper window reflection'],[21,76,'Lower shelf'],[83,83,'Window frame']],target:0,
    observed:'The upper panes catch the façades opposite. The objects and the present-day street occupy the same photograph.',
    question:'Which pair of details belongs in your field note?', answers:['A train number and platform clock.','A signature and a date inside a book.','A display behind the glass and a street reflected on it.'],correct:2,
    redirect:'Follow both layers of the window: the objects behind it and the street reflected in it.',
    fragment:'Someone raises a magnifier to a pane of glass. The first thing that grows larger is their own reflection.',
    shots:[
      ['The lens','A visitor cups her hands against the window. A small brass rim comes into focus.'],
      ['A reflection','Two rows of lit windows glide across the glass. She holds still.'],
      ['The passing bus','She turns just in time to see a red bus round the corner behind her.']
    ],
    storyTitle:'A witness in the window',story:'A visitor leans closer to name an object. A bus passes behind them and slides across the glass. For a moment the reader, the display and the city share one frame.',
    note:'The field photograph records a display and the street around it. The magnifier draws on the project’s detective-symbol experiments. It is an interpretive model.',
    source:'Physical Objects Collection · IMG_5895 / Drawing Collection / symbol experiments', evidence:'The street in the glass'
  },
  {
    id:'street', number:'03', clue:'The street', place:'Baker Street station',title:'Beneath the fiction',
    image:'station',alt:'Red station tiles surrounding the Baker Street roundel and the dark band carrying its name.',
    card:'Trace a name on the Underground.',photo:'IMG_5894 · Underground platform',model:'The station roundel',
    intro:'A red ring appears in the platform photograph and again in the field drawing. Track the detail a passenger reads to find their stop.',
    prompt:'Locate the name that runs across the roundel.',hint:'Look for the dark bar crossing the red circle.',
    points:[[17,49,'Platform poster'],[55,48,'Station name band'],[91,22,'Red tile']],target:1,
    observed:'The horizontal band names Baker Street. This sign guides people through a working transport network.',
    question:'Which history does this clue document?',answers:['Baker Street station opened in 1863 as part of the Metropolitan Railway.','Holmes designed London’s first station sign.','The platform was built as a museum exhibit.'],correct:0,
    redirect:'The field notes date the station’s opening to 1863. Consider the everyday job of the sign.',
    fragment:'A passenger follows the band of letters across a red circle. A reader follows the same letters into a story.',
    shots:[
      ['The platform','A passenger looks up. Across the tracks, a red ring emerges from the haze.'],
      ['The name','BAKER STREET. A reader whispers the words just as a train rolls in.'],
      ['Two arrivals','The carriage doors part. One traveller looks for the exit. Another raises a camera.']
    ],
    storyTitle:'Two arrivals',story:'One traveller looks up to check their stop. Across the platform another frames the same sign in a photograph. The doors open, and the two travellers take different versions of Baker Street upstairs.',
    note:'The station opened in 1863 as part of the Metropolitan Railway. The photographed roundel is a contemporary observation. The project’s drawing isolates the same red ring and name band.',
    source:'Physical Objects Collection · IMG_5894 / Drawing Collection / History & Heritage',evidence:'The roundel name band'
  }
];
