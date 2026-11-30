(() => {
  const compact = window.matchMedia('(max-width: 480px)');
  document.querySelectorAll('[data-tabs]').forEach(group => {
    const list = group.querySelector(':scope > [data-tab-list]');
    const tabs = [...list.querySelectorAll('a')];
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    function select(current) {
      tabs.forEach((tab, i) => {
        const selected = tab === current;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        panels[i].hidden = !selected;
      });
    }
    function setOrientation() {
      const vertical = list.dataset.orientation === 'vertical' && !compact.matches;
      list.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');
    }
    list.setAttribute('role', 'tablist');
    group.dataset.enhanced = '';
    setOrientation();
    if (list.dataset.orientation) compact.addEventListener('change', setOrientation);
    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', tab.id);
      panels[i].tabIndex = 0;
      tab.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(tab);
      });
    });
    list.addEventListener('keydown', event => {
      const index = tabs.indexOf(event.target);
      if (index < 0) return;
      const vertical = list.getAttribute('aria-orientation') === 'vertical';
      let next;
      switch (event.key) {
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        case vertical ? 'ArrowUp' : 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case vertical ? 'ArrowDown' : 'ArrowRight': next = (index + 1) % tabs.length; break;
        default: return;
      }
      event.preventDefault();
      select(tabs[next]);
      tabs[next].focus();
    });
    select(tabs.find(tab => tab.hash === window.location.hash) || tabs[0]);
  });

  document.querySelectorAll('[data-open-output]').forEach(link => {
    const viewer = document.getElementById(link.dataset.openOutput || 'product-output');
    if (!viewer || typeof viewer.showModal !== 'function') return;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      viewer.showModal();
    });
  });
  document.querySelectorAll('dialog').forEach(viewer => {
    viewer.querySelector('[data-close-output]')?.addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
      if (event.target !== viewer) return;
      const bounds = viewer.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
    });
  });
  const menu = document.querySelector('.home-menu');
  if (menu) {
    const trigger = menu.querySelector('.mobile-workflows-toggle');
    const links = document.getElementById('mobile-workflow-links');
    function setWorkflows(open) {
      trigger.setAttribute('aria-expanded', String(open));
      links.hidden = !open;
    }
    trigger.hidden = false;
    setWorkflows(false);
    trigger.addEventListener('click', () => setWorkflows(links.hidden));
    menu.addEventListener('toggle', () => {
      if (!menu.open) setWorkflows(false);
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (!links.hidden) {
        setWorkflows(false);
        trigger.focus();
      } else {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }
})();

const navGroups = document.querySelectorAll('.nav-group');
for (const menu of navGroups) {
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.stopPropagation();
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
}
document.addEventListener('click', event => {
  for (const menu of navGroups) {
    if (!menu.contains(event.target)) menu.open = false;
  }
});
