import { useState, useEffect } from 'react';

const STORAGE_KEY = 'app_branding_name';

export function getStoredAppName(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAppName(name: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, name);
  } catch (error) {
    console.error('Failed to store app name:', error);
  }
}

export function useGetAppBranding() {
  const [appName, setAppName] = useState<string | null>(getStoredAppName());

  const updateAppName = (name: string) => {
    setStoredAppName(name);
    setAppName(name);
  };

  return { appName, updateAppName };
}
