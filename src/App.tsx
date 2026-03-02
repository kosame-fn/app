/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Mic2, 
  Music, 
  Trophy, 
  History, 
  Trash2, 
  Edit2, 
  ChevronDown, 
  ChevronUp, 
  Shuffle, 
  Star,
  BarChart3,
  X,
  Calendar,
  Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Song, 
  ScoreRecord, 
  Genre, 
  GENRES, 
  DECADES, 
  useLocalStorage 
} from './types';

// --- Components ---

const StatCard = ({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) => (
  <div className={`p-4 rounded-2xl glass-card flex items-center gap-4 border-l-4 ${color}`}>
    <div className={`p-3 rounded-xl bg-opacity-10 ${color.replace('border-', 'bg-').replace('-500', '-100')}`}>
      <Icon className={`w-6 h-6 ${color.replace('border-', 'text-')}`} />
    </div>
    <div>
      <p className="text-xs text-slate-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

export default function App() {
  const [songs, setSongs] = useLocalStorage<Song[]>('karaoke-songs', []);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<Genre | 'All'>('All');
  const [sortBy, setSortBy] = useState<'title' | 'decade' | 'avgScore'>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [randomSong, setRandomSong] = useState<Song | null>(null);
  const [expandedSongId, setExpandedSongId] = useState<string | null>(null);

  // --- Derived Data ---
  const stats = useMemo(() => {
    const totalSongs = songs.length;

    const top3 = [...songs]
      .filter(s => s.scores.length > 0)
      .sort((a, b) => {
        const maxA = Math.max(...a.scores.map(s => s.score));
        const maxB = Math.max(...b.scores.map(s => s.score));
        return maxB - maxA;
      })
      .slice(0, 3);

    const genreCounts = GENRES.map(g => ({
      name: g,
      count: songs.filter(s => s.genre === g).length
    })).filter(g => g.count > 0);

    return { totalSongs, top3, genreCounts };
  }, [songs]);

  const filteredAndSortedSongs = useMemo(() => {
    return songs
      .filter(s => {
        const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             s.artist.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGenre = genreFilter === 'All' || s.genre === genreFilter;
        return matchesSearch && matchesGenre;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'title') comparison = a.title.localeCompare(b.title, 'ja');
        if (sortBy === 'decade') comparison = a.decade.localeCompare(b.decade);
        if (sortBy === 'avgScore') {
          const avgA = a.scores.length ? a.scores.reduce((sum, s) => sum + s.score, 0) / a.scores.length : 0;
          const avgB = b.scores.length ? b.scores.reduce((sum, s) => sum + s.score, 0) / b.scores.length : 0;
          comparison = avgA - avgB;
        }
        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [songs, searchQuery, genreFilter, sortBy, sortOrder]);

  // --- Handlers ---
  const handleAddOrUpdateSong = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSongData = {
      title: formData.get('title') as string,
      artist: formData.get('artist') as string,
      key: parseInt(formData.get('key') as string),
      decade: formData.get('decade') as string,
      genre: formData.get('genre') as Genre,
    };

    if (editingSong) {
      setSongs(songs.map(s => s.id === editingSong.id ? { ...s, ...newSongData } : s));
    } else {
      const newSong: Song = {
        id: crypto.randomUUID(),
        ...newSongData,
        scores: [],
        createdAt: new Date().toISOString(),
      };
      setSongs([newSong, ...songs]);
    }
    setIsFormOpen(false);
    setEditingSong(null);
  };

  const handleDeleteSong = (id: string) => {
    setSongs(songs.filter(s => s.id !== id));
  };

  const handleAddScore = (songId: string, score: number) => {
    if (score < 0 || score > 100) return;
    const newRecord: ScoreRecord = {
      id: crypto.randomUUID(),
      score,
      date: new Date().toISOString(),
    };
    setSongs(songs.map(s => s.id === songId ? { ...s, scores: [newRecord, ...s.scores] } : s));
  };

  const handlePickRandom = (genre: Genre | 'All') => {
    const pool = genre === 'All' ? songs : songs.filter(s => s.genre === genre);
    if (pool.length === 0) {
      alert('該当する楽曲がありません');
      return;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setRandomSong(picked);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 font-sans">
      {/* Dashboard & Action */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <section className="flex flex-wrap gap-4">
          <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm">
            <span className="text-xs text-slate-500 font-medium block">登録曲数</span>
            <span className="text-xl font-bold text-slate-800">{stats.totalSongs}</span>
          </div>
          <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm">
            <span className="text-xs text-slate-500 font-medium block">最高得点</span>
            <span className="text-xl font-bold text-slate-800">
              {stats.top3[0] ? Math.max(...stats.top3[0].scores.map(s => s.score)).toFixed(1) : '-'}
            </span>
          </div>
          <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm">
            <span className="text-xs text-slate-500 font-medium block">ジャンル数</span>
            <span className="text-xl font-bold text-slate-800">{stats.genreCounts.length}</span>
          </div>
        </section>
        
        <button 
          onClick={() => { setEditingSong(null); setIsFormOpen(true); }}
          className="btn-primary flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          楽曲を登録
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: List & Filters */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  className="input-field pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="input-field sm:w-40"
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value as Genre | 'All')}
              >
                <option value="All">全ジャンル</option>
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-slate-500 text-xs border-b border-slate-100 uppercase tracking-wider">
                    <th className="pb-3 font-semibold cursor-pointer hover:text-indigo-600" onClick={() => { setSortBy('title'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}>
                      楽曲情報 {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="pb-3 font-semibold cursor-pointer hover:text-indigo-600" onClick={() => { setSortBy('decade'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}>
                      年代 {sortBy === 'decade' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="pb-3 font-semibold cursor-pointer hover:text-indigo-600 text-right" onClick={() => { setSortBy('avgScore'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}>
                      平均点 {sortBy === 'avgScore' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="pb-3 font-semibold text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredAndSortedSongs.map(song => (
                    <React.Fragment key={song.id}>
                      <tr className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold">
                              {song.title[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 text-sm">{song.title}</p>
                              <p className="text-[11px] text-slate-500">{song.artist} / Key: {song.key > 0 ? `+${song.key}` : song.key}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-xs text-slate-600">{song.decade}</td>
                        <td className="py-3 text-right">
                          <p className="font-bold text-slate-800 text-sm">
                            {song.scores.length ? (song.scores.reduce((a, b) => a + b.score, 0) / song.scores.length).toFixed(1) : '-'}
                          </p>
                          <p className="text-[10px] text-slate-400">{song.scores.length}回</p>
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <button 
                              onClick={() => setExpandedSongId(expandedSongId === song.id ? null : song.id)}
                              className="p-1.5 rounded hover:bg-slate-100 text-slate-400 transition-colors"
                            >
                              {expandedSongId === song.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                            <button 
                              onClick={() => { setEditingSong(song); setIsFormOpen(true); }}
                              className="p-1.5 rounded hover:bg-indigo-50 text-indigo-600 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteSong(song.id)}
                              className="p-1.5 rounded hover:bg-red-50 text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {/* Expanded Score History */}
                      <AnimatePresence>
                        {expandedSongId === song.id && (
                          <tr>
                            <td colSpan={4} className="p-0">
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden bg-slate-50/50 px-6 py-4 border-l-2 border-indigo-500"
                              >
                                <div className="flex flex-col sm:flex-row gap-6">
                                  <div className="flex-1">
                                    <h4 className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-1.5">
                                      <History className="w-3.5 h-3.5" /> スコア履歴
                                    </h4>
                                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-2">
                                      {song.scores.length === 0 ? (
                                        <p className="text-[11px] text-slate-400 italic">記録がまだありません</p>
                                      ) : (
                                        song.scores.map(record => (
                                          <div key={record.id} className="flex justify-between items-center text-[11px] bg-white p-2 rounded border border-slate-200">
                                            <span className="text-slate-500">{new Date(record.date).toLocaleDateString()}</span>
                                            <span className="font-bold text-indigo-600">{record.score.toFixed(1)}点</span>
                                          </div>
                                        ))
                                      )}
                                    </div>
                                  </div>
                                  <div className="w-full sm:w-48">
                                    <h4 className="text-xs font-bold text-slate-600 mb-3">スコアを記録</h4>
                                    <form 
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        const input = e.currentTarget.elements.namedItem('score') as HTMLInputElement;
                                        handleAddScore(song.id, parseFloat(input.value));
                                        input.value = '';
                                      }}
                                      className="flex gap-2"
                                    >
                                      <input 
                                        name="score"
                                        type="number" 
                                        step="0.1"
                                        min="0"
                                        max="100"
                                        placeholder="0-100"
                                        required
                                        className="input-field py-1.5"
                                      />
                                      <button type="submit" className="btn-primary py-1.5 text-xs">
                                        保存
                                      </button>
                                    </form>
                                  </div>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  ))}
                  {filteredAndSortedSongs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-16 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <Music className="w-8 h-8 opacity-20" />
                          <p className="text-sm">楽曲が見つかりませんでした</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Random & Rankings */}
        <div className="space-y-6">
          {/* Random Picker */}
          <div className="card p-6">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Shuffle className="w-4 h-4 text-indigo-600" />
              ランダム選曲
            </h3>
            
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button 
                onClick={() => handlePickRandom('All')}
                className="col-span-2 btn-secondary text-xs py-2"
              >
                全ジャンルから選ぶ
              </button>
              {GENRES.slice(0, 4).map(g => (
                <button 
                  key={g}
                  onClick={() => handlePickRandom(g)}
                  className="btn-secondary text-[11px] py-1.5 px-2"
                >
                  {g}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {randomSong && (
                <motion.div 
                  key={randomSong.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg relative"
                >
                  <button 
                    onClick={() => setRandomSong(null)}
                    className="absolute top-1.5 right-1.5 text-indigo-300 hover:text-indigo-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <p className="text-[9px] text-indigo-400 font-bold uppercase mb-0.5">{randomSong.genre}</p>
                  <h4 className="font-bold text-indigo-900 text-sm leading-tight mb-0.5">{randomSong.title}</h4>
                  <p className="text-[11px] text-indigo-600">{randomSong.artist}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Top Rankings */}
          <div className="card p-6">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              ハイスコア TOP 3
            </h3>
            <div className="space-y-3">
              {stats.top3.length > 0 ? stats.top3.map((song, index) => (
                <div key={song.id} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                    index === 0 ? 'bg-amber-100 text-amber-600' : 
                    index === 1 ? 'bg-slate-200 text-slate-600' : 
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 truncate text-xs">{song.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{song.artist}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-indigo-600 text-xs">{Math.max(...song.scores.map(s => s.score)).toFixed(1)}</p>
                  </div>
                </div>
              )) : (
                <p className="text-center py-4 text-slate-400 text-xs italic">データなし</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-sm font-bold text-slate-800">
                  {editingSong ? '楽曲を編集' : '新しい楽曲を登録'}
                </h2>
                <button onClick={() => setIsFormOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddOrUpdateSong} className="p-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">楽曲名</label>
                  <input 
                    name="title"
                    type="text" 
                    required 
                    defaultValue={editingSong?.title}
                    placeholder="曲名を入力"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">アーティスト名</label>
                  <input 
                    name="artist"
                    type="text" 
                    required 
                    defaultValue={editingSong?.artist}
                    placeholder="アーティスト名を入力"
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">変更キー</label>
                    <input 
                      name="key"
                      type="number" 
                      min="-7" 
                      max="7" 
                      required 
                      defaultValue={editingSong?.key ?? 0}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">年代</label>
                    <select 
                      name="decade"
                      required 
                      defaultValue={editingSong?.decade ?? '2020年代'}
                      className="input-field"
                    >
                      {DECADES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ジャンル</label>
                  <select 
                    name="genre"
                    required 
                    defaultValue={editingSong?.genre ?? 'J-POP'}
                    className="input-field"
                  >
                    {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="pt-2">
                  <button type="submit" className="w-full btn-primary py-2.5">
                    {editingSong ? '変更を保存' : '楽曲を登録'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
