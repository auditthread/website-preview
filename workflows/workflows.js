// Retain old bookmarks and attribution for links to individual workflows.
(() => {
  const moved = new Map([
    ['#testing', '/security/#controls'], ['#testing-title', '/security/#controls'],
    ['#workflow-quality', '/workflows/regulatory-change/'],
    ['#workflow-change-title', '/workflows/regulatory-change/'],
    ['#workflow-new-document', '/workflows/new-procedures/'],
    ['#workflow-sop-title', '/workflows/new-procedures/'],
    ['#workflow-audit-title', '/workflows/investigations-and-capa/'],
    ['#workflow-engineering', '#project-equipment'],
    ['#workflow-engineering-title', '#project-equipment'],
    ['#workflow-quality-title', '/workflows/regulatory-change/'],
    ['#workflow-new-document-title', '/workflows/new-procedures/'],
    ['#workflow-periodic-title', '/workflows/periodic-review/'],
    ['#approach', '/platform/#approach'], ['#approach-title', '/platform/#approach']
  ]);

  // Project settings now sit alongside the specific task they illustrate.
  for (const [key, destination] of Object.entries({
    transfer: '/platform/#technology-transfer',
    handover: '/workflows/new-procedures/#partner-handover',
    integration: '/workflows/periodic-review/#site-integration'
  })) {
    moved.set('#workflow-' + key, destination);
    moved.set('#workflow-' + key + '-title', destination);
  }

  for (const key of ['change', 'sop', 'audit', 'engineering']) {
    moved.set('#select-workflow-' + key, key === 'engineering' ? '#project-equipment' : '#workflow-' + key);
  }

  function followLink() {
    const destination = moved.get(location.hash);
    if (destination) {
      location.replace(destination);
      return;
    }

    // A bookmark can change while a different project tab is open.
    const panel = document.getElementById(location.hash.slice(1));
    if (panel?.matches('.project-scene[hidden]')) {
      document.getElementById(panel.getAttribute('aria-labelledby'))?.click();
      panel.scrollIntoView({ block: 'start' });
    }
  }

  document.querySelector('.workflow-links').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) window.auditThreadTrack?.('workflow_view', { workflow: link.id });
  });
  followLink();
  window.addEventListener('hashchange', followLink);
})();
