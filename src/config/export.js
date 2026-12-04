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
  committee: {pptx:'documents/presentations/committee-v14.pptx',pdf:'documents/presentations/committee-v14.pdf'},
  rehearsal: {pptx:'documents/presentations/rehearsal.pptx',pdf:'documents/presentations/rehearsal.pdf'}
};

export const COMMITTEE_PREVIEW = { path:'assets/images/committee-preview-v14.jpg', width:800,height:450,columns:4,rows:9 };

export const COMPONENT_LIBRARY = 'documents/presentations/component-library-v14.zip';
