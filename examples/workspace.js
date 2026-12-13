'use strict';

const byId = id => document.getElementById(id);
const make = (tag, text, name) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (name) element.className = name;
  return element;
};
const svg = (tag, attrs) => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
  return element;
};
const glyphs = {
  overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  projects:'M3 5h18v14H3z M9 5v14 M15 5v14',
  settings:'M3 7h6m4 0h8M3 17h10m4 0h4M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  moon:'M20 15A9 9 0 0 1 9 4a8.7 8.7 0 1 0 11 11Z',
  add:'M12 4v16M4 12h16', close:'M6 6l12 12M6 18 18 6', check:'M4 12l5 5L20 6',
  edit:'M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5'
};
function icon(key) {
  const image = svg('svg', {class:'icon', viewBox:'0 0 24 24', 'aria-hidden':'true'});
  image.append(svg('path',{d:glyphs[key]}));
  return image;
}
document.querySelectorAll('[data-icon]').forEach(item => item.prepend(icon(item.dataset.icon)));

const stages = ['Planned', 'In progress', 'Complete'];
const tones = ['var(--chart-4-ink)', 'var(--chart-1-ink)', 'var(--success-ink)'];
const defaults = {workspace:'Northline Studio', range:30, compare:true, compact:false};
const initial = [
  ['Atlas patterns','Brand identity',0,0], ['Field notes','Editorial',0,0],
  ['Signal library','Design system',1,72], ['Lumen launch','Campaign',1,48], ['Transit maps','Illustration',1,86],
  ['Forma type kit','Typography',2,100], ['Coastline study','Research',2,100], ['Motion tests','Animation',2,100]
].map(([name,category,stage,progress],art) => ({name,category,stage,progress,art}));
const key = 'panelwake-studio-v1';
let state;
try { state = JSON.parse(sessionStorage.getItem(key)) } catch {}
state ??= {prefs:defaults, projects:initial};
let days = state.prefs.range;
function persist() {
  try {
    sessionStorage.setItem(key,JSON.stringify(state));
    byId('session').textContent = 'Sample data · Saved in this tab';
  } catch {
    byId('session').textContent = 'Sample data · Changes last until reload';
  }
}
const theme = byId('theme');
const params = new URLSearchParams(location.search);
const pages = ['overview','projects','settings'];
let page = pages.includes(params.get('page')) ? params.get('page') : 'overview';
if ([...theme.options].some(option => option.value === params.get('theme'))) theme.value = params.get('theme');
let dark = params.get('mode') !== 'light';
function urlFor(target) {
  const url = new URL(location.href);
  url.search = new URLSearchParams({theme:theme.value,page:target,mode:dark ? 'dark' : 'light'});
  return url;
}
function appearance() {
  document.body.dataset.theme = theme.value;
  document.body.classList.toggle('dark',dark);
  byId('mode').replaceChildren(icon(dark ? 'sun' : 'moon'));
  byId('mode').setAttribute('aria-label',dark ? 'Switch to light mode' : 'Switch to dark mode');
  byId('mode-name').textContent = dark ? 'Dark' : 'Light';
  byId('theme-name').textContent = theme.selectedOptions[0].text;
  document.querySelectorAll('a[data-page]').forEach(link => link.href = urlFor(link.dataset.page));
  for (const id of ['back','gallery','theme-link']) byId(id).href = '../index.html?mode=' + (dark ? 'dark' : 'light') + '#' + theme.value;
  document.title = byId('title').textContent + ' · ' + theme.selectedOptions[0].text + ' · Panelwake';
}
function syncAddress() {
  appearance();
  // Some local file viewers restrict history changes. The links still carry the chosen settings.
  try { history.replaceState(null,'',urlFor(page)) } catch {}
}
theme.onchange = syncAddress;
byId('mode').onclick = () => { dark = !dark; syncAddress() };
function navigate() {
  for (const name of pages) byId(name).hidden = name !== page;
  byId('ranges').hidden = page !== 'overview';
  byId('board-tools').hidden = page !== 'projects';
  byId('title').textContent = page[0].toUpperCase() + page.slice(1);
  document.querySelectorAll('nav a').forEach(link => {
    const active = page === link.dataset.page;
    link.dataset.state = active ? 'active' : 'inactive';
    if (active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  appearance();
}
// Navigate in place even if a file viewer blocks storage and URL rewriting.
document.querySelectorAll('a[data-page]').forEach(link => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (page === link.dataset.page) return;
    page = link.dataset.page;
    try { history.pushState(null,'',urlFor(page)) } catch {}
    navigate();
    byId('title').focus();
    window.scrollTo(0,0);
  };
});
window.onpopstate = () => location.reload();
for (const token of ['primary','chart-1','chart-2','chart-3','chart-4','chart-5']) {
  const color = make('span');
  color.style.backgroundColor = 'var(--' + token + ')';
  document.querySelector('.swatches').append(color);
}

// Daily sample history, ending today. A comparison uses the preceding interval.
const daily = Array.from({length:180}, (_,i) => Math.round(9 + i * .082 + 5*Math.cos(i*.59) + 4*Math.sin(i*1.9) + 3*Math.sin(i*.2)));
const sum = list => list.reduce((n,item) => n+item,0);
function plot() {
  const current = daily.slice(-days);
  const previous = daily.slice(-2*days,-days);
  const difference = Math.round(100*(sum(current)/sum(previous)-1));
  const show = state.prefs.compare;
  byId('total').textContent = sum(current).toLocaleString('en-US');
  byId('change').textContent = (difference>=0 ? '+' : '') + difference + '% over prior period';
  byId('change').hidden = !show;
  byId('comparison').hidden = !show;
  byId('previous').style.display = show ? '' : 'none';
  byId('chart').setAttribute('aria-label', 'Daily completed tasks, ' + Math.min(...current) + ' to ' + Math.max(...current) + ' in the last ' + days + ' days');
  const y = n => 193 - n*5;
  const line = list => 'M' + list.map((n,i) => (640*i/(days-1)).toFixed(2) + ',' + y(n)).join('L');
  byId('previous').setAttribute('d',line(previous));
  byId('current').setAttribute('d',line(current));
  byId('point').setAttribute('cx','640');
  byId('point').setAttribute('cy',y(current.at(-1)));
  byId('area').setAttribute('d',line(current) + 'L640 193H0Z');
  byId('ticks').replaceChildren(...[1,.75,.5,.25,0].map(t => {
    const date = new Date();
    date.setDate(date.getDate() - Math.round(t*(days-1)));
    return make('span', t === 0 ? 'Today' : date.toLocaleDateString('en-US',{month:'short',day:'numeric'}));
  }));
  for (const button of byId('ranges').children) {
    const on = parseInt(button.textContent) === days;
    button.dataset.state = on ? 'active' : 'inactive';
    button.setAttribute('aria-pressed',on);
  }
}
for (const button of byId('ranges').children) {
  button.onclick = () => { days = parseInt(button.textContent); plot() };
}

// Small generative prints give each project an identity across board moves.
function cover(seed) {
  const image = svg('svg',{class:'cover',viewBox:'0 0 320 100',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'});
  for (let i=0;i<20;i++) {
    const style = {fill:'none',stroke:'currentColor',opacity:.35+i*.03,'stroke-width':1.3};
    const x = (seed * 37) % 120;
    if (seed % 3 === 0) {
      image.append(svg('path',{...style,d:'M-4 '+(94-i*4)+'Q'+(x+50)+' '+(99-i*8)+' 160 50 T324 '+(8+i*4)}));
    } else if (seed % 3 === 1) {
      image.append(svg('ellipse',{...style,cx:100+x+i*2,cy:46,rx:12+i*6,ry:8+i*2.9,transform:'rotate('+(seed*30+i*3)+' 160 50)'}));
    } else {
      image.append(svg('rect',{...style,x:40+i*6,y:-65+i*4,width:125,height:130,transform:'rotate('+(x+i*1.4)+' 160 50)'}));
    }
  }
  image.append(svg('circle',{cx:55+(seed*89)%215,cy:36+(seed*13)%40,r:16,fill:'var(--chart-'+(seed%5+1)+')'}));
  return image;
}
function card(project, artwork) {
  const button = make('button',undefined,'tile');
  button.type = 'button';
  button.dataset.slot = 'card';
  button.style.setProperty('--tone','var(--chart-' + (project.art%5+1) + '-ink)');
  button.setAttribute('aria-label','Edit ' + project.name + ', ' + stages[project.stage] + ', ' + project.progress + '%');
  const label = make('span',undefined,'row');
  label.append(make('span',project.category,'category'),icon('edit'));
  const bar = make('span',undefined,'progress');
  const fill = make('span');
  fill.style.width = project.progress + '%';
  bar.append(fill);
  const progress = make('span',undefined,'row small');
  progress.append(bar,project.progress + '%');
  if (artwork) button.append(cover(project.art));
  button.append(label,make('strong',project.name),progress);
  button.onclick = () => edit(project);
  return button;
}
function renderProjects() {
  const query = byId('search').value.trim().toLowerCase();
  const projects = state.projects;
  const all = projects.length;
  const selected = projects.filter(p => (p.name + ' ' + p.category).toLowerCase().includes(query));
  byId('project-count').textContent = all + (all === 1 ? ' project' : ' projects');
  byId('completion').textContent = projects.filter(p => p.stage === 2).length + ' of ' + all + ' complete';
  byId('matches').textContent = query ? selected.length + ' matching projects' : '';
  byId('board').replaceChildren();
  byId('summary').replaceChildren();
  byId('distribution').replaceChildren();
  const active = projects.filter(p => p.stage === 1);
  byId('active').replaceChildren(...active.map(p => card(p,false)));
  if (!active.length) byId('active').append(make('p','No projects in progress.','empty small'));
  stages.forEach((name,i) => {
    const count = projects.filter(p => p.stage === i).length;
    const matches = selected.filter(p => p.stage === i);
    const lane = make('section');
    lane.style.setProperty('--tone',tones[i]);
    const title = make('h2',name,'stage');
    title.append(make('span',matches.length,'count'));
    lane.append(title,...matches.map(p => card(p,true)));
    if (!matches.length) lane.append(make('p',query ? 'No matches' : 'No projects','small empty'));
    byId('board').append(lane);
    const stat = make('span',count + ' ' + name.toLowerCase());
    stat.style.setProperty('--tone',tones[i]);
    byId('summary').append(stat);
    if (count) {
      const chunk = make('span');
      chunk.style.backgroundColor = tones[i];
      chunk.style.flex = count;
      byId('distribution').append(chunk);
    }
  });
}
byId('search').oninput = renderProjects;

const editor = byId('editor');
const project = byId('project');
const fields = project.elements;
let editing;
function syncProgress() {
  const active = fields.stage.selectedIndex === 1;
  fields.progress.disabled = !active;
  if (!active) fields.progress.value = fields.stage.selectedIndex === 2 ? 100 : 0;
  else fields.progress.value = Math.min(99,Number(fields.progress.value));
  fields.progress.max = active ? '99' : '100';
}
function edit(item) {
  editing = item;
  fields.namedItem('name').value = item?.name ?? '';
  fields.category.value = item?.category ?? '';
  fields.stage.selectedIndex = item?.stage ?? 0;
  fields.progress.value = item?.progress ?? 0;
  syncProgress();
  byId('dialog-title').textContent = item ? 'Edit project' : 'New project';
  byId('delete').hidden = !item;
  byId('delete').textContent = 'Remove';
  editor.showModal();
  fields.namedItem('name').focus();
}
function finishEdit() {
  editor.close();
  persist();
  byId('search').value = '';
  renderProjects();
  (page === 'projects' ? byId('new-project') : byId('title')).focus({preventScroll:true});
}
byId('new-project').onclick = () => edit(null);
byId('cancel').onclick = () => editor.close();
fields.stage.onchange = syncProgress;
byId('delete').onclick = event => {
  if (event.target.textContent === 'Remove') {
    event.target.textContent = 'Confirm removal';
    return;
  }
  state.projects = state.projects.filter(item => item !== editing);
  finishEdit();
};
project.onsubmit = event => {
  event.preventDefault();
  const record = editing || {art:state.projects.length};
  Object.assign(record,{
    name:fields.namedItem('name').value.trim(),
    category:fields.category.value.trim(),
    stage:fields.stage.selectedIndex,
    progress:Number(fields.progress.value)
  });
  if (!editing) state.projects.unshift(record);
  finishEdit();
};

const preferences = byId('preferences');
function fillSettings(prefs) {
  const controls = preferences.elements;
  controls.workspace.value = prefs.workspace;
  controls.range.value = prefs.range;
  controls.compare.checked = prefs.compare;
  controls.compact.checked = prefs.compact;
}
function applySettings() {
  byId('workspace').textContent = state.prefs.workspace;
  document.body.classList.toggle('compact',state.prefs.compact);
  days = state.prefs.range;
  plot();
}
byId('restore').onclick = () => {
  fillSettings(defaults);
  byId('saved').textContent = 'Defaults restored. Save to apply.';
};
preferences.oninput = () => { byId('saved').textContent = '' };
preferences.onsubmit = event => {
  event.preventDefault();
  const controls = preferences.elements;
  state.prefs = {
    workspace:controls.workspace.value.trim(),
    range:Number(controls.range.value),
    compare:controls.compare.checked,
    compact:controls.compact.checked
  };
  applySettings();
  persist();
  byId('saved').textContent = 'Changes saved';
};
fillSettings(state.prefs);
applySettings();
renderProjects();
navigate();
persist();
