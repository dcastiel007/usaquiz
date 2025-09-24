
(function(){
  const data = window.TRIVIA_DATA || [];
  const appEl = document.getElementById('app');
  const catEl = document.getElementById('category');
  const modeEl = document.getElementById('mode');
  const searchEl = document.getElementById('search');
  const counterEl = document.getElementById('counter');
  const scoreWrap = document.getElementById('scoreWrap');
  const scoreEl = document.getElementById('score');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const resetBtn = document.getElementById('resetBtn');

  // Build categories
  const cats = ['הכל', ...Array.from(new Set(data.map(d => d.cat)))];
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    catEl.appendChild(opt);
  });

  // State
  let state = {
    items: [...data],
    idx: 0,
    score: 0,
    answered: 0
  };

  function applyFilter(){
    const cat = catEl.value || 'הכל';
    const term = (searchEl.value || '').trim();
    let items = data;
    if(cat !== 'הכל'){
      items = items.filter(d => d.cat === cat);
    }
    if(term){
      const t = term.toLowerCase();
      items = items.filter(d => d.q.toLowerCase().includes(t) || d.a.toLowerCase().includes(t));
    }
    state.items = items;
    state.idx = 0;
    state.score = 0;
    state.answered = 0;
    render();
  }

  function updateCounter(){
    counterEl.textContent = `${state.items.length ? state.idx + 1 : 0} מתוך ${state.items.length}`;
  }

  function shuffle(){
    for(let i = state.items.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [state.items[i], state.items[j]] = [state.items[j], state.items[i]];
    }
    state.idx = 0;
    render();
  }

  function next(){
    if(state.idx < state.items.length - 1){
      state.idx += 1;
      render();
    }
  }
  function prev(){
    if(state.idx > 0){
      state.idx -= 1;
      render();
    }
  }

  function render(){
    const mode = modeEl.value;
    appEl.innerHTML = '';
    updateCounter();
    scoreWrap.classList.toggle('hidden', mode !== 'quiz');

    if(state.items.length === 0){
      appEl.innerHTML = '<div class="card">לא נמצאו שאלות - נסו לשנות קטגוריה או חיפוש.</div>';
      return;
    }

    if(mode === 'flashcard'){
      const item = state.items[state.idx];
      const card = document.createElement('div');
      card.className = 'card flash';
      card.innerHTML = `
        <div class="meta">${item.cat}</div>
        <div class="big"><b>שאלה:</b> ${item.q}</div>
        <div class="actions">
          <button id="showAnswer">הצג תשובה</button>
          <button id="prevBtn">קודם</button>
          <button id="nextBtn">הבא</button>
        </div>
        <div class="answer hidden" id="answer"><b>תשובה:</b> ${item.a}</div>
      `;
      appEl.appendChild(card);
      card.querySelector('#showAnswer').onclick = () => card.querySelector('#answer').classList.toggle('hidden');
      card.querySelector('#prevBtn').onclick = prev;
      card.querySelector('#nextBtn').onclick = next;
    }

    if(mode === 'quiz'){
      const item = state.items[state.idx];
      const opts = createOptions(item);
      const card = document.createElement('div');
      card.className = 'card quiz';
      card.innerHTML = `
        <div class="meta">${item.cat}</div>
        <div class="big"><b>שאלה:</b> ${item.q}</div>
        <div class="answers"></div>
        <div class="actions">
          <button id="prevBtn">קודם</button>
          <button id="nextBtn">הבא</button>
        </div>
      `;
      appEl.appendChild(card);
      const answersEl = card.querySelector('.answers');
      opts.forEach(o => {
        const btn = document.createElement('button');
        btn.textContent = o;
        btn.onclick = () => {
          if(btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
          if(o === item.a){
            btn.classList.add('correct');
            state.score += 1;
          } else {
            btn.classList.add('wrong');
            [...answersEl.children].forEach(b => {
              if(b.textContent === item.a) b.classList.add('correct');
            });
          }
          scoreEl.textContent = state.score;
        };
        answersEl.appendChild(btn);
      });
      card.querySelector('#prevBtn').onclick = prev;
      card.querySelector('#nextBtn').onclick = next;
      scoreEl.textContent = state.score;
    }

    if(mode === 'list'){
      const wrap = document.createElement('div');
      wrap.className = 'card list';
      state.items.forEach((it, i) => {
        const row = document.createElement('div');
        row.className = 'row';
        row.innerHTML = `<div class="meta">${i+1}. ${it.cat}</div>
          <div class="q"><b>שאלה:</b> ${it.q}</div>
          <div class="a"><b>תשובה:</b> ${it.a}</div>`;
        wrap.appendChild(row);
      });
      appEl.appendChild(wrap);
    }
  }

  function createOptions(item){
    const pool = [item.a];
    const sameCat = data.filter(d => d.cat === item.cat && d.a !== item.a).map(d => d.a);
    const others = sameCat.length >= 3 ? sameCat : data.filter(d => d.a !== item.a).map(d => d.a);
    while(pool.length < 4 && others.length){
      const i = Math.floor(Math.random() * others.length);
      const cand = others.splice(i,1)[0];
      if(!pool.includes(cand)) pool.push(cand);
    }
    for(let i = pool.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }

  // Events
  catEl.onchange = applyFilter;
  modeEl.onchange = render;
  searchEl.oninput = () => { applyFilter(); };
  shuffleBtn.onclick = () => { shuffle(); };
  resetBtn.onclick = () => { searchEl.value=''; catEl.value='הכל'; applyFilter(); };

  // Init
  catEl.value = 'הכל';
  applyFilter();
})();
