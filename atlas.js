const atlasFiles = {
  address: {
    pin:[38,29], item:'The reader’s envelope', prop:'An envelope marked 221B, folded to fit a coat pocket.',
    story:'Someone has written the address from memory. Standing beneath the fanlight, she turns the envelope over and checks the four marks again.',
    title:'A Scandal in Bohemia', shelf:'Harry Ransom Center · Sherlock Holmes and Sherlockiana',
    url:'https://hrc.contentdm.oclc.org/digital/collection/p15878coll8/id/99/',
    catalogue:'The surviving manuscript changes hands midway through the story. The Ransom Center identifies Doyle’s writing at the beginning and end, and an unidentified secretary’s hand in between.',
    reading:'Compare the letter shapes at the opening with a page midway through the manuscript. What can handwriting tell you about how this story was made?',
    detail:'Gold fanlight lettering', sign:'Look above the door for 221B.', point:[0,.8,.16], radius:.115,
    reward:'The four gold characters sit inside the fanlight. In the photograph a fan has arrived at an address first encountered on a page.'
  },
  detective: {
    pin:[57,43], item:'The pocket magnifier', prop:'A brass-rimmed lens with a ridged grip, small enough to carry on a walk.',
    story:'The visitor opens a case and lifts the lens. In the shop glass a second street appears over the objects. For a moment she cannot tell which side she is looking at.',
    title:'The Hound of the Baskervilles', shelf:'Harry Ransom Center · Sherlock Holmes and Sherlockiana',
    url:'https://hrc.contentdm.oclc.org/digital/collection/p15878coll8/id/385/',
    catalogue:'The Ransom Center preserves a single manuscript leaf from the novel. Its catalogue presents the sheet as an individual object, allowing a reader to examine the scale and spacing of the writing.',
    reading:'Start with the whole sheet, then look closely at one line. What disappears from view when you magnify a detail?',
    detail:'Turned grip of the magnifier', sign:'Follow the brass rim down to the ridges on the handle.', point:[.22,-.23,0], radius:.105,
    reward:'Close up, bands of particles trace the ridges of the grip. The object has a detail for the hand as well as a lens for the eye.'
  },
  street: {
    pin:[66,74], item:'The platform ticket', prop:'A paper keepsake imagined for a passenger arriving at Baker Street.',
    story:'The train has gone. A passenger slips a ticket between the pages of a book. The name above the platform is the one printed on the page.',
    title:'The Adventure of the Missing Three-Quarter', shelf:'British Library · Add MS 50065',
    url:'https://searcharchives.bl.uk/catalog/032-002083285',
    catalogue:'The British Library records a handwritten copy with corrections, some in pencil. It describes small differences between the manuscript and the story printed in The Strand Magazine in 1904.',
    reading:'A change in pencil can survive beside the ink. Imagine which of those traces a reader would lose when the story went into print.',
    detail:'Lettering on the name band', sign:'Aim at the middle of the station name.', point:[0,.08,.20], radius:.13,
    reward:'The pale letters sit on a horizontal band in front of the red ring. A passenger can read the station name before seeing the whole sign.'
  }
};

function atlasPlate(){
  // An interpretive district plan. The two museum stops are separated for play.
  const parcels=[];
  let seed=221;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let row=-1;row<11;row++)for(let col=-1;col<12;col++){
    const x=col*80+10,y=row*55+9,w=61+7*random(),h=36+6*random();
    parcels.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#engrave)" stroke="#868575" stroke-width=".9"/>');
    for(let z=11;z<w-4;z+=13)parcels.push('<path d="M'+(x+z)+' '+y+'v'+h+'" stroke="#8e8b77" stroke-width=".65"/>');
    parcels.push('<rect x="'+(x+10)+'" y="'+(y+11)+'" width="'+(w-20)+'" height="'+(h-22)+'" fill="#e7e2ce" stroke="#9c9781" stroke-width=".8"/>');
  }
  return '<svg class="district-plan" viewBox="0 0 800 510" aria-hidden="true"><defs><pattern id="engrave" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#d3cfb9"/><path d="M-1 1L1 -1M0 4L4 0M3 5L5 3" stroke="#a8a895" stroke-width=".65"/></pattern><pattern id="landgrid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0H0V42" fill="none" stroke="#70674e" opacity=".17"/></pattern></defs><rect width="800" height="510" fill="#f0e9d6"/><g transform="rotate(-12 400 255)">'+parcels.join('')+'</g><path d="M505 0H800V130Q680 159 625 106T505 0" fill="#b9c0a6" stroke="#7f8972" stroke-width="3"/><g fill="none" stroke="#8e8974" stroke-width="28"><path id="major-roads" d="M265 -30L424 548M-30 435L840 305"/></g><use href="#major-roads" fill="none" stroke="#f5edd5" stroke-width="24"/><path d="M319 153L341 230L380 368L530 346" fill="none" stroke="#8b3328" stroke-width="3" stroke-dasharray="4 6"/><path d="M456 219L341 230" fill="none" stroke="#8b3328" stroke-width="2" stroke-dasharray="3 5"/><rect width="800" height="510" fill="url(#landgrid)"/><g fill="#535542" text-anchor="middle" font-family="Georgia,serif"><text x="680" y="54" font-size="18" font-style="italic">Regent’s Park</text><text x="186" y="302" font-size="25" letter-spacing="5" transform="rotate(-12 186 302)">MARYLEBONE</text><text x="347" y="286" font-size="13" transform="rotate(75 347 286)">BAKER STREET</text><text x="221" y="400" font-size="15" letter-spacing="2" transform="rotate(-8 221 400)">MARYLEBONE ROAD</text></g><g transform="translate(735 435)" stroke="#414837" fill="#414837"><path d="M0 -23L7 10L0 5L-7 10Z"/><text x="-5" y="-29" stroke="none" font-family="Georgia" font-size="15">N</text></g></svg>';
}
function atlas(selected){
  const e=exhibits.find(x=>x.id===selected);
  const pins=exhibits.map(x=>{const a=atlasFiles[x.id];return '<a class="atlas-pin" aria-label="'+x.place+'" aria-current="'+(e===x?'location':'false')+'" href="#map/'+x.id+'" style="left:'+a.pin[0]+'%;top:'+a.pin[1]+'%"><b>'+x.number+'</b><span>'+x.place+'</span></a>';}).join('');
  main.innerHTML='<div class="shell inner atlas"><div class="eyeline dark"><b></b> MARYLEBONE / FIELD ATLAS</div><h1 class="page-title">The Baker Street map</h1><p class="intro">Pick a pin to open its story, collect an object and follow the trail into the manuscripts.</p><div class="atlas-grid"><div><figure class="map-sheet"><div class="map-edge"><span>BAKER STREET &amp; VICINITY</span><span>NW1</span></div><div class="map-ground">'+atlasPlate()+pins+'</div><figcaption>Investigation route · Schematic, not to scale</figcaption></figure><details class="overview"><summary>Unfold the London reference map</summary><img src="'+photo('london-overview')+'" alt="Project reference showing a detective silhouette over a monochrome map of London."></details></div><section id="dossier" class="dossier"></section></div></div>';
  const box=$('dossier');
  const readingRoom=document.createElement('details');
  readingRoom.className='reading-room';
  readingRoom.innerHTML=`<summary><img src="${photo('valley-manuscript')}" alt=""><span><small>MANUSCRIPT READING ROOM</small><strong>The Valley of Fear</strong><span>Examine Doyle’s handwritten pages</span></span></summary>
    <div class="reading-body"><p>Follow the slant of the ink down one page. These sheets from Doyle’s 1913 manuscript were used to set the story in type for its magazine serial.</p>
    <button type="button" class="light" aria-pressed="false">Enlarge manuscript</button>
    <div class="folio-window" tabindex="0" aria-label="Manuscript photograph. Scroll to inspect when enlarged."><img src="${photo('valley-manuscript')}" alt="Overlapping handwritten pages from The Valley of Fear, with a title, crossed-out words and corrections in ink."></div>
    <p class="credit">Stuart and Mimi Rose Collection, item 4C · Folger Shakespeare Library. Image converted to WebP. <a href="https://www.folger.edu/explore/the-stuart-and-mimi-rose-collection/arthur-conan-doyle/" target="_blank" rel="noopener">View the original exhibit</a> · <a href="https://www.folger.edu/copyright-policy/" target="_blank" rel="noopener">Image terms</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p></div>`;
  box.parentElement.after(readingRoom);
  const enlarge=readingRoom.querySelector('button'),folio=readingRoom.querySelector('.folio-window');
  enlarge.onclick=()=>{const zoomed=folio.classList.toggle('enlarged');enlarge.setAttribute('aria-pressed',String(zoomed));enlarge.textContent=zoomed?'Fit whole page':'Enlarge manuscript';if(zoomed)folio.focus({preventScroll:true});};
  if(!e){
    box.innerHTML='<img class="case-study" src="'+photo('object-case')+'" alt="Illustrated collection of museum objects and display cases."><div class="dossier-body"><div class="meta red">Field index</div><h2>Three stops, one street</h2>'+exhibits.map(x=>'<a class="stop-index" href="#map/'+x.id+'"><small>'+x.number+'</small>'+x.place+'</a>').join('')+'</div>';return;
  }
  const d=atlasFiles[e.id];
  box.innerHTML='<div class="dossier-body"><div class="meta red">FIELD DOSSIER / '+e.number+'</div><h2>'+e.place+'</h2><blockquote>'+d.story+'</blockquote><div class="inventory"><img src="'+photo('object-case')+'" alt="Reference drawing of display cases from the object collection"><div><small>STORY OBJECT</small><h3>'+d.item+'</h3><p>'+d.prop+'</p><button id="take-object" class="textlink"></button></div></div><details class="manuscript"><summary>Manuscript file · '+d.title+'</summary><p class="meta">'+d.shelf+'</p><p>'+d.catalogue+'</p><p><i>'+d.reading+'</i></p><a href="'+d.url+'" target="_blank" rel="noopener">Open the collection record</a></details><div class="dossier-actions"><a class="primary" href="#area/'+e.id+'">Investigate photograph</a><button id="atlas-model" class="textlink">Open 3D / AR</button></div></div>';
  const take=$('take-object');function label(){take.textContent=objects.has(e.id)?'Filed in casebook':'Collect object';take.disabled=objects.has(e.id);}
  take.onclick=()=>{objects.add(e.id);save();label();};label();
  $('atlas-model').onclick=()=>openViewer(e,filed.has(e.id));
  const sketch=document.createElement('canvas');sketch.width=216;sketch.height=228;
  sketch.setAttribute('role','img');sketch.setAttribute('aria-label',d.prop);
  box.querySelector('.inventory img').replaceWith(sketch);drawInventory(sketch,e.id);
  const back=document.createElement('a');back.className='return-map';back.href='#map';back.textContent='Return to the map';box.querySelector('.dossier-body').append(back);
}
function drawInventory(canvas,id){
  const g=canvas.getContext('2d');
  g.fillStyle='#ded2b7';g.fillRect(0,0,216,228);g.translate(108,114);
  g.rotate(id==='detective'?-.1:-.12);g.strokeStyle='#463d2c';g.lineWidth=2;
  if(id==='street'){
    g.fillStyle='#c7ab7c';g.fillRect(-85,-42,170,84);g.strokeRect(-85,-42,170,84);
    g.setLineDash([3,4]);g.beginPath();g.moveTo(55,-41);g.lineTo(55,41);g.stroke();g.setLineDash([]);
    g.fillStyle='#5f372a';g.textAlign='center';g.font='bold 20px Georgia';g.fillText('BAKER ST.',-14,2);
    g.font='11px monospace';g.fillText('PLATFORM',-14,24);g.fillRect(-65,-21,102,2);return;
  }
  if(id==='address'){
    g.fillStyle='#f3e8d0';g.fillRect(-85,-44,170,88);g.strokeRect(-85,-44,170,88);
    for(const [x,y,,r,green] of storyProp('address')){
      g.fillStyle=r>.99?'#624e31':green<.5?'#953d2e':'#5e5746';g.fillRect(x*195,-y*195,1.8,1.8);
    }
    return;
  }
  for(const [x,y,z,r,green] of exhibitCloud('detective')){
    g.fillStyle=green>.69&&r<.72?'#85958a':r>.73?'#7e6439':'#373b35';
    g.fillRect(x*89-2,-y*89+4-z*13,1.75,1.75);
  }
}
function fieldCollection(){
 return '<section class="field-collection"><h2>Field collection</h2>'+exhibits.map(e=>{const d=atlasFiles[e.id];return '<div><a href="#map/'+e.id+'">'+e.place+'</a><p>'+(objects.has(e.id)?'Collected · '+d.item:'Object awaiting collection')+'</p><p>'+(scanned.has(e.id)?'Scanned · '+d.detail+'. '+d.reward:'Lens detail undiscovered')+'</p></div>';}).join('')+'</section>';
}
