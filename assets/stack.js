import { logos } from './stack-icons.js';

const aliases = {
  Microsoft:['MSFT'], Azure:['Microsoft Azure','MS Azure'], 'Google Cloud':['GCP','Google Cloud Platform'],
  AWS:['Amazon Web Services','Amazon AWS'], React:['React.js','ReactJS'], JavaScript:['JS'],
  TypeScript:['TS'], 'Node.js':['Node','NodeJS'], 'Next.js':['Next','NextJS'], Vue:['Vue.js','VueJS'],
  'C#':['C sharp'], 'C++':['cpp'], '.NET':['dotnet','.NET Core','ASP.NET'], Go:['Golang'],
  HTML:['HTML5'], CSS:['CSS3'], 'Tailwind CSS':['Tailwind'], Spring:['Spring Boot'],
  Kubernetes:['K8s'], PostgreSQL:['Postgres'], MongoDB:['Mongo'], 'VS Code':['Visual Studio Code'],
  Gemini:['Google Gemini'], Claude:['Anthropic Claude'], 'GitHub Copilot':['Copilot'],
  'Power BI':['Microsoft Power BI'], OpenAI:['ChatGPT']
};
const key = text => text.toLowerCase().replace(/[.\s_-]/g, '');
const brands = Object.keys(logos).map(name => ({
  name, terms: [name, ...(aliases[name] || [])].map(key)
}));
const names = new Map(brands.flatMap(({name, terms}) => terms.map(term => [term,name])));
const sources = new Map();

export function technologyLogo(name) {
  if (!Object.hasOwn(logos, name)) return '';
  if (!sources.has(name)) sources.set(name, 'data:image/svg+xml,' + encodeURIComponent(logos[name]));
  return `<img class="tech-logo" alt="" src="${sources.get(name)}">`;
}

function entries(value) {
  const seen = new Set();
  const result = [];
  for (const raw of value.split(',')) {
    const text = raw.trim();
    if (!text) continue;
    const name = names.get(key(text)) || text;
    if (seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    result.push(name);
  }
  return result;
}

export function cardStack(value = '') {
  return entries(value || '').slice(0,3);
}

// Complete the current fragment while typing. With an untouched saved
// profile or a previously selected chip, append without replacing anything.
function suggestions(value, typing) {
  const parts = value.split(',');
  const fragment = key(parts.at(-1));
  const exact = names.get(fragment);
  const selected = new Set(entries(value));
  const available = brands.filter(item => !selected.has(item.name));
  const matching = typing && fragment ? available.filter(item =>
    item.terms.some(term => term.startsWith(fragment))) : [];
  const completing = matching.length && !exact;
  const options = completing ? matching : [
    ...matching, ...available.filter(item => !matching.includes(item))
  ];
  return options.slice(0,6).map(item => {
    const replace = completing || (matching.includes(item) && key(item.name).startsWith(fragment));
    const prefix = (replace ? parts.slice(0,-1) : parts).map(text => text.trim()).filter(Boolean);
    return {name:item.name, value:[...prefix,item.name].join(', ')};
  });
}

function choices(value, typing = false) {
  const items = suggestions(value,typing).filter(item => item.value.length <= 120);
  return items.map(({name}) =>
    `<button type="button" data-add-tech="${name}">${technologyLogo(name)}${name}</button>`
  ).join('');
}

export function stackField(value, escapeHtml) {
  return `<div class="tech-picker">
    <label><span>Technology stack</span>
      <input type="text" autocomplete="off" spellcheck="false" name="stack" maxlength="120"
        value="${escapeHtml(value)}" placeholder="AWS, Python, React" aria-describedby="tech-help">
    </label>
    <p class="field-hint" id="tech-help">Choose a suggestion or separate technologies with commas. The first three distinct entries appear on your card.</p>
    <div class="tech-options" role="group" aria-label="Technology suggestions">${choices(value || '')}</div>
  </div>`;
}

export function installStackPicker() {
  const selecting = new WeakSet();
  document.addEventListener('keydown', event => {
    const input = event.target;
    if (event.key !== 'Enter' || event.isComposing || !input.matches('.tech-picker input')) return;
    const first = input.closest('.tech-picker').querySelector('[data-add-tech]');
    const query = key(input.value.split(',').at(-1));
    if (!first || !query || names.has(query) || first.parentElement.dataset.typing !== 'true') return;
    const candidate = brands.find(item => item.name === first.dataset.addTech);
    if (candidate?.terms.some(term => term.startsWith(query))) {
      event.preventDefault();
      first.click();
    }
  });
  document.addEventListener('input', event => {
    const input = event.target;
    if (!input.matches('.tech-picker input')) return;
    const options = input.closest('.tech-picker').querySelector('.tech-options');
    const typing = !selecting.has(input);
    options.dataset.typing = String(typing);
    options.innerHTML = choices(input.value, typing);
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-add-tech]');
    if (!button) return;
    const input = button.closest('.tech-picker').querySelector('input');
    const item = suggestions(input.value, button.parentElement.dataset.typing === 'true')
      .find(item => item.name === button.dataset.addTech);
    if (!item || item.value.length > input.maxLength) return;
    input.value = item.value;
    input.focus({preventScroll:true});
    input.setSelectionRange(input.value.length,input.value.length);
    selecting.add(input);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    selecting.delete(input);
  });
}
