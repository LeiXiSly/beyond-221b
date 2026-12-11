const $ = id => document.getElementById(id);
const main = $('main');
const storageKey = 'beyond221b-field-archive-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const validIds = new Set(exhibits.map(e => e.id));
const clean = items => new Set((Array.isArray(items) ? items : []).filter(id => validIds.has(id)));
const found = clean(saved.found), filed = clean(saved.filed);
const objects = clean(saved.objects), scanned = clean(saved.scanned);
for (const id of filed) found.add(id);
let closed = filed.size === 3 && saved.closed === true;
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({found:[...found], filed:[...filed], objects:[...objects], scanned:[...scanned], closed})); } catch {}
  $('tally').textContent = filed.size + '/3';
}
const photo = key => 'assets/' + key + '.webp';
function archive() {
  const cards = exhibits.map(e => `<a class="case-card" href="#area/${e.id}">
    <div class="card-image"><img src="${photo(e.image)}" alt="${e.alt}"><span class="tab">EX. ${e.number}</span></div>
    <div class="card-copy"><span class="meta">${e.place}</span><h3>${e.clue}</h3><p>${e.card}</p>
    <div class="card-foot"><span>${filed.has(e.id)?'Reopen case':'Investigate'}</span><span class="mini-cross" aria-hidden="true">+</span></div></div></a>`).join('');
  main.innerHTML = `<section class="hero"><div class="shell hero-grid"><div class="hero-text">
    <div class="eyeline"><b></b> BAKER STREET FIELD ARCHIVE</div><h1>Beyond<br><em>221B</em><span class="period">.</span></h1>
    <p class="deck">Where Fiction Meets Reality</p>
    <p class="lede">Follow three traces of Sherlock Holmes through the real Baker Street. Inspect the photographs, reconstruct the objects, and make your case.</p>
    <div class="hero-actions"><a class="primary" href="#map">Open field map</a><a href="#areas">Choose a clue</a></div></div>
    <figure class="hero-plate"><div class="plate-cap"><span>COLLECTION / NW1</span><span id="plate-id">PLATE A</span></div>
    <div class="plate-image"><img id="plate" src="${photo('fiction')}" alt="Black ink drawing of an imagined London, with a detective beneath street lamps."></div>
    <figcaption><div class="plate-tabs"><button data-plate="fiction" aria-pressed="true">Fiction</button><button data-plate="crossing" aria-pressed="false">Reality</button></div><span id="plate-caption">Ink study</span></figcaption></figure></div></section>
    <section id="areas" class="shell archive-section"><div class="section-head"><div><div class="meta red">FIELD INVESTIGATION</div><h2>Choose a clue</h2></div><span class="count">${filed.size} / 3 filed</span></div>
    <div class="cards">${cards}</div></section>`;
}
function area(e) {
  const didFind=found.has(e.id), didFile=filed.has(e.id);
  const points=e.points.map(([x,y,label],i)=>`<button class="pin ${didFind&&i===e.target?'identified':''}" data-pin="${i}" style="left:${x}%;top:${y}%" aria-label="Inspect ${label}">${String.fromCharCode(65+i)}</button>`).join('');
  const responses=e.answers.map((a,i)=>`<button class="answer" data-answer="${i}"><span>${String.fromCharCode(65+i)}</span>${a}</button>`).join('');
  main.innerHTML=`<div class="shell inner"><a class="back" href="#areas">All clues</a><div class="eyeline dark"><b></b>EXHIBIT ${e.number} / ${e.place}</div><h1 class="page-title">${e.title}</h1><p class="intro">${e.intro}</p>
  <div class="investigation"><div class="evidence"><div class="evidence-top meta">Primary evidence <span>${e.photo}</span></div>
  <div class="photomat"><div class="photo-wrap ${e.id}"><img src="${photo(e.image)}" alt="${e.alt}">${points}</div></div>
  <div class="exhibit-caption"><span>Field photograph</span><span>Zihan Chen</span></div></div>
  <div class="task"><div class="meta red">${didFile?'Filed':didFind?'02 / Deduce':'01 / Observe'}</div>
  <h2>${didFile?e.storyTitle:didFind?e.question:e.prompt}</h2>
  ${didFile?`<p class="story">${e.story}</p><div class="meta red">Field note</div><p>${e.note}</p><a class="textlink" href="#journal">Open casebook</a>`:didFind?`<p>${e.observed}</p><div class="answers">${responses}</div>`:`<p>Select a letter on the photograph to inspect that detail.</p><button class="textlink" id="hint">Show a hint</button>`}
  <p id="feedback" class="feedback" role="status"></p>
  <div class="reconstruct"><div class="meta">Point-cloud exhibit</div><h3>${e.model}</h3><button class="primary" id="open-model">Open 3D / AR</button></div></div></div>
  ${e.id==='street'||e.id==='detective'?`<details class="study"><summary>Examine the original field drawing</summary><figure><img src="${photo(e.id==='street'?'station-study':'cabinet-study')}" alt="${e.id==='street'?'Drawn study of the Baker Street station roundel.':'Drawn study of cases and objects from the museum.'}"><figcaption>Drawing Collection · ${e.id==='street'?'Station sign study':'Museum exhibit study'}</figcaption></figure></details>`:''}</div>`;
  $('open-model').onclick=()=>openViewer(e, didFile);
  if ($('hint')) $('hint').onclick=()=>{$('feedback').textContent=e.hint;};
  main.querySelectorAll('[data-pin]').forEach(btn=>btn.onclick=()=>{
    if (+btn.dataset.pin!==e.target) { $('feedback').textContent=e.points[+btn.dataset.pin][2]+'. '+e.hint; return; }
    if (didFind) { $('feedback').textContent=e.observed; return; }
    found.add(e.id);save();area(e);focusTask();
  });
  main.querySelectorAll('[data-answer]').forEach(btn=>btn.onclick=()=>{
    if (+btn.dataset.answer!==e.correct) { $('feedback').textContent=e.redirect;return; }
    filed.add(e.id);save();area(e);focusTask();
  });
}
function focusTask(){const h=main.querySelector('.task h2');h.tabIndex=-1;h.focus();}
function journal(){
  const records=exhibits.map(e=>`<article class="record"><span class="tab">EX. ${e.number}</span><div><div class="meta">${e.place}</div><h3>${filed.has(e.id)?e.evidence:'Unfiled evidence'}</h3>${filed.has(e.id)?`<p>${e.observed}</p>`:''}</div><a href="#area/${e.id}">${filed.has(e.id)?'Read story':'Investigate'}</a></article>`).join('');
  main.innerHTML=`<div class="shell inner narrow"><div class="eyeline dark"><b></b> INVESTIGATOR’S NOTEBOOK</div><h1 class="page-title">Your casebook</h1><p class="intro">${filed.size} of 3 observations filed. Each entry preserves the photograph, your deduction and its story.</p>${records}${fieldCollection()}
  <section class="verdict"><div class="meta">Final deduction</div><h2>${closed?'Case closed':'Who made 221B a landmark?'}</h2>${closed?`<p>A novelist supplied an address. A museum put it over a door. Visitors keep it in circulation every time they look up, photograph it or tell someone where they went.</p><p class="signed">Filed in the Baker Street archive.</p>`:filed.size<3?`<p>File all three observations to assemble your conclusion.</p>`:`<p>Choose the explanation supported by your three field notes.</p><button class="answer" data-final="0">The station was built for readers of the Holmes stories.</button><button class="answer" data-final="1">Readers, museums and everyday street life give the fictional address a public presence.</button><button class="answer" data-final="2">The photographed door proves Holmes was a historical resident.</button><p id="feedback" class="feedback" role="status"></p>`}</section></div>`;
  main.querySelectorAll('[data-final]').forEach(b=>b.onclick=()=>{if(b.dataset.final==='1'){closed=true;save();journal();const el=main.querySelector('.verdict h2');el.tabIndex=-1;el.focus();}else $('feedback').textContent='Check the kind of evidence each photograph supports, then try again.';});
}
function sources(){
  main.innerHTML=`<div class="shell inner narrow"><a class="back" href="#archive">Field archive</a><div class="eyeline dark"><b></b> COLLECTION NOTES</div><h1 class="page-title">From the field</h1><p class="intro">Zihan Chen’s Baker Street project asks how a fictional detective can shape the identity of a real London street.</p>
  <article class="source"><h2>Images and observation</h2><p>The three evidence photographs come from the project’s Physical Objects Collection. Its Drawing Collection records the station sign and museum exhibits. The archive cover pairs the original prototype’s imagined London illustration with its colour street photograph.</p></article>
  <article class="source"><h2>Interpreting the evidence</h2><p>The display-window task follows the project’s research into Martin Parr’s attention to everyday scenes. The switch between drawing and photograph develops its Peter Kennard photomontage research. The magnifier comes from the project’s repeated detective symbols.</p></article>
  <article class="source"><h2>Stories and reconstructions</h2><p>The historical notes follow the History &amp; Heritage research. Each visitor vignette is an original fictional scene written for this edition. The three point clouds are procedural interpretations of the research materials.</p>
  <p><a class="textlink" href="https://www.figma.com/design/gQPJ4L62s58vbDYsS35kDL/Untitled?node-id=1-65" target="_blank" rel="noopener">Open the research boards</a></p>
  <p><a class="textlink" href="https://www.figma.com/proto/o3uil01rXmdVJVD5UieePX/Untitled?node-id=132-63&starting-point-node-id=132%3A63" target="_blank" rel="noopener">Visit the original five-screen prototype</a></p></article></div>`;
}
function route(){
  if($('viewer').open)$('viewer').close();
  const path=location.hash.slice(1),e=exhibits.find(x=>path==='area/'+x.id);
  const mapId=exhibits.find(x=>path==='map/'+x.id)?.id, isMap=path==='map'||Boolean(mapId);
  if(e)area(e);else if(isMap)atlas(mapId);else if(path==='journal')journal();else if(path==='sources')sources();else archive();
  $('map-nav').toggleAttribute('aria-current',isMap);
  $('archive-nav').toggleAttribute('aria-current',!e && (!path||path==='archive'||path==='areas'));
  $('journal-nav').toggleAttribute('aria-current',path==='journal');
  document.title=(e?e.title:isMap?'Field map':path==='journal'?'Casebook':path==='sources'?'Research notes':'Field archive')+' · Beyond 221B';
  if(path==='areas'){const s=$('areas');s.scrollIntoView();s.tabIndex=-1;s.focus({preventScroll:true});}else{window.scrollTo(0,0);main.focus({preventScroll:true});}
  if(mapId){const d=$('dossier');d.tabIndex=-1;d.focus({preventScroll:true});if(matchMedia('(max-width:800px)').matches)d.scrollIntoView({block:'start'});}
  main.querySelectorAll('[data-plate]').forEach(b=>b.onclick=()=>{const ink=b.dataset.plate==='fiction';$('plate').src=photo(b.dataset.plate);$('plate').alt=ink?'Ink drawing of an imagined London.':'Colour street photograph of a Baker Street crossing.';$('plate-id').textContent=ink?'PLATE A':'PLATE B';$('plate-caption').textContent=ink?'Ink study':'Street photograph';main.querySelectorAll('[data-plate]').forEach(x=>x.setAttribute('aria-pressed',x===b));});
}
save();window.addEventListener('hashchange',route);route();
