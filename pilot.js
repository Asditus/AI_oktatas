'use strict';

(() => {
  const {scenes,questions,publicUrl} = PilotContent;
  const model = PilotModel, visuals = PilotVisuals;
  const main = document.querySelector('#pilot-main');
  const navigation = document.querySelector('#pilot-navigation');
  const tasks = scenes.filter(scene => scene.task);
  const storageKey = 'TeachAI.pilot.2026-12-15.v1';
  const initial = {
    reflex:() => ({step:0}),
    idegsejt:() => ({active:[false,false,false], fired:false, blocked:false, bio3d:false, hint:0, answers:{}}),
    neuron:() => ({...model.startUnit(), hint:0, answers:{}}),
    valogato:() => ({...model.startRobot(), hint:0, probe:false}),
    tanulas:() => ({training:model.startTraining(), preview:null}),
    halozat:() => ({line:0, network:false, point:1}),
    zaro:() => ({answers:{}})
  };
  const presenter = {};
  let student = {};
  try { student = JSON.parse(sessionStorage.getItem(storageKey)) || {}; } catch {}
  let role, scene, state;
  const find = id => main.querySelector(`#${id}`);
  const button = (action, text, extras = '') => `<button type="button" data-action="${action}" ${extras}>${text}</button>`;
  const href = (kind, id) => `#${kind}${id ? '/'+id : ''}`;
  const sceneLink = (kind, target, label = target.short, className = '') =>
    `<a class="${className}" href="${href(kind,target.id)}">${label}</a>`;
  const taskLabel = target => target.id === 'zaro' ? 'Zárókérdések' : `Feladat ${target.task} · ${target.short}`;
  const locationText = url => url.replace(/^https:\/\//,'');
  const recess = output => output ? 'B' : 'A';

  function save() {
    if (role === 'diak') {
      try { sessionStorage.setItem(storageKey,JSON.stringify(student)); } catch {}
    }
  }

  function share(target) {
    const url = publicUrl + href('diak',target?.id);
    const code = target?.id ?? 'indulas';
    const isPublic = location.origin + location.pathname === publicUrl;
    return `<div class="pilot-share">
      <img src="assets/pilot/qr-${code}.svg" alt="" width="162" height="162">
      <div><strong>${target ? taskLabel(target) : 'Nyisd meg a diákfeladatokat!'}</strong>
      <a href="${isPublic ? url : href('diak',target?.id)}">${locationText(url)}</a>
      ${isPublic ? '' : '<small>Helyi próba. A QR a közzétett példányra mutat.</small>'}</div>
    </div>`;
  }

  function quiz() {
    return (questions[scene.id] ?? []).map(({text,options},i) => `
      <fieldset class="pilot-question">
        <legend>${text}</legend>
        <div class="pilot-options">${options.map((option,j)=>button('answer',option,
          `data-question="${i}" data-option="${j}" aria-pressed="false"`)).join('')}</div>
        <p id="feedback-${i}" class="pilot-feedback" role="status" hidden></p>
      </fieldset>`).join('');
  }

  function help() {
    return scene.hints ? `<div class="pilot-help">
      ${button('hint','Kérek tippet', 'id="pilot-hint-button"')}
      <p id="pilot-hint" class="pilot-feedback" role="status" hidden></p>
    </div>` : '';
  }

  const range = (name, label, min, max) => `<label class="pilot-range" for="control-${name}">
    <span>${label}</span><output id="value-${name}" for="control-${name}"></output>
    <input type="range" id="control-${name}" data-range="${name}" min="${min}" max="${max}" step="1">
  </label>`;
  const frame = (content = '', extra = '') => `<div class="pilot-art ${extra}" id="pilot-figure">${content}</div>`;
  const stage = (art, side) => `<div class="pilot-stage">${art}<div class="pilot-panel">${side}</div></div>`;
  const score = () => '<p class="pilot-score" id="pilot-score" role="status"></p>';

  const views = {
    indulas:() => stage(frame(visuals.conveyor()), role === 'ora' ?
      share() + '<p>Ha nincs saját eszközöd, dolgozz párban. Nyisd meg azt a feladatot, amelyiket az oktató megadja.</p>' :
      `<h2>Válassz feladatot!</h2><nav aria-label="Diákfeladatok" class="pilot-task-list">
        ${tasks.map(target=>sceneLink('diak',target,taskLabel(target),'btn')).join('')}</nav>`),
    robot:() => stage(frame(visuals.conveyor()), `
      <ol class="pilot-sequence"><li><strong>Érzékelés</strong> Méret és szín</li>
      <li><strong>Feldolgozás</strong> Döntés a két jelből</li>
      <li><strong>Cselekvés</strong> A vagy B rekesz</li></ol>`),
    reflex:() => stage(frame(), `
      <div class="pilot-reflex-steps" aria-label="A reflex jelútja">
        ${['A bőr érzékeli a hőt','A gerincvelő kapcsol','Az agy is értesül'].map((label,i)=>
          button('reflex',label,`data-step="${i+1}" aria-pressed="false"`)).join('')}
      </div>
      <p class="pilot-feedback" id="pilot-reflex" role="status">Indítsd el az érző jelet!</p>`),
    idegsejt:() => stage(`<div class="pilot-bio">
      ${frame()}
      <div class="bio-section neuron-experiment pilot-3d" id="biological-neuron" hidden>${NeuronScenes.markup()}</div>
      ${role==='ora' ? button('bio-view','Forgatható idegsejt','id="pilot-bio-switch" aria-pressed="false"') : ''}
      </div>`, `
      <div id="pilot-anatomy" hidden>
        <h2>Az idegsejt részei</h2>
        <ol class="pilot-sequence"><li><strong>Dendrit</strong> Jeleket fogad.</li>
        <li><strong>Sejttest</strong> A beérkező hatások alakítják az állapotát.</li>
        <li><strong>Axon</strong> Az akciós potenciál továbbfut rajta.</li>
        <li><strong>Szinapszis</strong> Itt kerül át a jel a következő sejthez.</li></ol>
      </div>
      <div id="pilot-synapse-controls">
      <div class="pilot-synapses" aria-label="Szinaptikus hatások">
        ${['Erősítő 1 · +1','Erősítő 2 · +1','Gátló · −1'].map((label,i)=>
          button('synapse',label,`data-synapse="${i}" aria-pressed="false"`)).join('')}
      </div>
      ${score()}
      <ol class="pilot-checklist"><li id="pilot-fired">Válts ki tüzelést!</li><li id="pilot-blocked">Állítsd le gátlással!</li></ol>
      <p class="pilot-note">A pontok a hatások irányát és összegzését szemléltetik.</p>
      ${help()}</div>`),
    neuron:() => stage(frame(), range('w2','Második súly',-4,4)+score()+help()),
    valogato:() => stage(`<div>${frame('','pilot-plot')}<p class="pilot-key">● A rekesz · ◆ B rekesz · ⊗ Téves jóslat · ┄ Döntési határ</p></div>`,
      score()+range('w1','Méret súlya',-4,4)+range('w2','Szín súlya',-4,4)+range('threshold','Küszöb',-12,12)+
      '<p id="pilot-boundary" class="pilot-note"></p>'+help()+
      button('probe','Próba új gyümölcsökkel','id="pilot-probe-button" aria-pressed="false"')),
    tanulas:() => stage(frame('<div class="training-card" id="pilot-training-example"></div>'), `
      <div class="pilot-actions">
        ${button('training-step','Egy példa','id="pilot-step" class="primary"')}
        ${button('training-all','Tanítás végéig','id="pilot-train"')}
      </div>
      <p id="pilot-training" class="pilot-feedback" role="status"></p>
      <p class="pilot-note">Használatkor az új minta érkezik, a már betanított súlyok és a küszöb rögzítve maradnak.</p>
      <div class="pilot-actions" id="pilot-preview" hidden>
        ${model.newFruits.map((fruit,i) => button('training-preview',`Új minta · ${fruit.inputs.join(' / ')}`,`data-point="${i}"`)).join('')}
      </div>`),
    halozat:() => stage(frame('','pilot-plot'), `
      <div class="pilot-actions" id="pilot-lines">
        ${['Függőleges','Vízszintes','Átlós'].map((name,i)=>button('line',name,`data-line="${i}" aria-pressed="false"`)).join('')}
      </div>
      ${score()}
      ${button('network','Kapcsolj össze három neuront!','id="pilot-network" aria-pressed="false"')}
      <div class="pilot-actions" id="pilot-corners" hidden>
        ${model.corners.map(({id,inputs},i)=>button('corner',inputs.join(' / '),`data-point="${i}" aria-label="Bemenet ${id}" aria-pressed="false"`)).join('')}
      </div>`),
    zaro:() => `<div class="pilot-quiz">${quiz()}${score()}</div>`
  };

  function fruitTable(rows) {
    return `<table class="pilot-table"><thead><tr>
      <th scope="col">Minta</th><th scope="col">Méret</th><th scope="col">Szín</th><th scope="col">Várt</th><th scope="col">Robot</th>
      </tr></thead><tbody>${rows.map(({id,inputs,target,output,correct}) => `
        <tr><th scope="row">${id}</th><td>${inputs[0]}</td><td>${inputs[1]}</td><td>${recess(target)}</td>
        <td>${recess(output)} <span class="${correct ? 'right' : 'wrong'}" aria-label="${correct ? 'helyes' : 'téves'}">${correct ? '✓' : '×'}</span></td></tr>`).join('')}
      </tbody></table>`;
  }

  function route() {
    const [mode,id] = location.hash.slice(1).split('/');
    role = mode === 'diak' ? 'diak' : 'ora';
    const allowed = role === 'ora' ? scenes : tasks;
    scene = allowed.find(item=>item.id===id) ?? scenes[0];
    const store = role === 'ora' ? presenter : student;
    state = store[scene.id] ??= initial[scene.id]?.() ?? {};
    NeuronScenes.mount(null);
    document.body.dataset.pilotRole = role;
    document.body.dataset.pilotScene = scene.id;
    document.title = `${scene.short} · TeachAI`;
    document.querySelector('#pilot-home').href = href(role);
    document.querySelector('#pilot-mode').textContent = role==='ora' ? 'Vetítés' : 'Diákfeladatok';
    const toggle = document.querySelector('#pilot-switch');
    toggle.textContent = role==='ora' ? 'Diáklink' : 'Vetítés';
    toggle.href = href(role==='ora' ? 'diak' : 'ora',scene.task ? scene.id : '');
    main.innerHTML = `
      <div class="pilot-heading">
        <p class="pilot-context">${role==='ora' ? scene.time : (scene.task ? taskLabel(scene) : 'Élő tanóra')}</p>
        <h1 tabindex="-1">${role==='diak' && scene.id==='indulas' ? 'Gyümölcsválogató műhely' : scene.title}</h1>
        <p>${role==='ora' || scene.task ? scene.prompt : 'Nyisd meg azt a kísérletet, amelyiket az oktató megadja.'}</p>
        ${role==='ora' && scene.task ? `<details class="pilot-share-details"><summary>Diákok csatlakozása</summary>${share(scene)}</details>` : ''}
      </div>
      ${views[scene.id]()}
      ${scene.id==='valogato' ? '<details class="pilot-data"><summary>A hat ismert minta</summary><div id="pilot-table"></div></details><div id="pilot-new-fruits" hidden></div>' : ''}
      ${scene.id!=='zaro' && questions[scene.id] ? `<div class="pilot-quiz">${quiz()}<p id="pilot-complete" class="pilot-score" role="status"></p></div>` : ''}
      ${initial[scene.id] ? `<div class="pilot-reset">${button('reset','Újrakezdés')}</div>` : ''}
      ${scene.id==='zaro' && role==='ora' ? '<p class="pilot-takeaway">Érzékelés · súlyozás · döntés · tanulás · hálózat</p>' : ''}`;
    const index = allowed.indexOf(scene);
    navigation.hidden = role==='diak' && !scene.task;
    navigation.innerHTML = `
      <div class="pilot-nav-row">
        ${index > 0 ? sceneLink(role,allowed[index-1],'← Előző','btn') : '<span></span>'}
        <label><span class="pilot-sr">Ugrás a feladathoz</span><select id="pilot-jump" aria-label="Ugrás a jelenethez">
          ${role==='diak' ? '<option value="">Feladatok</option>' : ''}
          ${allowed.map(target=>`<option value="${target.id}" ${target===scene ? 'selected' : ''}>${target.short}</option>`).join('')}
        </select></label>
        ${index+1 < allowed.length ? sceneLink(role,allowed[index+1],'Következő →','btn primary') :
          `<a class="btn" href="${href(role)}">${role==='ora' ? 'Indulás' : 'Feladatok'}</a>`}
      </div>`;
    refresh();
    window.scrollTo(0,0);
    main.querySelector('h1').focus({preventScroll:true});
  }

  function setText(id,text) {
    const node = find(id);
    if (node.textContent !== text) node.textContent = text;
  }

  function selectButtons(selector, selected) {
    main.querySelectorAll(selector).forEach((item,i)=>item.setAttribute('aria-pressed',String(selected(i))));
  }

  function updateRanges(values) {
    for (const [name,value] of Object.entries(values)) {
      find('control-'+name).value = value;
      setText('value-'+name,String(value));
    }
  }

  function updateQuiz() {
    (questions[scene.id] ?? []).forEach(({correct,explanation},i) => {
      const answer = state.answers[i], feedback = find('feedback-'+i);
      selectButtons(`[data-question="${i}"]`,j=>answer===j);
      feedback.hidden = answer===undefined;
      feedback.dataset.result = answer===correct ? 'correct' : 'try';
      setText('feedback-'+i,answer===correct ? 'Helyes. '+explanation : 'Próbáld újra! Gondolj vissza a kísérletre.');
    });
  }

  const update = {
    reflex() {
      const messages = ['Indítsd el az érző jelet!',
        'A bőr érzékelőjétől érző ideg viszi a jelet a gerincvelőbe.',
        'A gerincvelői kör mozgató idegen át megfeszíti a karizmokat. A kéz elmozdul.',
        'Közben felszálló jel jut az agyba. A kéz elrántása már a gerincvelői körben elindulhat.'];
      find('pilot-figure').innerHTML = visuals.reflex(state.step);
      selectButtons('[data-step]',i=>i+1===state.step);
      setText('pilot-reflex',messages[state.step]);
    },
    idegsejt() {
      const result = model.synapses(state.active);
      find('pilot-figure').hidden = state.bio3d;
      find('pilot-figure').innerHTML = visuals.synapse(state.active,result.fired);
      const bio = find('biological-neuron');
      bio.hidden = !state.bio3d;
      find('pilot-anatomy').hidden = !state.bio3d;
      find('pilot-synapse-controls').hidden = state.bio3d;
      NeuronScenes.mount(state.bio3d ? bio : null,()=>{});
      const toggle = find('pilot-bio-switch');
      if (toggle) {
        toggle.setAttribute('aria-pressed',String(state.bio3d));
        toggle.textContent = state.bio3d ? 'Hatások jelábrája' : 'Forgatható idegsejt';
      }
      selectButtons('[data-synapse]',i=>state.active[i]);
      setText('pilot-score',`Összeg: ${result.sum} · Küszöb: ${model.bioThreshold} · ${result.fired ? 'Tüzel' : 'Nem tüzel'}`);
      setText('pilot-fired',state.fired ? '✓ Tüzelést váltottál ki.' : 'Válts ki tüzelést!');
      setText('pilot-blocked',state.blocked ? '✓ Gátlással megállítottad.' : 'Állítsd le gátlással!');
      setText('pilot-complete',state.fired && state.blocked && state.answers[0]===questions.idegsejt[0].correct ? 'A feladat kész.' : '');
    },
    neuron() {
      const result = model.unit(state,[2,1]);
      find('pilot-figure').innerHTML = visuals.unit(result,state);
      updateRanges({w2:state.weights[1]});
      setText('pilot-score',`Kimenet: ${result.output} · ${result.output ? 'A neuron bekapcsolt.' : 'A küszöbhöz legalább 2 pont kell.'}`);
      setText('pilot-complete',result.output && state.answers[0]===questions.neuron[0].correct ? 'A feladat kész.' : '');
    },
    valogato() {
      const result = model.classify(state);
      const probe = state.probe ? model.classify(state,model.newFruits).rows : [];
      find('pilot-figure').innerHTML = visuals.plot(state,[...result.rows,...probe]);
      updateRanges({w1:state.weights[0],w2:state.weights[1],threshold:state.threshold});
      setText('pilot-score',`${result.correct} / ${result.rows.length} helyes${result.correct===result.rows.length ? ' · Cél elérve!' : ''}`);
      const constant = state.weights.every(weight=>weight===0);
      setText('pilot-boundary',constant ? `Mindkét súly nulla. Minden minta a(z) ${recess(model.unit(state,[0,0]).output)} rekeszbe kerül.` :
        model.boundary(state,-.35,4.35).length < 2 ? 'A határ kívül fut a megjelenített tartományon.' :
        'A határon lévő minták a B rekeszbe kerülnek.');
      find('pilot-table').innerHTML = fruitTable(result.rows);
      find('pilot-probe-button').setAttribute('aria-pressed',String(state.probe));
      find('pilot-new-fruits').hidden = !state.probe;
      find('pilot-new-fruits').innerHTML = state.probe ?
        `<h2>Új gyümölcsök</h2>${fruitTable(probe)}<p>Próbáld ki az 1–1 súlyokat 4-es, majd 5-ös küszöbbel. Mi változik az új mintán?</p>` : '';
    },
    tanulas() {
      const {parameters,last,done,capped,epochs,updates} = state.training;
      const format = ({weights,threshold}) => `súlyok ${weights.join(' és ')} · küszöb ${threshold}`;
      const status = done ? 'Hibamentes teljes kör.' : capped ? 'Elértük a 100 körös korlátot.' : 'Tanítási mód.';
      setText('pilot-training',`${status} ${epochs} teljes kör · ${updates} frissítés · ${model.classify(parameters).correct}/6 helyes.`);
      const preview = model.newFruits[state.preview];
      find('pilot-training-example').innerHTML = preview ?
        `<p>Használat · méret ${preview.inputs[0]}, szín ${preview.inputs[1]}</p><strong>${recess(model.unit(parameters,preview.inputs).output)} rekesz</strong><p>Rögzítve: ${format(parameters)}</p>` :
        last ? `<p>${last.example.id} minta · méret ${last.example.inputs[0]}, szín ${last.example.inputs[1]}</p>
          <strong>${last.error ? 'Hibás jóslat' : 'Helyes jóslat'}</strong>
          <p>Jósolt: ${recess(last.output)} · Várt: ${recess(last.example.target)}</p>
          <dl><dt>Előtte</dt><dd>${format(last.before)}</dd><dt>Utána</dt><dd>${format(last.after)}</dd></dl>` :
          `<p>Tanítás indulása</p><strong>${format(parameters)}</strong><p>Az első minta jóslatát összevetjük a címkével.</p>`;
      find('pilot-step').disabled = done || capped;
      find('pilot-train').disabled = done || capped;
      find('pilot-preview').hidden = !done;
    },
    halozat() {
      const lines = [{weights:[1,0],threshold:1},{weights:[0,1],threshold:1},{weights:[1,1],threshold:1}];
      const {output,one,both} = model.xor(model.corners[state.point].inputs);
      const result = model.classify(lines[state.line],model.corners);
      find('pilot-figure').innerHTML = state.network ?
        `<div class="pilot-network-diagram">
          <p>Bemenetek <strong>${model.corners[state.point].inputs.join(' és ')}</strong></p>
          <div><p>Legalább az egyik <strong>${one}</strong></p><p>Mindkettő <strong>${both}</strong></p></div>
          <p>Pontosan az egyik <strong>${output} · ${recess(output)} rekesz</strong></p>
        </div>` : visuals.plot(lines[state.line],result.rows,1);
      setText('pilot-score',state.network ? '4 / 4 helyes a három küszöbdöntéssel.' : `${result.correct} / 4 helyes egyetlen egyenessel.`);
      selectButtons('[data-line]',i=>i===state.line);
      selectButtons('[data-point]',i=>i===state.point);
      find('pilot-lines').hidden = state.network;
      find('pilot-corners').hidden = !state.network;
      find('pilot-network').setAttribute('aria-pressed',String(state.network));
      find('pilot-network').textContent = state.network ? 'Vissza az egyeneshez' : 'Kapcsolj össze három neuront!';
    },
    zaro() {
      const right = questions.zaro.filter(({correct},i)=>state.answers[i]===correct).length;
      setText('pilot-score',`${right} / 3 helyes${right===3 ? ' · Kész vagy!' : ''}`);
    }
  };

  function refresh() {
    update[scene.id]?.();
    updateQuiz();
    if (scene.hints) {
      find('pilot-hint').hidden = state.hint===0;
      setText('pilot-hint',scene.hints[state.hint-1] ?? '');
      find('pilot-hint-button').disabled = state.hint===scene.hints.length;
    }
  }

  const actions = {
    answer:({question,option}) => { state.answers[question] = Number(option); },
    hint:() => { state.hint++; },
    reset() {
      state = (role==='ora' ? presenter : student)[scene.id] = initial[scene.id]();
    },
    reflex:({step}) => { state.step = Number(step); },
    'bio-view':() => { state.bio3d = !state.bio3d; },
    synapse:({synapse}) => {
      state.active[synapse] = !state.active[synapse];
      state.fired ||= model.synapses(state.active).fired;
      state.blocked ||= state.fired && state.active.every(Boolean);
    },
    probe:() => { state.probe = !state.probe; },
    'training-step':() => { state.training = model.trainStep(state.training); },
    'training-all':() => { state.training = model.trainAll(state.training); },
    'training-preview':({point}) => { state.preview = Number(point); },
    line:({line}) => { state.line = Number(line); },
    network:() => { state.network = !state.network; },
    corner:({point}) => { state.point = Number(point); }
  };

  main.addEventListener('click',event => {
    const control = event.target.closest('button[data-action]');
    if (!control) return;
    actions[control.dataset.action](control.dataset);
    refresh();
    save();
  });
  main.addEventListener('input',event => {
    const {range:key} = event.target.dataset;
    if (!key) return;
    const value = Number(event.target.value);
    if (key==='threshold') state.threshold = value;
    else state.weights[Number(key[1])-1] = value;
    refresh();
    save();
  });
  navigation.addEventListener('change',event => {
    if (event.target.id==='pilot-jump') location.hash = href(role,event.target.value);
  });
  window.addEventListener('hashchange',route);
  route();
})();
