
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';

const ImageEditor: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSourceImage(event.target?.result as string);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!sourceImage || !prompt) return;

    setIsProcessing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const base64Data = sourceImage.split(',')[1];
      const mimeType = sourceImage.match(/data:(.*?);/)?.[1] || 'image/png';

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: mimeType } },
            { text: `Примени это изменение к изображению: ${prompt}. Верни измененное изображение.` }
          ],
        },
      });

      let foundImage = false;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setEditedImage(`data:image/png;base64,${part.inlineData.data}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) setError('Модель не вернула изображение. Попробуйте другой запрос.');
    } catch (err: any) {
      setError('Ошибка редактирования. Попробуйте снова.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-8 border-b border-slate-700 bg-slate-800/50">
        <h2 className="text-2xl font-bold mb-2">AI Фотостудия</h2>
        <p className="text-slate-400">Опишите изменения, которые хотите внести в фото, обычными словами.</p>
      </div>

      <div className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="aspect-square w-full rounded-2xl bg-slate-900 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer hover:border-indigo-500 transition-all"
               onClick={() => fileInputRef.current?.click()}>
            {sourceImage ? (
              <>
                <img src={sourceImage} alt="Source" className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">Сменить фото</span>
                </div>
              </>
            ) : (
              <div className="text-center p-6">
                <div className="text-5xl mb-4">📸</div>
                <p className="text-slate-400 font-medium">Нажмите, чтобы загрузить фото</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          </div>

          <div className="space-y-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Например: 'Сделай небо закатным', 'Добавь очки персонажу'..."
              className="w-full h-32 bg-slate-900 border border-slate-700 rounded-2xl p-4 focus:outline-none text-white resize-none"
            />
            <button
              onClick={handleEdit}
              disabled={isProcessing || !sourceImage || !prompt}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3"
            >
              {isProcessing ? 'Создаем магию...' : '✨ Применить ИИ'}
            </button>
          </div>
        </div>

        <div className="flex flex-col">
          <h3 className="text-lg font-bold mb-4 text-slate-300">Результат</h3>
          <div className="flex-1 aspect-square w-full rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center relative">
            {isProcessing ? (
              <p className="text-indigo-400 font-medium animate-pulse">Генерируем пиксели...</p>
            ) : editedImage ? (
              <img src={editedImage} alt="Result" className="w-full h-full object-contain" />
            ) : (
              <p className="text-slate-600">Ваш шедевр появится здесь.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
