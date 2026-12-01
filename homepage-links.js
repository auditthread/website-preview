// Old homepage bookmarks still take visitors to the corresponding part of the site.
const movedSections = new Map([
  ['approach', '/platform/#approach'], ['approach-title', '/platform/#approach'],
  ['testing', '/security/#controls'], ['testing-title', '/security/#controls'],
  ['workflows', '/workflows/'], ['teams', '/workflows/'],
  ['workflow-manufacturing', '/workflows/#workflow-change'],
  ['workflow-validation', '/workflows/#workflow-engineering'],
  ['team', '/about/'], ['about', '/about/'], ['team-title', '/about/'], ['contact', '/contact/'], ['contact-title', '/contact/'],
  ['what-title', '#what-we-do'], ['pilot', '#demo'], ['pilot-title', '#demo-title'], ['why-now', '#demo'], ['why-title', '#demo'],
  ['problem', '#demo'], ['problem-title', '#demo'], ['projects-title', '/workflows/'],
  ['proof-title', '/security/'],
  ['platform-preview', '#platform'], ['platform-preview-tab', '#platform'],
  ['word-preview', '#for-word'], ['word-preview-tab', '#for-word'],
  ['review-title', '#workspace-title'], ['project-workflows', '/workflows/'], ['assignment-heading', '#products']
]);
for (const oldView of ['assessment', 'scope', 'source']) {
  movedSections.set(oldView + '-tab', '#workspace-title');
  movedSections.set(oldView + '-view', '#workspace-title');
}
for (const number of ['014', '031', '052']) {
  movedSections.set('sop-' + number + '-tab', '#workspace-title');
  movedSections.set('point-' + number, '#workspace-title');
}
const workflows = ['change', 'quality', 'audit', 'new-document', 'periodic', 'transfer', 'handover', 'integration', 'engineering'];
for (const name of workflows) movedSections.set('workflow-' + name, '/workflows/#workflow-' + name);

function followMovedSection() {
  const next = movedSections.get(location.hash.slice(1));
  if (next) location.replace(next);
}
window.addEventListener('hashchange', followMovedSection);
followMovedSection();
