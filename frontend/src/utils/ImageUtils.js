export const getImageUrl = (imagePath) => {
    if (!imagePath) {
      return null;
    }
  
    // If it's already a full URL (http/https) or external URL
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
  
    // If it's a relative path starting with /static/uploads/
    if (imagePath.startsWith('/static/uploads/')) {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      return `${baseUrl}${imagePath}`;
    }
  
    // If it's just a filename without path, assume it's in general uploads
    if (!imagePath.includes('/')) {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      return `${baseUrl}/static/uploads/general/${imagePath}`;
    }
  
    return imagePath;
  };
  
export const checkImageExists = (url) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
    });
};

export const getFallbackImage = () => {
    return '/images/placeholder-image.jpg';
};