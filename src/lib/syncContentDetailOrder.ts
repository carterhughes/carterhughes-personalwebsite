const article = document.querySelector<HTMLElement>('.content-detail');
const resources = article?.querySelector<HTMLElement>('.detail-resources');
const prose = article?.querySelector<HTMLElement>('.prose');
const mobile = window.matchMedia('(max-width: 620px)');

const syncContentDetailOrder = () => {
  if (!article || !resources || !prose) return;

  if (mobile.matches) {
    article.append(prose, resources);
  } else {
    article.append(resources, prose);
  }
};

syncContentDetailOrder();
mobile.addEventListener('change', syncContentDetailOrder);
