'use strict';

const PilotVisuals = (() => {
  const picture = (label, viewBox, contents, className = '') =>
    `<svg class="pilot-figure ${className}" viewBox="${viewBox}" role="img" aria-label="${label}">${contents}</svg>`;
  const fruit = (x,y,color) => `<g transform="translate(${x} ${y})">
    <path d="M0 -21C-27 -34 -35 -10 -24 12C-18 25 -9 30 0 23C10 30 19 25 25 11C35 -11 25 -33 0 -21Z" fill="${color}" stroke="#f6eee0" stroke-opacity=".45" stroke-width="2"/>
    <path d="M0 -20Q-2-33 10-40M2-28Q16-42 24-36Q17-25 2-28" fill="none" stroke="#a8dcc1" stroke-width="3" stroke-linecap="round"/>
    <path d="M-21 -10Q-20-20 -12-18" fill="none" stroke="#fff9" stroke-width="3" stroke-linecap="round"/>
  </g>`;

  function conveyor() {
    return picture('Futószalag. A méret- és színérzékelő jele alapján a robot az A vagy B rekeszbe válogat.', '0 0 620 347', `
      <defs><pattern id="pilot-belt" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M16 0V32" stroke="#ffffff26"/></pattern></defs>
      <path d="M50 249H382L488 273H80Z" fill="#46675d"/>
      <rect x="49" y="215" width="367" height="46" rx="23" fill="#1b312a" stroke="#7ea69a" stroke-width="2"/>
      <rect x="55" y="221" width="352" height="34" rx="17" fill="url(#pilot-belt)"/>
      <path d="M104 264v33m237-33v33M388 214v-81a48 48 0 0 0-48-48h-49" fill="none" stroke="#81a79a" stroke-width="11" stroke-linecap="round"/>
      <path d="M286 85V213M244 112h84" fill="none" stroke="#bce3ce" stroke-width="2" stroke-dasharray="5 7"/>
      <path d="M248 132v43m0-21h72m-4-22v44" fill="none" stroke="#f5d090" stroke-width="2"/>
      ${fruit(112,188,'#b67b50')}${fruit(194,192,'#b05f57')}${fruit(285,189,'#bc8658')}${fruit(368,192,'#729f80')}
      <rect x="222" y="57" width="70" height="49" rx="10" fill="#e1d4b8"/>
      <circle cx="274" cy="82" r="7" fill="#316550"/>
      <rect x="300" y="57" width="70" height="49" rx="10" fill="#e1d4b8"/>
      <circle cx="317" cy="82" r="7" fill="#b05f57"/>
      <text x="226" y="43">Méret</text><text x="313" y="43">Szín</text>
      <path d="M423 235q36 0 55-42m-55 44q35 4 55 38" fill="none" stroke="#f5d090" stroke-width="2" stroke-dasharray="6 6"/>
      <path d="M481 140h106l-12 55h-82Z" fill="#3c6856" stroke="#a8dcc1" stroke-width="2"/>
      <path d="M481 256h106l-12 55h-82Z" fill="#694d40" stroke="#f5d090" stroke-width="2"/>
      <text x="534" y="175" text-anchor="middle" class="figure-number">A</text>
      <text x="534" y="291" text-anchor="middle" class="figure-number">B</text>
    `, 'conveyor-figure');
  }

  function reflex(stage) {
    const strokes = ['#80968e','#f3c482','#c3aae7','#a7e2cc'];
    const tint = index => stage >= index ? strokes[index] : '#60776d';
    const path = (d,index) => `<path class="${stage === index ? 'signal-trace' : ''}" d="${d}"
      fill="none" stroke="${tint(index)}" stroke-width="${stage >= index ? 5 : 2.5}" stroke-linecap="round" marker-end="url(#reflex-arrow-${index})"/>`;
    return picture('A kéz bőréből érző ideg fut a gerincvelőbe. Innen egy mozgató út vezet a karizmokhoz, egy felszálló út az agyba.', '0 0 620 420', `
      <defs>${strokes.slice(1).map((_,i)=>`<marker id="reflex-arrow-${i+1}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5 0 10Z" fill="${tint(i+1)}"/></marker>`).join('')}</defs>
      <path d="M355 36c-30 0-54 21-55 50-1 18 7 28 17 42l-2 20-40 17-70 25-92-54-16 16 93 86q16 12 35 6l69-17 1 152h149l-21-163 12-29q1-34-49-39l-2-24 13-25-2-14c-1-29-15-49-40-49Z"
        fill="#314e43" stroke="#789a89" stroke-width="2"/>
      <path d="M324 95c-10-12-2-26 8-29 3-11 20-13 25-7 12-5 24 6 22 17 11 8 4 24-8 26-12 10-31 6-39-1Z" fill="#c6a9c5" opacity=".8"/>
      <path d="M358 113q13 59 16 220" fill="none" stroke="#92b9aa" stroke-width="9" stroke-linecap="round"/>
      <path d="M81 144l32-26m-27 40 27-22m-44 4 23-19" fill="none" stroke="#f3c482" stroke-width="3" stroke-linecap="round"/>
      <path d="M45 181h72l-7 41H51Z" fill="#8a6547" stroke="#f3c482" stroke-width="2"/>
      <path d="M58 170q-9-13 2-23m11 23q-9-13 2-23" stroke="#f3c482" stroke-width="2" fill="none"/>
      ${path('M104 139l103 68 156-37',1)}
      ${path('M364 170q8 17 5 32L241 224',2)}
      ${path('M364 171l-7-51-7-20',3)}
      <circle cx="364" cy="170" r="7" fill="${tint(1)}"/><circle cx="241" cy="224" r="6" fill="${tint(2)}"/>
      <text x="417" y="81">Agy</text><path d="M393 79h18" stroke="#aec7bd"/>
      <text x="403" y="266">Gerincvelő</text><path d="M380 262h17" stroke="#aec7bd"/>
      <text x="116" y="115">Érzékelő a bőrben</text>
      <text x="160" y="275">Karizom</text><path d="M228 264l13-30" stroke="#aec7bd"/>
    `, 'reflex-figure');
  }

  function synapse(active, fired) {
    return picture(`Három hatás fut a sejttesthez. ${fired ? 'Az axonon jel indul.' : 'Az axonon nem indul jel.'}`, '0 0 620 307', `
      <path d="M218 145C167 139 152 94 82 66M214 155C168 158 135 151 82 152M220 174C175 186 157 215 82 233" stroke="#90aeb0" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M221 135Q199 111 166 112M219 174q-48 18-68 1m17 25q-23 27-42 31m46-115q-22-21-37-23" stroke="#90aeb0" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M298 154Q379 161 427 156T562 145" fill="none" stroke="#96b9b1" stroke-width="9" stroke-linecap="round"/>
      <path d="M298 154Q379 161 427 156T562 145" fill="none" stroke="${fired ? '#f5d090' : '#536f66'}" stroke-width="4" class="${fired ? 'signal-out' : ''}"/>
      <path d="M562 145l22-22m-22 22 24 15m-24-15 26-2" stroke="#96b9b1" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M258 102C282 103 306 129 309 151c1 21-24 53-50 52-28-1-52-23-51-50 1-30 24-52 50-51Z" fill="#618880" stroke="#afd8cb" stroke-width="3"/>
      <circle cx="257" cy="152" r="24" fill="${fired ? '#dbc17c' : '#3d6258'}" stroke="#b4d2b6" stroke-width="2"/>
      ${[66,152,233].map((y,i)=>`<circle cx="65" cy="${y}" r="22" fill="${active[i] ? (i===2 ? '#85569e' : '#417d61') : '#294737'}" stroke="${active[i] ? '#e5ecd6' : '#a6c4b8'}" stroke-width="2"/><text x="65" y="${y+7}" text-anchor="middle" class="figure-number">${i===2 ? '−' : '+'}</text>`).join('')}
      <text x="28" y="29">Dendritek</text><text x="220" y="240">Sejttest</text><text x="384" y="212">Axon</text>
      <text x="503" y="103">Szinapszis</text>
    `, 'synapse-figure');
  }

  function unit({terms,sum,output}, {weights,threshold}) {
    return picture(`2 × ${weights[0]} = ${terms[0]}, 1 × ${weights[1]} = ${terms[1]}. Összeg ${sum}, küszöb ${threshold}, kimenet ${output}.`, '0 0 620 253', `
      <path d="M148 87H236L323 132H438m-290 45h88l87-45" stroke="#94bdac" stroke-width="3" fill="none"/>
      <g fill="#315244" stroke="#93b9a5" stroke-width="2"><circle cx="89" cy="87" r="33"/><circle cx="89" cy="177" r="33"/>
      <rect x="172" y="60" width="72" height="53" rx="9"/><rect x="172" y="151" width="72" height="53" rx="9"/>
      <circle cx="333" cy="132" r="40"/><path d="M431 94h78v78h-78Z"/></g>
      <circle cx="569" cy="132" r="32" fill="${output ? '#f3c482' : '#3d5d52'}" stroke="#a6c4b8" stroke-width="2"/>
      <path d="M509 132h27" stroke="#94bdac" stroke-width="3"/>
      <g text-anchor="middle">
       <text x="89" y="95" class="figure-number">2</text><text x="89" y="185" class="figure-number">1</text>
       <text x="208" y="94" class="figure-number">× ${weights[0]}</text><text x="208" y="185" class="figure-number">× ${weights[1]}</text>
       <text x="276" y="87">${terms[0]}</text><text x="276" y="182">${terms[1]}</text>
       <text x="333" y="141" class="figure-number">${sum}</text><text x="470" y="141" class="figure-number">≥ ${threshold}</text>
       <text x="569" y="140" class="figure-number ${output ? 'figure-dark' : ''}">${output}</text>
       <text x="89" y="34">Bemenet</text><text x="208" y="34">Súly</text><text x="333" y="60">Összeg</text>
       <text x="470" y="60">Küszöb</text><text x="569" y="190">Kimenet</text>
      </g>
    `, 'unit-figure');
  }

  function plot(parameters, rows, size = 4) {
    const low = -.35, high = size+.35;
    const x = value => 58+300*(value-low)/(high-low);
    const y = value => 249-218*(value-low)/(high-low);
    const bound = PilotModel.boundary(parameters,low,high).map(([a,b])=>`${x(a)},${y(b)}`).join(' ');
    const grid = Array.from({length:size+1},(_,i)=>`
      <path d="M${x(i)} 31V249M58 ${y(i)}H358" stroke="#9bb9a1" stroke-opacity=".26"/>
      <text x="${x(i)}" y="269" text-anchor="middle">${i}</text><text x="45" y="${y(i)+5}" text-anchor="end">${i}</text>`).join('');
    return picture('Döntési ábra. A pontos beolvasások és rekeszek a táblázatban is szerepelnek.', '0 0 410 308', `
      <rect x="58" y="31" width="300" height="218" rx="4" fill="#172f26" stroke="#8eb19a"/>
      ${grid}<text x="58" y="20">${size===1 ? '2. jel' : 'Szín'}</text><text x="358" y="293" text-anchor="end">${size===1 ? '1. jel' : 'Méret'}</text>
      <polyline points="${bound}" fill="none" stroke="#fff0b3" stroke-width="2.5" stroke-dasharray="6 4"/>
      ${rows.map(({id,inputs:[a,b],correct,target})=>`
        <g transform="translate(${x(a)} ${y(b)})">
          ${target ? '<path d="M0-9 9 0 0 9-9 0Z" fill="#f3c482"/>' : '<circle r="8" fill="#a2d9be"/>'}
          ${correct ? '' : '<circle r="13" fill="none" stroke="#ffd0cb" stroke-width="2"/><path d="m-4-4 8 8m-8 0 8-8" stroke="#592328" stroke-width="2"/>'}
          <text x="${a===size ? -16 : 16}" y="5" text-anchor="${a===size ? 'end' : 'start'}">${id}</text>
        </g>`).join('')}
    `, 'plot-figure');
  }

  return {conveyor,reflex,synapse,unit,plot};
})();
