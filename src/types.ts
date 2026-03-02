import { useState, useEffect } from 'react';

export type Genre = 'J-POP' | 'アニソン' | 'ボカロ' | '演歌' | '歌謡曲' | 'ロック' | '洋楽' | 'その他';

export interface ScoreRecord {
  id: string;
  score: number;
  date: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  key: number;
  decade: string;
  genre: Genre;
  scores: ScoreRecord[];
  createdAt: string;
}

export const GENRES: Genre[] = ['J-POP', 'アニソン', 'ボカロ', '演歌', '歌謡曲', 'ロック', '洋楽', 'その他'];
export const DECADES = ['1960年代', '1970年代', '1980年代', '1990年代', '2000年代', '2010年代', '2020年代'];

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
