const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !prefersStill) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  document.documentElement.classList.add('js');
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
}

document.querySelectorAll('[data-egg]').forEach(egg => {
  egg.addEventListener('click', () => {
    egg.classList.add('rewind');
    void egg.offsetWidth;
    egg.classList.remove('rewind');
  });
});
