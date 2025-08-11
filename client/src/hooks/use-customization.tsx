import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CustomizationSettings } from "@/lib/types";

const DEFAULT_USER_ID = "user1"; // For demo purposes

// Color extraction utilities
const extractColorsFromImage = async (imageUrl: string): Promise<string[]> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(['#8B5CF6', '#EC4899']); // fallback colors
        return;
      }
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const colorMap = new Map<string, number>();
      
      // Sample every 10th pixel to improve performance
      for (let i = 0; i < data.length; i += 40) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        
        if (a > 128) { // Only consider non-transparent pixels
          const color = `rgb(${r},${g},${b})`;
          colorMap.set(color, (colorMap.get(color) || 0) + 1);
        }
      }
      
      // Get the most frequent colors
      const sortedColors = Array.from(colorMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([color]) => color);
      
      // Convert to HSL for better gradients
      const hslColors = sortedColors.map(rgbToHsl);
      resolve(hslColors.length > 0 ? hslColors : ['#8B5CF6', '#EC4899']);
    };
    
    img.onerror = () => {
      resolve(['#8B5CF6', '#EC4899']); // fallback colors
    };
    
    img.src = imageUrl;
  });
};

const rgbToHsl = (rgb: string): string => {
  const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (!match) return '#8B5CF6';
  
  const r = parseInt(match[1]) / 255;
  const g = parseInt(match[2]) / 255;
  const b = parseInt(match[3]) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: h = 0;
    }
    h /= 6;
  }
  
  // Ensure good contrast and saturation for backgrounds
  s = Math.max(0.3, Math.min(0.8, s));
  l = Math.max(0.15, Math.min(0.25, l)); // Keep backgrounds dark
  
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
};

const generateGradientFromColors = (colors: string[]): string => {
  if (colors.length === 0) return 'linear-gradient(135deg, hsl(263 70% 66%) 0%, hsl(328 74% 58%) 100%)';
  if (colors.length === 1) return `linear-gradient(135deg, ${colors[0]} 0%, ${colors[0]} 100%)`;
  
  const gradientStops = colors.map((color, index) => 
    `${color} ${Math.round((index / (colors.length - 1)) * 100)}%`
  ).join(', ');
  
  return `linear-gradient(135deg, ${gradientStops})`;
};

export function useCustomization() {
  const queryClient = useQueryClient();
  const [autoColors, setAutoColors] = useState<string[]>([]);
  const [isAutoMode, setIsAutoMode] = useState(false);
  
  const { data: customization, isLoading } = useQuery({
    queryKey: ['/api/customization', DEFAULT_USER_ID],
    select: (data): CustomizationSettings => data,
  });

  const updateCustomizationMutation = useMutation({
    mutationFn: async (updates: Partial<CustomizationSettings>) => {
      const response = await apiRequest('PUT', `/api/customization/${DEFAULT_USER_ID}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customization', DEFAULT_USER_ID] });
    },
  });

  const updateCustomization = (updates: Partial<CustomizationSettings>) => {
    if (updates.backgroundColor === 'auto') {
      setIsAutoMode(true);
    } else if (updates.backgroundColor && updates.backgroundColor !== 'auto') {
      setIsAutoMode(false);
    }
    updateCustomizationMutation.mutate(updates);
  };

  const updateAutoBackground = useCallback(async (imageUrls: string[]) => {
    if (!isAutoMode) return;
    
    try {
      const allColors: string[] = [];
      
      // Extract colors from multiple images
      for (const url of imageUrls.slice(0, 3)) { // Limit to 3 images for performance
        const colors = await extractColorsFromImage(url);
        allColors.push(...colors.slice(0, 2)); // Take top 2 colors from each image
      }
      
      // Blend and create gradient
      if (allColors.length > 0) {
        setAutoColors(allColors);
        const gradient = generateGradientFromColors(allColors);
        
        // Apply the gradient to body
        document.body.style.background = gradient;
        document.body.classList.add('auto-background');
      }
    } catch (error) {
      console.error('Error extracting colors:', error);
    }
  }, [isAutoMode]);

  // Apply theme to document
  useEffect(() => {
    if (customization) {
      document.documentElement.className = customization.theme === 'dark' ? 'dark' : '';
      
      // Apply font family
      const fontMap = {
        inter: 'font-inter',
        playfair: 'font-playfair', 
        poppins: 'font-poppins',
        space: 'font-space'
      };
      
      // Apply background color
      const backgroundMap = {
        'gradient-purple-pink': 'bg-gradient-purple-pink',
        'gradient-blue-teal': 'bg-gradient-blue-teal',
        'gradient-orange-red': 'bg-gradient-orange-red',
        'gradient-green-blue': 'bg-gradient-green-blue',
        'solid-dark': 'bg-solid-dark',
        'gradient-gray': 'bg-gradient-gray'
      };
      
      const bodyClasses = document.body.className.split(' ')
        .filter(c => !c.startsWith('font-') && !c.startsWith('bg-gradient-') && c !== 'bg-solid-dark' && c !== 'auto-background');
      
      const fontClass = fontMap[customization.fontFamily as keyof typeof fontMap] || 'font-inter';
      
      if (customization.backgroundColor === 'auto') {
        setIsAutoMode(true);
        document.body.className = [...bodyClasses, fontClass, 'auto-background'].join(' ');
        document.body.style.background = ''; // Clear static background
      } else {
        setIsAutoMode(false);
        document.body.style.background = ''; // Clear dynamic background
        document.body.classList.remove('auto-background');
        const backgroundClass = backgroundMap[customization.backgroundColor as keyof typeof backgroundMap] || 'bg-gradient-purple-pink';
        document.body.className = [...bodyClasses, fontClass, backgroundClass].join(' ');
      }
    }
  }, [customization]);

  return {
    customization: customization || {
      theme: 'dark',
      fontFamily: 'inter',
      backgroundColor: 'gradient-purple-pink',
      displayMode: 'embedded' as const,
      smoothTransitions: true,
      hoverEffects: true,
      autoPlayMedia: false,
    },
    updateCustomization,
    updateAutoBackground,
    isAutoMode,
    autoColors,
    isLoading,
    isUpdating: updateCustomizationMutation.isPending,
  };
}
