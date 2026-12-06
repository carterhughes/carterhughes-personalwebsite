export interface SearchItem {
  title: string;
  description: string;
  href: string;
  category: string;
  searchText: string;
}

export const normalizeSearchText = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .toLocaleLowerCase();

export const searchSiteItems = (
  items: SearchItem[],
  rawQuery: string,
): Array<SearchItem & { score: number }> => {
  const query = normalizeSearchText(rawQuery);
  const terms = query.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  return items
    .map((item) => {
      const searchTokens = [...new Set(item.searchText.split(/\s+/).filter(Boolean))];
      if (!terms.every((term) => searchTokens.some((token) => token.startsWith(term)))) {
        return null;
      }

      const title = normalizeSearchText(item.title);
      const description = normalizeSearchText(item.description);
      let score = 1;
      if (title === query) score += 100;
      if (title.startsWith(query)) score += 60;
      if (title.includes(query)) score += 35;
      if (description.includes(query)) score += 25;
      if (item.searchText.includes(query)) {
        score += 45;
        if (item.category === 'Page' || item.category === 'Personal') score += 25;
      }
      return { ...item, score };
    })
    .filter((item): item is SearchItem & { score: number } => item !== null)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
};

export const getSearchResultHref = (href: string, query: string): string => {
  const url = new URL(href, window.location.origin);
  url.searchParams.set('search', query.trim());
  return `${url.pathname}${url.search}${url.hash}`;
};
