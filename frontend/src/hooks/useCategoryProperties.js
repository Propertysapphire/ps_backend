import { useCallback, useEffect, useState } from 'react';
import { fetchCategories, fetchProjects } from '../services/api';
import { mapProjectToFrontend, matchCategoryBucket } from '../services/propertyMapper';

export function useCategoryProperties(bucketName) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const catRes = await fetchCategories({ status: true, limit: 100 }, { signal });
        if (signal.aborted) return;

        const matchingCat = (catRes?.items || []).find(
          (cat) => matchCategoryBucket(cat.name) === bucketName,
        );

        const projRes = await fetchProjects(
          {
            categoryId: matchingCat?.id,
            limit: 100,
            sortBy: 'newest',
          },
          { signal },
        );
        if (signal.aborted) return;

        const mapped = (projRes?.items || [])
          .map(mapProjectToFrontend)
          .filter(Boolean)
          .filter((item) =>
            matchingCat ? true : matchCategoryBucket(item.category) === bucketName,
          );

        setProperties(mapped);
        setLoading(false);
      } catch (err) {
        if (signal.aborted) return;
        setError(err?.message || 'Unable to load properties.');
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [bucketName, refreshTick]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((t) => t + 1);
  }, []);

  return { properties, loading, error, retry };
}
