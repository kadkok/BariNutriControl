import React, { useState, useRef } from 'react';
import { analyzeImage, editImage, fileToBase64 } from '../services/geminiService';

interface AiAssistantProps {
  onShowToast: (msg: string, type: "success" | "warning" | "danger" | "info") => void;
}

const AiAssistant: React.FC<AiAssistantProps> = ({ onShowToast }) => {
  const [activeTab, setActiveTab] = useState<"analyze" | "edit">("analyze");
  
  // Analysis State
  const [analysisFile, setAnalysisFile] = useState<File | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<string | null>(null);
  const [analysisPrompt, setAnalysisPrompt] = useState("");
  const [analysisResult, setAnalysisResult] = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  // Edit State
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  const [editResult, setEditResult] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const analysisInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleAnalysisFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAnalysisFile(file);
      setAnalysisPreview(URL.createObjectURL(file));
      setAnalysisResult("");
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEditFile(file);
      setEditPreview(URL.createObjectURL(file));
      setEditResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!analysisFile) return;
    setAnalyzing(true);
    setAnalysisResult("");
    try {
      const base64 = await fileToBase64(analysisFile);
      const text = await analyzeImage(base64, analysisPrompt);
      setAnalysisResult(text);
      onShowToast("Análise concluída!", "success");
    } catch (error) {
      onShowToast("Erro ao analisar imagem", "danger");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleEdit = async () => {
    if (!editFile || !editPrompt) {
      onShowToast("Imagem e prompt são necessários", "warning");
      return;
    }
    setEditing(true);
    setEditResult(null);
    try {
      const base64 = await fileToBase64(editFile);
      const resultImage = await editImage(base64, editPrompt);
      setEditResult(resultImage);
      onShowToast("Edição concluída!", "success");
    } catch (error) {
      onShowToast("Erro ao editar imagem", "danger");
    } finally {
      setEditing(false);
    }
  };

  return (
    <div className="p-3 pb-24">
      <div className="flex gap-2 mb-4 bg-surface/60 p-1 rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveTab("analyze")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === "analyze" ? "bg-primary text-white shadow-md" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          🔍 Analisar
        </button>
        <button
          onClick={() => setActiveTab("edit")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === "edit" ? "bg-secondary text-white shadow-md" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          ✨ Editar (Beta)
        </button>
      </div>

      {activeTab === "analyze" && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="bg-surface/60 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
              <span className="text-primary">📸</span> Enviar Imagem
            </h3>
            <div 
              onClick={() => analysisInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-slate-800/50 transition-all"
            >
              {analysisPreview ? (
                <img src={analysisPreview} alt="Preview" className="max-h-48 mx-auto rounded-lg shadow-lg object-contain" />
              ) : (
                <div className="text-slate-500 text-xs">
                  <p className="text-2xl mb-2">📤</p>
                  <p>Toque para enviar exame ou foto de alimento</p>
                </div>
              )}
              <input 
                type="file" 
                ref={analysisInputRef} 
                onChange={handleAnalysisFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </div>

          <div className="bg-surface/60 border border-slate-800 rounded-xl p-4">
            <label className="text-xs font-bold text-slate-400 mb-2 block">Prompt (Opcional)</label>
            <textarea
              value={analysisPrompt}
              onChange={(e) => setAnalysisPrompt(e.target.value)}
              placeholder="Ex: 'Analise este exame de sangue e me diga se a ferritina está baixa' ou 'Quantas proteínas tem neste prato?'"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:border-primary outline-none resize-none h-24"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!analysisFile || analyzing}
            className="w-full py-3.5 bg-gradient-to-r from-primary to-cyan-600 rounded-xl text-white font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {analyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Analisando com Gemini...
              </>
            ) : (
              <>🔍 Analisar Imagem</>
            )}
          </button>

          {analysisResult && (
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 mt-2">
              <h4 className="text-xs font-bold text-primary mb-2 uppercase tracking-wider">Resultado da Análise</h4>
              <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {analysisResult}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "edit" && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="bg-surface/60 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
              <span className="text-secondary">🎨</span> Imagem Original
            </h3>
            <div 
              onClick={() => editInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-secondary/50 hover:bg-slate-800/50 transition-all"
            >
              {editPreview ? (
                <img src={editPreview} alt="Original" className="max-h-48 mx-auto rounded-lg shadow-lg object-contain" />
              ) : (
                <div className="text-slate-500 text-xs">
                  <p className="text-2xl mb-2">🖼️</p>
                  <p>Toque para escolher uma foto</p>
                </div>
              )}
              <input 
                type="file" 
                ref={editInputRef} 
                onChange={handleEditFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </div>

          <div className="bg-surface/60 border border-slate-800 rounded-xl p-4">
            <label className="text-xs font-bold text-slate-400 mb-2 block">Instrução de Edição</label>
            <input
              type="text"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              placeholder="Ex: 'Adicione um filtro retro', 'Transforme em desenho'"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:border-secondary outline-none"
            />
          </div>

          <button
            onClick={handleEdit}
            disabled={!editFile || !editPrompt || editing}
            className="w-full py-3.5 bg-gradient-to-r from-secondary to-purple-600 rounded-xl text-white font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {editing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Editando com Gemini...
              </>
            ) : (
              <>✨ Gerar Edição</>
            )}
          </button>

          {editResult && (
            <div className="bg-surface/60 border border-slate-800 rounded-xl p-4 mt-2 text-center">
              <h4 className="text-xs font-bold text-secondary mb-3 uppercase tracking-wider">Resultado</h4>
              <img src={editResult} alt="Edited" className="w-full rounded-lg shadow-lg border border-slate-700" />
              <a 
                href={editResult} 
                download="edited-image.png" 
                className="inline-block mt-4 text-xs font-bold text-primary hover:underline"
              >
                ⬇️ Baixar Imagem
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiAssistant;