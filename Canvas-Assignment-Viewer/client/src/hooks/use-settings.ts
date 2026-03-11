import { useState, useEffect } from 'react';
import { AppSettings } from '@/lib/canvas-types';

const SETTINGS_KEY = 'canvas_viewer_settings';

export function useSettings() {
  const [settings, setSettingsState] = useState<AppSettings | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      try {
        setSettingsState(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
    setIsLoaded(true);
  }, []);

  const setSettings = (newSettings: AppSettings) => {
    // Clean base URL to not have trailing slash
    const cleanUrl = newSettings.baseUrl.replace(/\/$/, '');
    const finalSettings = { ...newSettings, baseUrl: cleanUrl };
    
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(finalSettings));
    setSettingsState(finalSettings);
  };

  const clearSettings = () => {
    localStorage.removeItem(SETTINGS_KEY);
    setSettingsState(null);
  };

  return { settings, setSettings, clearSettings, isLoaded };
}
