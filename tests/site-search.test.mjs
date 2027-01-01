import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeSearchText, searchSiteItems } from '../src/lib/siteSearchClient.ts';
import { sitePages } from '../src/config/site.ts';

test('normalizes geospatial search text', () => {
  assert.equal(normalizeSearchText('Geospatial'), 'geospatial');
});

test('ranks the geospatial blog above generic Projects', () => {
  const items = [
    {
      title: 'Projects',
      description: 'Data engineering and spatial analytics projects for public-sector systems.',
      href: '/projects/',
      category: 'Page',
      searchText: 'projects data engineering spatial analytics projects public sector systems',
    },
    {
      title: 'Exploration of GeoPandas vs. SedonaDB vs. DuckDB',
      description: 'Comparing GeoPandas, SedonaDB, and DuckDB for geospatial analysis.',
      href: '/blog/20260208-exploration-of-geopandas-sedonadb-duckdb/',
      category: 'Writing',
      searchText: 'exploration geopandas sedonadb duckdb comparing geospatial analysis spatial joins',
    },
  ];

  const matches = searchSiteItems(items, 'geospatial');
  assert.equal(matches[0]?.title, 'Exploration of GeoPandas vs. SedonaDB vs. DuckDB');
});

test('Projects metadata matches the visible index introduction', () => {
  const visibleIntro =
    'Project work in civic tech, data engineering, and spatial analytics.';
  assert.equal(sitePages.projects.description, visibleIntro);
});
