import { useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Hook to handle mobile back navigation properly
 * Prevents the app from closing when user swipes back on mobile
 */
export const useMobileBackNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Push an initial state when the app loads to create a history entry
    // This prevents the first back swipe from closing the app
    const handleInitialLoad = () => {
      if (window.history.state === null || !window.history.state.appState) {
        window.history.replaceState({ appState: true, path: location.pathname }, '');
      }
    };

    handleInitialLoad();
  }, [location.pathname]);

  // Handle the popstate event (back button/gesture)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // If we're at the root and there's no app state, push a new state
      // to prevent closing the app
      if (location.pathname === '/' && (!event.state || !event.state.appState)) {
        window.history.pushState({ appState: true, path: '/' }, '', '/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [location.pathname]);

  // Function to navigate back within the app
  const goBack = useCallback(() => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/');
    }
  }, [navigate]);

  return { goBack, canGoBack: location.pathname !== '/' };
};
