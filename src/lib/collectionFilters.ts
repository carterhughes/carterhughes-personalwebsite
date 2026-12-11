export interface CollectionFilterState {
  featured: boolean;
  search: string;
  tags: string[];
  values: Record<string, string>;
}

export const COLLECTION_FILTER_MIN_ITEMS = 6;

export const shouldShowCollectionFilters = (itemCount: number): boolean =>
  itemCount >= COLLECTION_FILTER_MIN_ITEMS;

export const getCollectionFilterState = (
  form: HTMLFormElement,
): CollectionFilterState => {
  const featuredControl = form.elements.namedItem('featured');
  const searchControl = form.elements.namedItem('search');
  const values: Record<string, string> = {};

  form.querySelectorAll<HTMLSelectElement>('select[data-url-filter]').forEach((control) => {
    values[control.name] = control.value;
  });

  return {
    featured: featuredControl instanceof HTMLInputElement && featuredControl.checked,
    search:
      searchControl instanceof HTMLInputElement
        ? searchControl.value.trim().toLocaleLowerCase()
        : '',
    tags: [
      ...form.querySelectorAll<HTMLInputElement>('input[name="tag"]:checked'),
    ].map(({ value }) => value),
    values,
  };
};
