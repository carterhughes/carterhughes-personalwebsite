const article = document.querySelector<HTMLElement>('.content-detail');
const resources = article?.querySelector<HTMLElement>('.detail-resources');
const links = resources?.querySelector<HTMLElement>('.detail-links');
const prose = article?.querySelector<HTMLElement>('.prose');
const mobile = window.matchMedia('(max-width: 620px)');

const syncContentDetailOrder = () => {
  if (!article || !resources || !prose) return;

  if (mobile.matches) {
    if (links) article.append(links, prose, resources);
    else article.append(prose, resources);
  } else {
    if (links) resources.prepend(links);
    article.append(resources, prose);
  }
};

syncContentDetailOrder();
mobile.addEventListener('change', syncContentDetailOrder);
