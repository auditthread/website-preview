for (const figure of document.querySelectorAll('.bio-composition')) {
  const art = figure.querySelector('img');
  // Reserve both phrases at full width so the mark and the first line stay
  // anchored as the second line types, including at narrow widths.
  let start = 9680;
  for (const phrase of figure.querySelectorAll('.bio-phrase')) {
    const letters = Array.from(phrase.textContent, character => {
      const letter = document.createElement('span');
      letter.className = 'bio-letter';
      letter.textContent = character;
      letter.style.setProperty('--at', start + 'ms');
      start += 48;
      return letter;
    });
    phrase.replaceChildren(...letters);
    start += 470;
  }
  figure.classList.add('is-timed');

  const loaded = art.complete ? Promise.resolve() : new Promise(resolve => {
    art.addEventListener('load', resolve, {once: true});
    art.addEventListener('error', resolve, {once: true});
  });
  const inView = new Promise(resolve => {
    if (!('IntersectionObserver' in window)) { resolve(); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        resolve();
      }
    }, {threshold: .15});
    observer.observe(figure);
  });
  // Play the finding once the illustration is visible, then keep the decision line on screen.
  Promise.all([loaded, inView]).then(() => figure.classList.add('motion-ready'));
}
