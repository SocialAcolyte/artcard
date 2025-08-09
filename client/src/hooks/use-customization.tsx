import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CustomizationSettings } from "@/lib/types";

const DEFAULT_USER_ID = "user1"; // For demo purposes

export function useCustomization() {
  const queryClient = useQueryClient();
  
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
    updateCustomizationMutation.mutate(updates);
  };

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
      
      const bodyClasses = document.body.className.split(' ').filter(c => !c.startsWith('font-'));
      document.body.className = [...bodyClasses, fontMap[customization.fontFamily as keyof typeof fontMap] || 'font-inter'].join(' ');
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
    isLoading,
    isUpdating: updateCustomizationMutation.isPending,
  };
}
