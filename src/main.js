import { ROUTE_IDS,STORAGE } from './config/app.js';
import { el,action } from './core/dom.js';
import { initLocale,t } from './core/i18n.js';
import { initTheme } from './core/theme.js';
import { loadContent } from './core/content.js';
import { read,write,loadProgress } from './core/storage.js';
import { routeFromHash,renderRoute } from './core/router.js';
import { buildHeader,bottomNavigation } from './components/navigation.js';
import { createOfflineManager } from './services/offline.js';
import { preloadSlideArtwork } from './services/export/slide-assets.js';
import { clampIndex } from './utils/text.js';

const app=document.getElementById('app');

async function boot(){
  initTheme();
  const locale=await initLocale();
  app.replaceChildren(el('div',{className:'empty-state',text:t('app.loading'),attrs:{role:'status'}}));
  const [data]=await Promise.all([loadContent(locale),preloadSlideArtwork()]);
  let route=routeFromHash(location.hash);
  const storedPositions=read(STORAGE.positions,{});
  const state={progress:loadProgress(data.questions),positions:storedPositions&&typeof storedPositions==='object'?storedPositions:{},searches:{},filters:{}};
  const view=el('main',{attrs:{id:'content',tabindex:'-1'}}),navSlot=el('div',{className:'nav-slot'});
  const ctx={
    data,state,offline:null,
    setPosition(id,index){state.positions[id]=index;write(STORAGE.positions,state.positions);},
    mark(id,value){state.progress[id]=value;write(STORAGE.progress,state.progress);},
    navigate(id){
      if(!ROUTE_IDS.includes(id))return;
      if(route===id)ctx.render();
      else location.hash=id;
    },
    render(){
      app.dataset.route=route;view.dataset.route=route;
      document.title=t('app.name')+' — '+t('route.'+route);
      view.replaceChildren(renderRoute(ctx,route));
      navSlot.replaceChildren(bottomNavigation(ctx,route));
    }
  };
  ctx.offline=createOfflineManager(()=>{
    state.progress={};state.positions={};state.searches={};state.filters={};
    route='home';history.replaceState(null,'','#home');ctx.render();
  });
  app.replaceChildren(buildHeader(ctx),view,navSlot);
  window.addEventListener('hashchange',()=>{
    const previous=route;route=routeFromHash(location.hash);
    if(previous!==route&&state.filters[previous]){
      state.filters[previous].revealed=false;state.filters[previous].answerPage=0;
    }
    ctx.render();
  });
  document.addEventListener('keydown',event=>{
    if(!['committee','rehearsal'].includes(route)||event.target?.matches?.('input,select,textarea,button'))return;
    const slides=route==='committee'?data.committeePresentations:data.presentations;
    const last=slides.length-1,current=clampIndex(state.positions[route],slides.length);
    let next=current;
    if(['ArrowRight','PageDown',' '].includes(event.key))next=current+1;
    else if(['ArrowLeft','PageUp'].includes(event.key))next=current-1;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=last;
    else return;
    event.preventDefault();ctx.setPosition(route,clampIndex(next,slides.length));ctx.render();
  });
  ctx.render();
}

boot().catch(error=>{
  console.error(error);
  app.replaceChildren(el('div',{className:'empty-state',attrs:{role:'alert'}},[
    el('p',{text:t('app.error')}),action(t('common.retry'),()=>location.reload(),{className:'button primary'})
  ]));
});
