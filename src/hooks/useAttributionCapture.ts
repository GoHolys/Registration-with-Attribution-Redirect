import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { captureAttributionFromSearch } from '../lib/attribution';

export function useAttributionCapture({ isRegistered }: { isRegistered: boolean }) {
  const location = useLocation();

  useEffect(() => {
    captureAttributionFromSearch({
      search: location.search,
      isRegistered,
    });
  }, [isRegistered, location.search]);
}
