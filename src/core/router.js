import { ROUTE_IDS,SECTION_IDS } from '../config/app.js';
import { homePage } from '../pages/home.js';
import { libraryPage } from '../pages/library.js';
import { studyPage } from '../pages/study.js';
import { questionsPage } from '../pages/questions.js';
import { presentationMenu,presentationPage } from '../pages/presentations.js';
import { practicePage } from '../pages/practice.js';
import { filesPage } from '../pages/files.js';

const renderers={
  home:homePage,library:libraryPage,questions:questionsPage,critical:questionsPage,quiz:questionsPage,practice:practicePage,'practice-session':questionsPage,
  presentation:presentationMenu,committee:presentationPage,rehearsal:presentationPage,files:filesPage
};
for(const route of SECTION_IDS)renderers[route]=studyPage;

export function routeFromHash(hash){
  const route=String(hash||'').replace(/^#/,'');
  return ROUTE_IDS.includes(route)?route:'home';
}
export function renderRoute(ctx,route){return (renderers[route]||homePage)(ctx,route);}
