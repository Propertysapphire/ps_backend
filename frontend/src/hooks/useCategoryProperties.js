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
        const [catRes, projRes] = await Promise.all([
          fetchCategories({ status: true, limit: 50 }, { signal }),
          fetchProjects({ limit: 50, sortBy: 'newest' }, { signal }),
        ]);
        if (signal.aborted) return;

        const matchingCat = (catRes?.items || []).find(
          (cat) => matchCategoryBucket(cat.name) === bucketName,
        );

        const mapped = (projRes?.items || [])
          .map(mapProjectToFrontend)
          .filter(Boolean)
          .filter((item) =>
            matchingCat
              ? item.categoryId === matchingCat.id
              : matchCategoryBucket(item.category) === bucketName,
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
