(() => {
  // Avisa ao CSS que o JavaScript está rodando
  document.documentElement.classList.add('js');

  const email = 'vmoreira.tech@gmail.com';
  const header = document.getElementById('header');
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav');
  const toast = document.getElementById('toast');

  // 1. Ano automático no rodapé
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  // 2. Linha embaixo do cabeçalho depois de rolar
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Menu do celular
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // 4. Copiar e-mail
  let toastTimer;
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };

  const fallbackCopy = () => {
    const field = document.createElement('textarea');
    field.value = email;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    field.remove();
    return ok;
  };

  document.querySelectorAll('.js-copy').forEach((button) => {
    const label = button.textContent;
    button.addEventListener('click', async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch (e) {
        ok = fallbackCopy();
      }
      showToast(ok ? 'E-mail copiado: ' + email : email);
      if (ok) {
        button.textContent = 'E-mail copiado';
        setTimeout(() => (button.textContent = label), 2000);
      }
    });
  });

  // 5. Seção atual marcada no menu e 6. entrada suave ao rolar
  const links = [...nav.querySelectorAll('a:not(.btn)')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const middle = { rootMargin: '-45% 0px -50% 0px' };

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) =>
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id)
        );
      });
    }, middle);
    sections.forEach((section) => spy.observe(section));

    const top = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) links.forEach((link) => link.classList.remove('is-active'));
    }, middle);
    top.observe(document.getElementById('inicio'));

    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          reveal.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el, i) => {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add('is-in');
        return;
      }
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      reveal.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
  }
})();