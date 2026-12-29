'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const nav = one('#nav'), menu = one('.burger'), header = one('#header');
const home = document.body.dataset.page === 'home';

function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
// На узком экране ссылки меню идут в разметке раньше кнопки.
menu.onclick = e => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && e.detail === 0) nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && nav.classList.contains('open')) {
    if (nav.contains(e.target)) menu.focus({preventScroll:true});
    setMenu(false);
  }
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();}
});
header.addEventListener('focusout', e => { if (!header.contains(e.relatedTarget)) setMenu(false); });
matchMedia('(max-width:880px)').addEventListener('change', () => setMenu(false));
// Старые закладки вели к примерам на главной или в Roadmap.
function followOldLink(){
  const key=location.hash.slice(1);
  if(home && key==='features')location.replace('screens.html');
  else if(['home','roadmap'].includes(document.body.dataset.page) &&
    ['bible','notes','books','dictionary','days','stats','storage'].includes(key)){
    location.replace('screens.html#'+key);
  }
}
followOldLink();
window.addEventListener('hashchange',followOldLink);

// С диска открываем локальную сборку. На сайте используем выпуск приложения из config.js.
const release=keliaRelease;
function releaseBase(){
  if(location.protocol==='file:' || ['localhost','127.0.0.1'].includes(location.hostname))
    return '../Kelia-Releases/'+release.tag.replace(/^v/,'')+'/';
  const repo=keliaRepository();
  if(repo)return repo+'/releases/download/'+encodeURIComponent(release.tag)+'/';
  return null;
}
const base=releaseBase();
const exe=one('[data-exe]'),sum=one('[data-sum]');
one('#checksum').textContent=release.sum;
if(base){
  exe.href=base+encodeURIComponent(release.file);
  sum.href=base+'SHA256SUMS.txt';
}else{
  sum.hidden=true;exe.hidden=true;
  one('#download .small').textContent='Установщик пока не опубликован.';
}
// Одна настройка включает сбор на всех страницах. Без неё предлагаем обратную связь.
const fund=one('#fund-link'),share=one('[data-share]'),feedback=one('#feedback');
const fundStatus=one('#fund-status');
// Адреса двух веток Telegram одинаковы на диске и на GitHub Pages.
if(/^https:\/\/[^\s/]/i.test(release.supportURL) && URL.canParse(release.supportURL)){
  one('#support-title').textContent='Поддержать мою семью';
  one('#support-copy').textContent='Если Келья оказалась вам полезна, вы можете помочь моей семье. Спасибо за вашу доброту.';
  feedback.hidden=true;
  fund.href=release.supportURL;
  fund.hidden=false;
}
// Не передаём локальные пути или адреса тестового сервера.
share.hidden=!location.hostname || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
share.onclick=async()=>{
  const url=new URL('./',location.href).href;
  try{await navigator.clipboard.writeText(url);fundStatus.textContent='Ссылка на сайт скопирована.';}
  catch{fundStatus.textContent=url;}
}
function showDialog(dialog){
  if(nav.classList.contains('open')){setMenu(false);menu.focus({preventScroll:true});}
  if(dialog.id==='support')fundStatus.textContent='';
  dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('[data-close]').focus({preventScroll:true});
}
// Без JavaScript ссылка внизу страницы ведёт прямо к выпуску на GitHub.
all('[data-download]').forEach(b=>b.onclick=event=>{
  event.preventDefault();
  showDialog(one('#download'));
});
all('[data-support]').forEach(b=>b.onclick=()=>showDialog(one('#support')));
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(dialog=>{
  let outside=false;
  dialog.addEventListener('pointerdown',e=>outside=e.target===dialog);
  dialog.addEventListener('click',e=>{if(outside&&e.target===dialog)dialog.close()});
});

// Для Roadmap с обратной связью галерея не нужна.
if(one('#viewer'))setupScreens();
function setupScreens(){
  // Сценарии используют общую галерею. Предыдущий снимок остаётся видимым до загрузки нового.
  const byId=new Map(screens.map(s=>[s.id,s]));
  // Исходные описания из screens.js нужны, даже если кадры пункта переопределяют запись.
  const originalById=new Map(byId);
  // У каждой аудитории своя последовательность. Окно просмотра использует тот же порядок.
  const galleries=new Map();
  all('.role-gallery').forEach(gallery=>{
    const button=gallery.querySelector('.screen');
    const frames=[...button.querySelectorAll('[data-frame]')];
    const ids=frames.map(img=>img.dataset.frame);
    const guide=gallery.closest('.role-example').querySelector('.guide-link');
    const caption=gallery.querySelector('.role-caption');
    const key=ids[0];
    frames.forEach(img=>{
      const {frame:id,title,full}=img.dataset;
      // У схем и таблиц есть свои разделы в том же руководстве.
      const target=new URL(guide.href);
      if(img.dataset.help)target.hash='ch-docs-modules-'+img.dataset.help;
      byId.set(id,{id,name:title,alt:img.alt,description:img.alt,full,guide:target.href,link:img.dataset.link || guide.textContent.trim()});
    });
    let current=0;
    function select(index,save=true){
      current=(index+frames.length)%frames.length;
      const img=frames[current];
      const id=ids[current];
      button.dataset.shot=id;
      button.setAttribute('aria-label','Рассмотреть снимок. '+img.dataset.title);
      caption.firstElementChild.textContent=(current+1)+' / '+frames.length;
      caption.lastElementChild.textContent=img.dataset.title;
      if(save)rememberExample({[key]:id});
      // Пока приходит новый файл, оставляем на месте предыдущий кадр.
      const show=()=>{
        if(ids[current]!==id)return;
        frames.forEach(frame=>frame.hidden=frame!==img);
        button.classList.remove('waiting');
      };
      if(img.complete && img.naturalWidth)show();
      else{
        button.classList.add('waiting');
        img.loading='eager';
        img.decode().then(show,show);
      }
    }
    galleries.set(gallery,{ids,select});
    const saved=ids.indexOf(history.state?.[key]);
    if(saved>0)select(saved,false);
    gallery.querySelectorAll('[data-frame-step]').forEach(b=>{
      b.onclick=()=>select(current+Number(b.dataset.frameStep));
    });
    gallery.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const next={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:frames.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      select(next);
    };
    swipe(button,delta=>select(current+delta));
  });
  const url=id=>byId.get(id).full || 'assets/screens/'+byId.get(id).file;
  const pad=n=>String(n).padStart(2,'0');
  // Список разделов в шапке «Функций»: выбор прокручивает к разделу и ставит фокус на его заголовок.
  const sectionMenu=one('.section-menu');
  if(sectionMenu){
    const trigger=sectionMenu.querySelector('.section-trigger');
    const list=sectionMenu.querySelector('.section-list');
    const links=[...list.querySelectorAll('a[data-section]')];
    function toggle(open){
      trigger.setAttribute('aria-expanded',String(open));
      list.hidden=!open;
    }
    trigger.onclick=e=>{
      const open=list.hidden;
      toggle(open);
      if(open && e.detail===0)links[0]?.focus({preventScroll:true});
    };
    links.forEach(link=>{
      link.onclick=e=>{
        e.preventDefault();
        const name=link.dataset.section;
        const target=document.getElementById('title-'+name);
        toggle(false);
        // Адрес меняем через pushState, чтобы прокрутку делал только scrollIntoView (и повторный выбор тоже работал).
        if(location.hash!=='#'+name)history.pushState(null,'','#'+name);
        target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
        target?.focus({preventScroll:true});
      };
      link.onkeydown=e=>{
        const index=links.indexOf(link);
        const next={ArrowDown:index+1,ArrowUp:index-1,Home:0,End:links.length-1}[e.key];
        if(next===undefined)return;
        e.preventDefault();
        links[(next+links.length)%links.length].focus();
      };
    });
    document.addEventListener('click',e=>{
      if(!list.hidden && !sectionMenu.contains(e.target))toggle(false);
    });
    sectionMenu.addEventListener('keydown',e=>{
      if(e.key==='Escape' && !list.hidden){
        e.preventDefault();
        toggle(false);
        trigger.focus();
      }
    });
  }
  // Сохраняем выбранный пример при возврате из руководства.
  function rememberExample(update){
    history.replaceState({...history.state,...update},'');
  }
  const storyGalleries=new Map();
  all('.story').forEach(story=>{
    const choices=[...story.querySelectorAll('button[data-choice]')],shot=story.querySelector('.screen');
    // Если у раздела несколько снимков на один пункт, они лежат картинками с data-frame.
    const frames=[...shot.querySelectorAll('[data-frame]')];
    const pager=story.querySelector('.story-pager');
    const caption=pager?.querySelector('.story-caption');
    let current=0,sequence=0,currentFrames=[],frameIndex=0;
    function registerFrame(img){
      const id=img.dataset.frame;
      const guide=choices[current]?.closest('.story-item')?.querySelector('.guide-link');
      byId.set(id,{
        id,
        name:img.dataset.title||img.alt,
        alt:img.alt,
        description:img.dataset.description||originalById.get(id)?.description||img.alt,
        full:img.dataset.full||'',
        guide:guide?.href||'',
        link:guide?.textContent.trim()||img.dataset.title||''
      });
    }
    // Показываем один кадр выбранного пункта и обновляем подпись «1 / 2».
    function showFrame(index){
      if(!currentFrames.length)return;
      frameIndex=(index+currentFrames.length)%currentFrames.length;
      const img=currentFrames[frameIndex],id=img.dataset.frame;
      shot.dataset.shot=id;
      shot.setAttribute('aria-label','Рассмотреть снимок. '+(img.dataset.title||img.alt));
      if(pager){
        pager.hidden=currentFrames.length<2;
        if(caption){
          caption.firstElementChild.textContent=(frameIndex+1)+' / '+currentFrames.length;
          caption.lastElementChild.textContent=img.dataset.title||'';
        }
      }
      const show=()=>{
        if(currentFrames[frameIndex]!==img)return;
        frames.forEach(frame=>frame.hidden=frame!==img);
        shot.classList.remove('waiting');
      };
      if(img.complete && img.naturalWidth)show();
      else{
        shot.classList.add('waiting');
        img.loading='eager';
        img.decode().then(show,show);
      }
    }
    function select(index){
      current=(index+choices.length)%choices.length;
      const choice=choices[current].dataset.choice;
      choices.forEach((button,i)=>{
        button.setAttribute('aria-expanded',String(i===current));
        document.getElementById(button.getAttribute('aria-controls')).hidden=i!==current;
      });
      if(frames.length){
        currentFrames=frames.filter(img=>img.dataset.choice===choice);
        currentFrames.forEach(registerFrame);
        storyGalleries.set(story,{ids:currentFrames.map(img=>img.dataset.frame),select:showFrame});
        showFrame(0);
        rememberExample({[story.id]:choice});
        return;
      }
      const scene=byId.get(choice);
      rememberExample({[story.id]:scene.id});
      const request=++sequence;
      // Нажатие во время загрузки открывает уже выбранный пример.
      shot.dataset.shot=scene.id;
      shot.setAttribute('aria-label','Рассмотреть снимок. '+scene.name);
      shot.classList.add('waiting');
      const next=new Image();
      next.alt=scene.alt;
      const update=()=>{
        if(sequence!==request)return;
        shot.querySelector('img').replaceWith(next);
        shot.classList.remove('waiting');
      };
      next.onload=update;
      next.onerror=()=>{next.alt='Не удалось открыть снимок. '+scene.name;update();};
      // Как и в первом кадре, браузер выбирает файл под ширину колонки и плотность экрана.
      if(scene.preview){
        next.sizes='(max-width: 880px) 89vw, min(57vw, 820px)';
        next.srcset='assets/screens/'+scene.preview+' 1280w, '+url(scene.id)+' '+scene.width+'w';
      }
      next.src=url(scene.id);
    }
    pager?.querySelectorAll('[data-frame-step]').forEach(b=>{
      b.onclick=()=>showFrame(frameIndex+Number(b.dataset.frameStep));
    });
    story.querySelector('.story-pic')?.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||currentFrames.length<2)return;
      const next={ArrowLeft:frameIndex-1,ArrowRight:frameIndex+1,Home:0,End:currentFrames.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      showFrame(next);
    });
    const saved=choices.findIndex(btn=>btn.dataset.choice===history.state?.[story.id]);
    if(saved>0)select(saved);
    else if(frames.length)select(0);
    choices.forEach((b,i)=>b.onclick=()=>{if(current!==i)select(i)});
  });

  // Выбор роли меняет текст, снимок и ссылку на инструкцию одновременно.
  const roles=one('.audiences');
  if(roles){
    const tabs=[...roles.querySelectorAll('[role=tab]')];
    const panels=tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
    function selectRole(index,save=true){
      tabs.forEach((tab,i)=>{
        tab.tabIndex=i===index?0:-1;
        tab.setAttribute('aria-selected',String(i===index));
        panels[i].inert=i!==index;
        panels[i].setAttribute('aria-hidden',String(i!==index));
      });
      if(save)rememberExample({audience:tabs[index].dataset.choice});
    }
    const saved=tabs.findIndex(tab=>tab.dataset.choice===history.state?.audience);
    if(saved>0)selectRole(saved,false);
    tabs.forEach((tab,i)=>{
      tab.onclick=()=>selectRole(i);
      tab.onkeydown=e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        const key={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
        if(key===undefined)return;
        e.preventDefault();
        const next=(key+tabs.length)%tabs.length;
        selectRole(next);
        tabs[next].focus();
      };
    });
  }

  // Масштабируем исходный снимок, чтобы на маленьком экране можно было прочитать текст.
  const viewer=one('#viewer'),viewport=one('.viewport'),zoomButton=one('[data-zoom]'),large=one('#large');
  let playlist=[],position=0,reelMode=false,syncReel,activeStory,activeGallery;
  function zoom(state,x=.5,y=.5){
    zoomButton.setAttribute('aria-pressed',String(state));
    zoomButton.setAttribute('aria-label',state?'Уменьшить':'Увеличить');
    viewport.classList.toggle('zoomed',state);
    viewport.scrollLeft=x*viewport.scrollWidth-viewport.clientWidth/2;
    viewport.scrollTop=y*viewport.scrollHeight-viewport.clientHeight/2;
  }
  function step(direction){
    position=(position+direction+playlist.length)%playlist.length;
    const shot=byId.get(playlist[position]);
    if (reelMode && direction) syncReel(position);
    // При закрытии крупного снимка под ним останется тот же пример.
    if (activeGallery && direction)activeGallery.select(position);
    // Для пункта с несколькими снимками кадр уже переключён выше, отдельный пункт меню искать не нужно.
    if (activeStory && direction)activeStory.querySelector('button[data-choice="'+shot.id+'"]')?.click();
    zoom(false);
    large.src=url(shot.id);
    large.alt=shot.alt;
    one('#shot-guide').href=shot.guide;
    one('#shot-guide span').textContent=shot.link;
    one('#counter').textContent=pad(position+1)+' / '+pad(playlist.length);
    one('#shot-title').textContent=shot.name;
    one('#shot-text').textContent=shot.description;
  }
  all('[data-shot],[data-open]').forEach(b=>b.onclick=()=>{
    const id=b.matches('.all-shots')
      ? one('.track [data-index][tabindex="0"]')?.dataset.shot || b.dataset.open
      : b.dataset.shot;
    reelMode=b.hasAttribute('data-index');
    // Из блока функций листаем примеры только выбранного раздела.
    activeStory=b.closest('.story');
    activeGallery=galleries.get(b.closest('.role-gallery')) || (activeStory && storyGalleries.get(activeStory));
    if (reelMode) playlist=all('[data-index]').map(s=>s.dataset.shot);
    else if (activeGallery) playlist=activeGallery.ids;
    else if (activeStory) playlist=[...activeStory.querySelectorAll('button[data-choice]')].map(s=>s.dataset.choice);
    else playlist=screens.map(s=>s.id);
    position=playlist.indexOf(id);
    step(0);
    showDialog(viewer);
  });
  all('[data-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
  zoomButton.onclick=()=>zoom(!viewport.classList.contains('zoomed'));
  large.onclick=e=>{
    const r=large.getBoundingClientRect();
    zoom(!viewport.classList.contains('zoomed'),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  };
  viewer.addEventListener('keydown',e=>{
    if(viewport.classList.contains('zoomed') && e.target===viewport)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}
  });
  // Тот же горизонтальный жест на миниатюре и в просмотрщике. Прокрутку страницы не блокируем.
  function swipe(target,move){
    let touch;
    target.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
    target.addEventListener('touchcancel',()=>{touch=null},{passive:true});
    target.addEventListener('touchend',e=>{
      if(!touch)return;
      const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
      touch=null;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);
    },{passive:true});
  }
  swipe(viewport,delta=>{if(!viewport.classList.contains('zoomed'))step(delta)});
  // Храним позицию в долях кадра. При смене направления продолжаем с видимого места.
  function setupReel(){
    const reel=one('.reel'),track=one('.track'),film=one('.film');
    const slides=all('[data-index]'),keys=all('[data-jump]'),n=slides.length;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let current=0,destination=0,tick=0,start=0,from=0,drag=null,blockClick=false;
    const wrap=v=>((v%n)+n)%n;
    const distance=(item,origin)=>wrap(item-origin+n/2)-n/2;
    function draw(value){
      current=value;
      slides.forEach((slide,i)=>{
        const slot=distance(i,value),abs=Math.abs(slot);
        slide.style.visibility=abs>2?'hidden':'';
        if(abs>2)return;
        // В покое рисуем центральный снимок напрямую, без трансформации слоя.
        slide.style.transform=slot===0?'none':'';
        slide.style.setProperty('--slot',slot);
        const emphasis=.5+.5*Math.cos(Math.PI*Math.min(1,abs));
        slide.style.setProperty('--size',.92+.08*emphasis);
        slide.style.opacity=.58+.42*emphasis;
      });
    }
    function announce(index){
      const focus=track.contains(document.activeElement);
      slides[index].removeAttribute('aria-hidden');
      if(focus)slides[index].focus({preventScroll:true});
      keys.forEach((button,i)=>{
        const selected=i===index;
        button.setAttribute('aria-pressed',String(selected));
        slides[i].tabIndex=selected?0:-1;
        if(selected)slides[i].removeAttribute('aria-hidden');
        else slides[i].setAttribute('aria-hidden','true');
      });
      one('.caption').textContent=keys[index].getAttribute('aria-label');
    }
    function frame(now){
      const t=Math.min(1,Math.max(0,(now-start)/440));
      draw(from+(destination-from)*(1-(1-t)**4));
      tick=t<1?requestAnimationFrame(frame):0;
    }
    function go(target,instant=false){
      cancelAnimationFrame(tick);
      destination=target;
      from=current;
      start=performance.now();
      announce(wrap(destination));
      if(instant || reduce.matches || current===destination){
        draw(destination);
        tick=0;
      }else tick=requestAnimationFrame(frame);
    }
    const choose=i=>go(destination+distance(i,destination));
    keys.forEach((btn,i)=>btn.onclick=()=>choose(i));
    all('[data-shift]').forEach(btn=>btn.onclick=()=>go(destination+Number(btn.dataset.shift)));
    reel.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
      e.preventDefault();
      go(destination+(e.key==='ArrowLeft'?-1:1));
      if(e.target.hasAttribute('data-jump'))keys[wrap(destination)].focus({preventScroll:true});
    });
    // Клик по боковому кадру листает ленту. После жеста не открываем полноэкранный просмотр.
    track.addEventListener('click',e=>{
      const slide=e.target.closest('[data-index]');
      if(!slide)return;
      if(blockClick && e.detail){e.stopPropagation();blockClick=false;return;}
      const i=Number(slide.dataset.index);
      if(i!==wrap(destination)){e.stopPropagation();choose(i);}
    },true);
    track.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      blockClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,width:track.clientWidth,active:false,v:0};
    });
    track.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.active){
        if(Math.abs(dx)<6 || Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
        drag.active=true;blockClick=true;
        track.setPointerCapture(e.pointerId);
        cancelAnimationFrame(tick);
        film.classList.add('dragging');
        drag.base=current;
      }
      const dt=e.timeStamp-drag.time;
      if(dt>0)drag.v=(e.clientX-drag.last)/dt;
      drag.last=e.clientX;drag.time=e.timeStamp;
      draw(drag.base-dx/drag.width);
    });
    function end(e){
      if(!drag||drag.id!==e.pointerId)return;
      const d=drag;drag=null;
      if(!d.active)return;
      film.classList.remove('dragging');
      const v=e.type==='pointerup' && e.timeStamp-d.time<90 ? d.v : 0;
      const push=Math.max(-.55,Math.min(.55,v*170/d.width));
      const drift=Math.min(1,Math.max(-1,(d.x-d.last)/d.width))*1.48;
      const dest=Math.round(d.base+drift-push);
      go(Math.round(d.base)+Math.sign(dest-Math.round(d.base)));
    }
    track.addEventListener('pointerup',end);
    track.addEventListener('pointercancel',end);
    // На сенсорном экране захват переходит от картинки к ленте. Событие от
    // картинки всплывает сюда уже в начале свайпа и не должно завершать жест.
    track.addEventListener('lostpointercapture',e=>{if(e.target===track)end(e);});
    track.addEventListener('pointerleave',e=>{if(drag && !drag.active && drag.id===e.pointerId)drag=null;});
    // Горизонтальный свайп трекпада. Вертикальная прокрутка остаётся у страницы.
    let lastWheel=0;
    film.addEventListener('wheel',e=>{
      if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)||!e.deltaX)return;
      e.preventDefault();
      if(e.timeStamp-lastWheel>160 || !lastWheel)go(destination+Math.sign(e.deltaX));
      lastWheel=e.timeStamp;
    },{passive:false});
    draw(0);
    track.classList.add('ready');
    // В просмотрщике кадры идут в том же порядке, что и на главной.
    syncReel=i=>go(destination+distance(i,destination),true);
    viewer.addEventListener('close',()=>{
      if(reelMode&&!viewer.open)slides[position].focus({preventScroll:true});
      // При листании в диалоге прежний снимок мог стать скрытым.
      if(roles && activeGallery && !viewer.open){
        roles.querySelector('.role-example:not([inert]) .screen')?.focus({preventScroll:true});
      }
      if(!roles && activeStory && activeGallery && !viewer.open){
        activeStory.querySelector('.screen')?.focus({preventScroll:true});
      }
    });
  }
  // Ссылки в описаниях функций переходят к нужному пункту и сразу раскрывают его.
  all('[data-reveal-choice]').forEach(link=>{
    link.onclick=e=>{
      const section=document.getElementById(link.dataset.revealSection||'');
      const button=section?.querySelector('button[data-choice="'+link.dataset.revealChoice+'"]');
      if(!button)return;
      e.preventDefault();
      button.click();
      section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      button.focus({preventScroll:true});
    };
  });
  if(home)setupReel();
}

// Переключатель работает только внутри примера и не перехватывает стрелки галереи.
function setupNoteExample(){
  const group=one('.note-switch');
  if(!group)return;
  const buttons=[...group.querySelectorAll('button')];
  const views=buttons.map(button=>document.getElementById(button.getAttribute('aria-controls')));
  function select(index){
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      views[i].setAttribute('aria-hidden',String(i!==index));
      views[i].inert=i!==index;
    });
  }
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>select(i));
    button.addEventListener('keydown',e=>{
      if(e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const next=(i+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;
      select(next);
      buttons[next].focus({preventScroll:true});
    });
  });
  group.hidden=false;
}
if(home)setupNoteExample();

// Заголовок «Философия создания»: строки меняются посимвольно, как подсказка в умном поиске Кельи.
function setupPhilosophy(){
  const box=one('[data-philosophy-lines]');
  if(!box)return;
  const items=(box.dataset.philosophyLines||'').split('|').map(s=>s.trim()).filter(Boolean);
  if(items.length<2)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let current=0,timer=0;
  function makeLine(index,out){
    const line=document.createElement('span');
    line.className='philosophy-hint-line';
    if(out)line.dataset.out='true';
    [...items[index%items.length]].forEach((char,i)=>{
      const letter=document.createElement('span');
      letter.textContent=char;
      letter.style.animationDelay=(i*12)+'ms';
      line.append(letter);
    });
    return line;
  }
  function show(index){
    const old=box.querySelector('.philosophy-hint-line:not([data-out])');
    if(old){
      old.dataset.out='true';
      setTimeout(()=>old.remove(),260);
    }
    box.append(makeLine(index,false));
    current=index;
  }
  function start(){
    clearInterval(timer);
    if(reduce.matches || document.hidden)return;
    timer=setInterval(()=>show(current+1),4500);
  }
  function reset(){
    clearInterval(timer);
    box.replaceChildren(makeLine(0,false));
    current=0;
    start();
  }
  reset();
  reduce.addEventListener('change',reset);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)clearInterval(timer);
    else start();
  });
}
if(home)setupPhilosophy();

// Кнопка «Все обновления» на Roadmap раскрывает блок вышедших обновлений над таймлайном.
function setupRoadmapUpdates(){
  const button=one('#all-updates-toggle'), panel=one('#v0-1-0');
  if(!button||!panel)return;
  button.onclick=()=>{
    const open=panel.hidden;
    panel.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  };
}
setupRoadmapUpdates();
