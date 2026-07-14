
import { useLocation } from "react-router-dom";

export const useNavigationHelpers = () => {
  const location = useLocation();
  
  // Function to check if a specific link is currently active
  const isLinkActive = (path: string) => {
    const currentPath = location.pathname;
    const currentSearch = location.search;
    
    // For paths with query parameters (tabs)
    if (path.includes('?')) {
      const [pathPart, queryPart] = path.split('?');
      
      // Check if the path matches first
      if (currentPath !== pathPart) {
        return false;
      }
      
      // Then check if the tab parameter matches
      const tabParam = new URLSearchParams(queryPart).get('tab');
      const currentTabParam = new URLSearchParams(currentSearch).get('tab');
      
      // If no tab specified in URL but there is one in the link, or vice versa
      if ((!currentTabParam && tabParam) || (currentTabParam && !tabParam)) {
        return false;
      }
      
      // Both have tab parameters, check if they match
      return tabParam === currentTabParam;
    }
    
    // For plain paths without query parameters
    return currentPath === path;
  };

  return { isLinkActive };
};
