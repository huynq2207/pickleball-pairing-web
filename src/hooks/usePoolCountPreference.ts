// src/hooks/usePoolCountPreference.ts
import { useState, useCallback } from 'react';
import type { PoolCount } from '../types';

const STORAGE_KEY_PREFIX = 'pickleball_poolCount_';
const DEFAULT_POOL_COUNT: PoolCount = 4; // Validated: default to 4 pools

/**
 * Custom hook for managing pool count preference with localStorage persistence
 * @param tableId - Unique identifier for the tournament table (e.g., 'VUI_KHOE', 'SONG_KHOE')
 * @returns Tuple of [poolCount, setPoolCount] for managing pool count state
 */
export function usePoolCountPreference(tableId: string): [PoolCount, (count: PoolCount) => void] {
  const [poolCount, setPoolCountState] = useState<PoolCount>(() => {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${tableId}`);
      if (stored === '3' || stored === '4') {
        return parseInt(stored, 10) as PoolCount;
      }
      return DEFAULT_POOL_COUNT;
    } catch {
      // Fallback to default if localStorage is unavailable (e.g., private browsing)
      return DEFAULT_POOL_COUNT;
    }
  });

  const setPoolCount = useCallback((count: PoolCount) => {
    setPoolCountState(count);
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${tableId}`, count.toString());
    } catch (error) {
      // Log warning but don't throw - app continues with React state
      console.warn('Failed to persist pool count to localStorage:', error);
    }
  }, [tableId]);

  return [poolCount, setPoolCount];
}
