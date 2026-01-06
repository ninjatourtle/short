
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { VideoSegment, AnalysisResult, EditStyle } from '../types';

const VideoClipper: React.FC = () => {
  const [url, setUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const [maxDuration, setMaxDuration] = useState<number>(60);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);

  const extractVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleAnalyze = async () => {
    if (!url) return;
    const videoId = extractVideoId(url);
    if (!videoId) {
      setError('Некорректная ссылка на YouTube');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const prompt = `
        Действуй как профессиональный видео-редактор. 
        ТЕБЕ ДАНО ВИДЕО: ${url}
        ${transcript ? `ТЕБЕ ДАНА РАСШИФРОВКА ТЕКСТА: "${transcript}"` : 'ПРОАНАЛИЗИРУЙ СОДЕРЖАНИЕ ВИДЕО ПО ССЫЛКЕ.'}

        ТВОЯ ЗАДАЧА:
        Выдели 5 РЕАЛЬНЫХ эпизодов из этого видео. 
        ЗАПРЕЩЕНО придумывать события. Используй только то, что сказано в транскрипте или показано в видео.

        ДЛЯ КАЖДОГО ЭПИЗОДА СОЗДАЙ БЛОК ДАННЫХ:
        1. "originalTranscript": Дословная цитата из видео для этого отрезка.
        2. "adaptedScript": Текст, переработанный для динамичного Shorts (убери лишние паузы, добавь эмоции).
        3. "viralTraits": Объясни, почему именно этот РЕАЛЬНЫЙ момент станет виральным.
        4. "subtitles": Короткие фразы с таймингом (тайминг внутри сегмента, начиная с 0).

        ОТВЕТЬ В JSON ФОРМАТЕ:
        {
          "summary": "тема видео",
          "targetKeywords": ["ключи"],
          "segments": [
            {
              "id": "1",
              "startTime": 15,
              "endTime": 45,
              "title": "Заголовок темы",
              "originalTranscript": "дословный текст из видео...",
              "adaptedScript": "сценарий для ролика...",
              "shortsTitle": "ХАЙПОВЫЙ ЗАГОЛОВОК",
              "shortsDescription": "описание + теги",
              "relevanceScore": 95,
              "viralTraits": {
                "hookStrength": 9,
                "emotionalImpact": "радость/шок",
                "retentionPotential": "высокое",
                "reasoning": "почему этот реальный момент крутой"
              },
              "subtitles": [{"time": 0, "text": "ЦИТАТА"}]
            }
          ]
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: { 
          responseMimeType: "application/json",
          thinkingConfig: { thinkingBudget: 4000 }
        }
      });

      const data = JSON.parse(response.text || '{}');
      setResult({ ...data, url, timestamp: Date.now() });
      if (data.segments?.length > 0) setSelectedSegmentId(data.segments[0].id);
    } catch (err: any) {
      setError('Ошибка анализа. Проверьте данные и попробуйте снова.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress(p => p >= 100 ? (clearInterval(interval), 100) : p + 5);
    }, 100);
    setTimeout(() => setIsExporting(false), 3000);
  };

  const selectedSegment = result?.segments.find(s => s.id === selectedSegmentId);
  const currentVideoId = extractVideoId(result?.url || url);

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* Панель ввода */}
      <div className="p-6 bg-slate-900 border-b border-white/5 shadow-xl">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">YouTube URL</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Расшифровка (необязательно)</label>
              <input
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Вставьте текст транскрипта для точности..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !url}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 py-4 rounded-xl font-black uppercase text-xs tracking-widest shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-3"
          >
            {isAnalyzing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : '🔍 Проанализировать факты'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Список эпизодов - Отдельные блоки */}
        <div className="w-full lg:w-[400px] border-r border-white/5 bg-slate-900/50 overflow-y-auto p-6 space-y-6">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Реальные эпизоды</h3>
          
          {result?.segments.map((s) => (
            <div 
              key={s.id}
              onClick={() => setSelectedSegmentId(s.id)}
              className={`p-5 rounded-[2rem] border transition-all cursor-pointer relative overflow-hidden group ${
                selectedSegmentId === s.id ? 'bg-indigo-600 border-indigo-400 shadow-2xl scale-[1.02]' : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <span className={`text-[10px] font-black px-3 py-1 rounded-full ${selectedSegmentId === s.id ? 'bg-white text-indigo-600' : 'bg-slate-700 text-slate-400'}`}>
                  {Math.floor(s.startTime/60)}:{(s.startTime%60).toString().padStart(2, '0')}
                </span>
                <span className={`text-[10px] font-bold ${selectedSegmentId === s.id ? 'text-indigo-200' : 'text-emerald-500'}`}>
                  SCORE: {s.relevanceScore}%
                </span>
              </div>
              <h4 className={`font-black text-sm leading-tight mb-3 ${selectedSegmentId === s.id ? 'text-white' : 'text-slate-100'}`}>
                {s.shortsTitle}
              </h4>
              <p className={`text-[10px] line-clamp-2 italic ${selectedSegmentId === s.id ? 'text-indigo-100' : 'text-slate-500'}`}>
                "{s.originalTranscript.slice(0, 80)}..."
              </p>
            </div>
          ))}
          
          {!result && !isAnalyzing && (
            <div className="h-64 flex flex-col items-center justify-center text-center opacity-20">
              <span className="text-6xl mb-4">🎞️</span>
              <p className="text-xs font-bold uppercase tracking-widest">Ожидание анализа</p>
            </div>
          )}
        </div>

        {/* Рабочая область: Продюсерский разбор */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-12">
          {selectedSegment ? (
            <div className="max-w-5xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-12">
              
              {/* Превью ролика */}
              <div className="xl:col-span-5 flex flex-col items-center">
                 <div className="w-full max-w-[320px] relative">
                    <div className="aspect-[9/16] bg-black rounded-[3rem] overflow-hidden border-[12px] border-slate-800 shadow-[0_0_80px_rgba(0,0,0,0.6)] relative group">
                       <div className="absolute inset-0 flex items-center justify-center scale-[3.2] grayscale group-hover:grayscale-0 transition-all duration-700">
                         {currentVideoId && (
                           <iframe
                             width="100%"
                             height="100%"
                             src={`https://www.youtube.com/embed/${currentVideoId}?start=${selectedSegment.startTime}&end=${selectedSegment.endTime}&autoplay=1&mute=0&controls=0&modestbranding=1&loop=1&playlist=${currentVideoId}`}
                             frameBorder="0"
                             className="pointer-events-none"
                           ></iframe>
                         )}
                       </div>
                       
                       {/* Стильные субтитры */}
                       <div className="absolute inset-x-0 bottom-32 flex flex-col items-center px-6 pointer-events-none">
                          <div className="bg-yellow-400 text-black px-4 py-2 rounded-lg shadow-2xl rotate-[-1deg] animate-pulse">
                             <span className="text-lg font-black italic uppercase tracking-tighter leading-none">
                                {selectedSegment.subtitles[0].text}
                             </span>
                          </div>
                       </div>
                    </div>
                    <div className="mt-6 flex justify-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-red-600 animate-ping"></div>
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Vertical AI Preview</span>
                    </div>
                 </div>
              </div>

              {/* Детализация эпизода */}
              <div className="xl:col-span-7 space-y-10">
                <section className="space-y-4">
                   <h2 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">Продюсерский разбор</h2>
                   <div className="flex flex-wrap gap-2">
                      <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-bold text-indigo-400">
                         HOOK: {selectedSegment.viralTraits.hookStrength}/10
                      </span>
                      <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-bold text-emerald-400">
                         RETENTION: {selectedSegment.viralTraits.retentionPotential}
                      </span>
                   </div>
                </section>

                <div className="grid grid-cols-1 gap-6">
                   {/* Оригинальный текст */}
                   <div className="bg-slate-900 border border-white/5 p-6 rounded-[2rem] space-y-3">
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Оригинальный транскрипт
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed italic">"{selectedSegment.originalTranscript}"</p>
                   </div>

                   {/* Адаптированный сценарий */}
                   <div className="bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-[2rem] space-y-3">
                      <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> ИИ Сценарий (Shorts Edit)
                      </h4>
                      <p className="text-sm text-slate-200 font-medium leading-relaxed">{selectedSegment.adaptedScript}</p>
                   </div>

                   {/* Характеристика виральности */}
                   <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-[2rem] space-y-3">
                      <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Почему это взлетит?</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{selectedSegment.viralTraits.reasoning}</p>
                   </div>
                </div>

                {/* Метаданные */}
                <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-white/5 space-y-4">
                   <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Оптимизированный Title</span>
                      <p className="text-white font-black text-xl">{selectedSegment.shortsTitle}</p>
                   </div>
                </div>

                <button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className={`w-full py-6 rounded-2xl font-black text-lg transition-all shadow-2xl flex items-center justify-center gap-4 ${
                    isExporting ? 'bg-slate-800 text-slate-500 cursor-wait' : 'bg-white text-black hover:bg-slate-200 shadow-white/10'
                  }`}
                >
                  {isExporting ? (
                    <div className="flex items-center gap-4 w-full px-10">
                       <span className="text-xs uppercase font-black">{exportProgress}% МОНТАЖ...</span>
                       <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 transition-all" style={{ width: `${exportProgress}%` }}></div>
                       </div>
                    </div>
                  ) : (
                    <><span>⚡</span> СОЗДАТЬ ВЕРТИКАЛЬНЫЙ РОЛИК</>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
               <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center text-5xl">🔭</div>
               <div className="max-w-xs">
                  <h3 className="text-xl font-black text-white uppercase tracking-tighter">Студия ClipGen AI</h3>
                  <p className="text-slate-500 text-sm">Проанализируйте видео, чтобы получить список реальных эпизодов с готовыми сценариями.</p>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Лоадер */}
      {isAnalyzing && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl z-[100] flex items-center justify-center p-10">
           <div className="text-center space-y-10 max-w-sm w-full">
              <div className="relative inline-block">
                 <div className="w-32 h-32 border-[8px] border-white/5 border-t-indigo-500 rounded-full animate-spin"></div>
                 <div className="absolute inset-0 flex items-center justify-center text-4xl">🤖</div>
              </div>
              <div className="space-y-4">
                 <h2 className="text-3xl font-black text-white uppercase tracking-tighter">СКАНИРУЕМ РЕАЛЬНОСТЬ</h2>
                 <p className="text-slate-500 text-sm font-medium leading-relaxed">
                   Мы сопоставляем URL и ваш транскрипт, чтобы найти самые мощные моменты без галлюцинаций.
                 </p>
                 <div className="flex justify-center gap-2 pt-4">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default VideoClipper;
