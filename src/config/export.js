export const EXPORT_FILES = {
  guide: 'thesis-defense-study.docx',
  committee: 'thesis-defense-committee.pptx',
  rehearsal: 'thesis-defense-rehearsal.pptx',
  committeePdf: 'thesis-defense-committee.pdf',
  rehearsalPdf: 'thesis-defense-rehearsal.pdf'
};
export const MIME = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  pdf: 'application/pdf'
};
export const DOCUMENT_THEME = {
  font: 'Arial', ink: '18352E', accent: '176B58', muted: '52657A',
  pageWidth: 11906, pageHeight: 16838, margin: 1134
};
import { SLIDE_THEME as S } from './slides.js';
export const DECK = {
  width: 12192000, height: 6858000, font: 'Arial',
  committee: { background:S.paper, ink:S.ink, accent:S.teal, muted:S.muted, card:S.card, onAccent:S.onDark },
  rehearsal: { background:S.deep, ink:S.onDark, accent:S.aqua, muted:S.lightMuted, card:S.navy, onAccent:S.deep }
};

export const STATIC_PRESENTATIONS = {
  committee: {pptx:'documents/presentations/committee-v16.pptx',pdf:'documents/presentations/committee-v16.pdf'},
  rehearsal: {pptx:'documents/presentations/rehearsal.pptx',pdf:'documents/presentations/rehearsal.pdf'}
};

export const COMMITTEE_PREVIEW = {path:'assets/images/committee-preview-v16.jpg',width:640,height:360,columns:5,rows:6};

export const COMPONENT_LIBRARY = 'documents/presentations/visual-assets-part1.zip';
export const COMPONENT_LIBRARY_PART2 = 'documents/presentations/visual-assets-part2.zip';
