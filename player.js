(() => {
  'use strict';
  const player = document.querySelector('.player');
  const get = selector => player.querySelector(selector);
  const audio = get('audio'), play = get('.play'), art = get('.art'), flip = get('.flip');
  const slider = get('input'), clock = get('#clock'), elapsed = get('#played rect');
  const names = ['Lift','Bloom'], sides = ['A','B'];
  let index = 0, request = 0, target = null, active = false;
  const fmt = seconds => '0:' + String(Math.min(38, Math.floor(seconds))).padStart(2,'0');
  function position(value) {
    const length = Number(slider.max);
    const t = Math.min(length,Math.max(0,value));
    slider.value = t;
    elapsed.setAttribute('width',368*t/length);
    clock.textContent = fmt(Math.ceil(length-t));
    slider.setAttribute('aria-valuetext',fmt(t)+' of '+fmt(Math.ceil(length)));
  }
  function state(playing) {
    active = playing;
    player.classList.toggle('playing',playing);
    const label = (playing ? 'Pause ' : 'Play ') + names[index];
    for (const button of [play,art]) {
      button.setAttribute('aria-label',label);
      button.title = label;
    }
  }
  function paint() {
    const side = sides[index];
    player.dataset.side = side.toLowerCase();
    get('.track b').textContent = names[index];
    get('.track small').textContent = 'Side ' + side;
    get('.stamp').textContent = side;
    const label = 'Flip to side '+sides[1-index]+', '+names[1-index];
    flip.setAttribute('aria-label',label);
    flip.title = label;
    get('#wave').setAttribute('d',waveforms[index].map((v,i) =>
      'M'+(4*i)+','+(22-v/2)+'h2.6v'+v+'h-2.6Z').join(''));
    state(false);
    position(0);
  }
  function failure() {
    state(false);
    get('.notice').textContent = 'Audio unavailable. Try the mixer on the DigitalCrate site.';
  }
  function start() {
    const id = ++request;
    get('.notice').textContent = '';
    state(true);
    audio.play().catch(e => {if(id === request && e.name !== 'AbortError') failure()});
  }
  function stop() {
    request++;
    state(false);
    audio.pause();
  }
  art.onclick = play.onclick = () => {if(active) stop(); else start()};
  flip.onclick = () => {
    const resume = active;
    stop();
    index = 1-index;
    target = null;
    audio.src = 'assets/'+names[index].toLowerCase()+'.mp3';
    get('.notice').textContent = '';
    player.classList.remove('turn');
    void art.offsetWidth;
    player.classList.add('turn');
    paint();
    if(resume) start();
  };
  slider.oninput = () => {
    const t = Number(slider.value);
    position(t);
    if(audio.readyState) audio.currentTime = t;
    else {
      if(target === null) audio.preload = 'metadata';
      target = t;
    }
  };
  audio.onloadedmetadata = () => {
    if(target !== null) {audio.currentTime=target; position(target); target=null}
  };
  audio.ontimeupdate = () => {if(target === null) position(audio.currentTime)};
  audio.onpause = () => {if(audio.paused) state(false)};
  audio.onended = () => {stop(); audio.currentTime=0; position(0)};
  audio.onerror = failure;
  window.addEventListener('pagehide',stop);
  paint();
  audio.controls = false;
  art.hidden = false;
  get('.transport').hidden = false;
})();
