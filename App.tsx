import React, { useState, useCallback, useEffect } from 'react';
import { FormInput, FormSelect } from './components/FormInput';
import { ReportPreview } from './components/ReportPreview';
import { ImageEditor } from './components/ImageEditor';
import { generateConclusion } from './services/geminiService';
import { ReportData, getInitialData, Dimensions } from './types';
import { Printer, Sparkles, RefreshCcw, LayoutTemplate, Upload, X, Image as ImageIcon, Download, FileImage, Save, PlusCircle, Settings, Key } from 'lucide-react';

const STORAGE_KEY = 'gineco_report_data';
const API_KEY_STORAGE = 'gemini_api_key';

const App: React.FC = () => {
  // Load initial state from localStorage if available
  const [data, setData] = useState<ReportData>(() => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      return savedData ? JSON.parse(savedData) : getInitialData();
    } catch (e) {
      console.error('Error al cargar datos guardados:', e);
      return getInitialData();
    }
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  
  // Image Editing Queue State
  const [editingQueue, setEditingQueue] = useState<string[]>([]);
  const currentEditingImage = editingQueue[0] || null;

  // Initialize API Key input from storage
  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE);
    if (storedKey) setApiKeyInput(storedKey);
  }, []);

  const saveApiKey = () => {
    localStorage.setItem(API_KEY_STORAGE, apiKeyInput);
    setShowSettings(false);
    alert('Configuración guardada correctamente');
  };

  // Persist data to localStorage whenever it changes
  useEffect(() => {
    const saveToStorage = () => {
      try {
        setSaveStatus('saving');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        setTimeout(() => setSaveStatus('saved'), 500);
      } catch (e) {
        console.error('Error al guardar en localStorage (posiblemente espacio lleno):', e);
        setSaveStatus('error');
      }
    };

    const timeoutId = setTimeout(saveToStorage, 500); // Debounce save
    return () => clearTimeout(timeoutId);
  }, [data]);

  // Helper to calculate volume: L x H x W x 0.523
  const calculateVolume = (l: string, h: string, w: string): string => {
    const L = parseFloat(l);
    const H = parseFloat(h);
    const W = parseFloat(w);
    if (!isNaN(L) && !isNaN(H) && !isNaN(W)) {
      return (L * H * W * 0.523).toFixed(1);
    }
    return '0.0';
  };

  const handleDimensionChange = (
    section: 'uterus' | 'rightOvary' | 'leftOvary',
    field: keyof Dimensions,
    value: string
  ) => {
    setData((prev) => {
      const currentDims = prev[section].dimensions;
      const newDims = { ...currentDims, [field]: value };
      
      // Auto calculate volume if L, H, or W changes
      if (field !== 'volume') {
        newDims.volume = calculateVolume(
          field === 'length' ? value : currentDims.length,
          field === 'height' ? value : currentDims.height,
          field === 'width' ? value : currentDims.width
        );
      }

      return {
        ...prev,
        [section]: {
          ...prev[section],
          dimensions: newDims
        }
      };
    });
  };

  const updateField = (section: string, field: string | null, value: any) => {
    if (section === 'root') {
      setData(prev => ({ ...prev, [field as string]: value }));
    } else {
      setData(prev => ({
        ...prev,
        [section]: {
          ...(prev as any)[section],
          [field as string]: value
        }
      }));
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setData(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);

      const readFile = (file: File) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(file);
        });
      };

      Promise.all(files.map(readFile)).then((base64Images) => {
        // Add images to the editing queue instead of directly to report
        setEditingQueue(prev => [...prev, ...base64Images]);
      });
      
      // Reset input value to allow selecting same files again if needed
      event.target.value = '';
    }
  };

  const handleEditorSave = (processedImage: string) => {
    setData(prev => ({
      ...prev,
      images: [...prev.images, processedImage]
    }));
    // Remove processed image from queue
    setEditingQueue(prev => prev.slice(1));
  };

  const handleEditorCancel = () => {
    // Skip this image and remove from queue
    setEditingQueue(prev => prev.slice(1));
  };

  const removeImage = (index: number) => {
    setData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleReset = () => {
    if (window.confirm("¿Deseas crear un nuevo reporte? Se borrarán todos los datos actuales.")) {
      setData(getInitialData());
      setEditingQueue([]); // Clean image queue
      localStorage.removeItem(STORAGE_KEY);
      // Scroll to top
      window.scrollTo(0, 0);
    }
  };

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    const conclusion = await generateConclusion(data);
    setData(prev => ({ ...prev, conclusion }));
    setIsGenerating(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    setIsDownloading(true);
    const element = document.getElementById('report-content');
    if (!element) return;

    // @ts-ignore
    if (typeof window.html2pdf === 'undefined') {
      alert("Error: Librería PDF no cargada. Intente recargar la página.");
      setIsDownloading(false);
      return;
    }

    // Format: [PatientName]_vaginal.pdf
    const patientNameClean = data.patientName.trim() 
      ? data.patientName.trim().replace(/\s+/g, '_') 
      : 'Paciente_Sin_Nombre';

    const opt = {
      margin: 0,
      filename: `${patientNameClean}_vaginal.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    window.html2pdf().set(opt).from(element).save().then(() => {
      setIsDownloading(false);
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans">
      
      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                <Settings size={20} /> Configuración
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-red-500">
                <X size={20} />
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Key size={16} className="text-blue-500"/> Google Gemini API Key
              </label>
              <input 
                type="password" 
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Pega tu API Key aquí (comienza con AIza...)"
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none text-sm font-mono"
              />
              <p className="text-xs text-slate-500 mt-2">
                Esta llave se guarda únicamente en tu navegador. Necesaria para generar conclusiones con IA.
                <br/>
                <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-medical-600 hover:underline">
                  Obtener API Key gratis aquí
                </a>
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={saveApiKey}
                className="px-4 py-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700 transition-colors font-medium"
              >
                Guardar Configuración
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Editor Modal */}
      {currentEditingImage && (
        <ImageEditor 
          imageSrc={currentEditingImage}
          onSave={handleEditorSave}
          onCancel={handleEditorCancel}
        />
      )}

      {/* LEFT: Data Entry Panel */}
      <div className="w-full md:w-5/12 lg:w-4/12 bg-white border-r border-slate-200 h-auto md:h-screen overflow-y-auto no-print shadow-xl z-10">
        <div className="p-6">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-medical-700">
                <LayoutTemplate size={24} />
                <h2 className="text-xl font-bold tracking-tight">Editor</h2>
              </div>
              
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-all"
                  title="Configuración"
                >
                  <Settings size={20} />
                </button>
                <button 
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 hover:text-red-600 hover:border-red-200 transition-all shadow-sm group"
                >
                  <PlusCircle size={16} className="text-slate-400 group-hover:text-red-500" />
                  <span className="hidden sm:inline">Nuevo</span>
                </button>
              </div>
            </div>
            
            {/* Save Status Indicator */}
            <div className="flex justify-end">
              <div className="text-xs font-medium flex items-center gap-1 transition-colors bg-slate-100 px-3 py-1 rounded-full border border-slate-100">
                {saveStatus === 'saving' && <span className="text-amber-500 flex items-center gap-1"><RefreshCcw size={10} className="animate-spin"/> Guardando...</span>}
                {saveStatus === 'saved' && <span className="text-green-600 flex items-center gap-1"><Save size={10}/> Guardado automático</span>}
                {saveStatus === 'error' && <span className="text-red-500" title="Memoria llena">Error Guardando</span>}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            
            {/* Logo Upload Section */}
            <section className="bg-slate-50 p-4 rounded-lg border border-slate-200">
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                 <FileImage size={16} /> Logo de Clínica
               </h3>
               <div className="flex items-center gap-4">
                 <div className="relative">
                   <label className="cursor-pointer bg-white px-3 py-2 border border-slate-300 rounded text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
                     Subir Logo
                     <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                   </label>
                 </div>
                 {data.logo && (
                   <div className="flex items-center gap-2">
                     <img src={data.logo} className="h-10 w-auto object-contain border border-slate-200 rounded bg-white" alt="Logo preview" />
                     <button type="button" onClick={() => setData(prev => ({...prev, logo: null}))} className="text-red-500 hover:text-red-700">
                       <X size={16} />
                     </button>
                   </div>
                 )}
               </div>
            </section>

            {/* Patient Section */}
            <section>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-1">Datos Generales</h3>
              <FormInput label="Nombre del Paciente" value={data.patientName} onChange={(e) => updateField('root', 'patientName', e.target.value)} />
              <div className="grid grid-cols-2 gap-4">
                <FormInput label="Edad" type="number" value={data.patientAge} onChange={(e) => updateField('root', 'patientAge', e.target.value)} suffix="años" />
                <FormInput label="ID / HC" value={data.patientId} onChange={(e) => updateField('root', 'patientId', e.target.value)} />
              </div>
              <FormInput label="Fecha" type="date" value={data.date} onChange={(e) => updateField('root', 'date', e.target.value)} />
              <FormInput label="Médico Referente" value={data.referringDoctor} onChange={(e) => updateField('root', 'referringDoctor', e.target.value)} />
              <FormInput label="Indicación / Motivo" value={data.indication} onChange={(e) => updateField('root', 'indication', e.target.value)} placeholder="Ej. Dolor pélvico, Sangrado anormal..." />
              <FormInput label="F.U.M." type="date" value={data.lastPeriod} onChange={(e) => updateField('root', 'lastPeriod', e.target.value)} />
            </section>

            {/* Uterus Section */}
            <section>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-1">Útero</h3>
              <FormSelect 
                label="Posición" 
                value={data.uterus.position}
                onChange={(e) => updateField('uterus', 'position', e.target.value)}
                options={['Anteversoflexión (AVF)', 'Retroversoflexión (RVF)', 'Intermedio', 'Anteversión Forzada']} 
              />
              <div className="grid grid-cols-3 gap-2 mb-3">
                <FormInput label="Long (cm)" type="number" step="0.1" value={data.uterus.dimensions.length} onChange={(e) => handleDimensionChange('uterus', 'length', e.target.value)} placeholder="0.0" />
                <FormInput label="Alt (cm)" type="number" step="0.1" value={data.uterus.dimensions.height} onChange={(e) => handleDimensionChange('uterus', 'height', e.target.value)} placeholder="0.0" />
                <FormInput label="Ancho (cm)" type="number" step="0.1" value={data.uterus.dimensions.width} onChange={(e) => handleDimensionChange('uterus', 'width', e.target.value)} placeholder="0.0" />
              </div>
              <div className="bg-slate-100 p-2 rounded mb-3 text-center text-sm font-mono text-slate-600">
                Volumen Calc: <strong>{data.uterus.dimensions.volume} cc</strong>
              </div>
              <FormSelect 
                label="Miometrio" 
                value={data.uterus.myometrium}
                onChange={(e) => updateField('uterus', 'myometrium', e.target.value)}
                options={['Homogéneo', 'Heterogéneo difuso', 'Heterogéneo focal (Fibromas)', 'Adenomiosis sugestiva']} 
              />
              <div className="grid grid-cols-2 gap-4">
                 <FormInput label="Grosor Endometrio" type="number" step="0.1" value={data.uterus.endometriumThickness} onChange={(e) => updateField('uterus', 'endometriumThickness', e.target.value)} suffix="mm" />
                 <FormSelect 
                  label="Aspecto End." 
                  value={data.uterus.endometriumAppearance}
                  onChange={(e) => updateField('uterus', 'endometriumAppearance', e.target.value)}
                  options={['Trilaminar', 'Ecogénico', 'Lineal fino', 'Irregular', 'Líquido en cavidad']} 
                />
              </div>
            </section>

            {/* Ovaries */}
            {['rightOvary', 'leftOvary'].map((side) => {
              const isRight = side === 'rightOvary';
              const label = isRight ? 'Ovario Derecho' : 'Ovario Izquierdo';
              const ovaryData = isRight ? data.rightOvary : data.leftOvary;

              return (
                <section key={side} className={`p-4 rounded-lg border ${isRight ? 'bg-blue-50 border-blue-100' : 'bg-rose-50 border-rose-100'}`}>
                   <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">{label}</h3>
                    <label className="flex items-center text-xs text-slate-600 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={ovaryData.visible} 
                        onChange={(e) => updateField(side, 'visible', e.target.checked)}
                        className="mr-2"
                      />
                      Visible
                    </label>
                  </div>
                  
                  {ovaryData.visible && (
                    <>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <FormInput className="!mb-0" label="L (cm)" type="number" step="0.1" value={ovaryData.dimensions.length} onChange={(e) => handleDimensionChange(side as any, 'length', e.target.value)} />
                        <FormInput className="!mb-0" label="AP (cm)" type="number" step="0.1" value={ovaryData.dimensions.height} onChange={(e) => handleDimensionChange(side as any, 'height', e.target.value)} />
                        <FormInput className="!mb-0" label="T (cm)" type="number" step="0.1" value={ovaryData.dimensions.width} onChange={(e) => handleDimensionChange(side as any, 'width', e.target.value)} />
                      </div>
                      <div className="text-xs text-right text-slate-500 font-mono mb-2">Vol: {ovaryData.dimensions.volume} cc</div>
                      
                      <FormSelect 
                        label="Aspecto" 
                        value={ovaryData.appearance}
                        onChange={(e) => updateField(side, 'appearance', e.target.value)}
                        options={['Aspecto normal, folículos presentes', 'Micropoquístico', 'Quiste simple', 'Quiste complejo', 'Masa sólida']} 
                      />
                      <FormInput label="Notas / Detalles" value={ovaryData.notes} onChange={(e) => updateField(side, 'notes', e.target.value)} placeholder="Ej. Quiste de 30mm..." />
                    </>
                  )}
                </section>
              );
            })}
            
            {/* Posterior Compartment: Douglas, Torus, Fornix */}
            <section>
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-1">Compartimento Posterior</h3>
               <FormSelect 
                label="Fondo de Saco Douglas" 
                value={data.douglasPouch}
                onChange={(e) => updateField('root', 'douglasPouch', e.target.value)}
                options={['Sin líquido libre', 'Líquido libre escaso', 'Líquido libre moderado', 'Líquido libre abundante', 'Fondo de saco ocupado']} 
              />
              <FormSelect 
                label="Torus / Lig. Uterosacros" 
                value={data.torusUterinus}
                onChange={(e) => updateField('root', 'torusUterinus', e.target.value)}
                options={['Normal, no doloroso', 'Engrosamiento / Nódulo (Endometriosis)', 'Doloroso a la presión', 'No evaluable']} 
              />
              <FormSelect 
                label="Fondos de Saco Vaginales" 
                value={data.vaginalFornix}
                onChange={(e) => updateField('root', 'vaginalFornix', e.target.value)}
                options={['Libres, sin nódulos', 'Nódulo palpable/visible', 'Obliterados', 'Dolorosos al tacto del transductor']} 
              />
            </section>

             {/* Image Upload */}
             <section className="bg-slate-50 p-4 rounded-lg border border-slate-200">
               <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Imágenes del Estudio</h3>
               <div className="mb-4">
                 <label className="flex flex-col items-center px-4 py-6 bg-white text-blue rounded-lg shadow-sm tracking-wide uppercase border border-blue cursor-pointer hover:bg-slate-50 border-dashed border-2 border-slate-300">
                    <Upload className="w-8 h-8 text-slate-400" />
                    <span className="mt-2 text-sm leading-normal text-slate-500">Seleccionar imágenes</span>
                    <input type='file' className="hidden" multiple accept="image/*" onChange={handleImageUpload} />
                 </label>
               </div>
               
               {data.images.length > 0 && (
                 <div className="grid grid-cols-2 gap-2">
                   {data.images.map((img, idx) => (
                     <div key={idx} className="relative group aspect-square bg-black rounded overflow-hidden">
                       <img src={img} className="w-full h-full object-cover opacity-80" />
                       <button 
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                       >
                         <X size={14} />
                       </button>
                     </div>
                   ))}
                 </div>
               )}
            </section>

          </div>
          
          <div className="h-24"></div> {/* Spacer for scroll */}
        </div>
      </div>

      {/* RIGHT: Preview Panel */}
      <div className="flex-1 bg-slate-100 p-8 h-screen overflow-y-auto relative print:p-0 print:h-auto print:overflow-visible">
        
        {/* Floating Actions */}
        <div className="fixed bottom-6 right-6 flex flex-col gap-3 no-print z-50">
          <button 
            type="button"
            onClick={handleReset}
            className="bg-white text-slate-600 p-4 rounded-full shadow-lg hover:bg-slate-50 border border-slate-200 transition-all tooltip"
            title="Nuevo Reporte"
          >
            <RefreshCcw size={20} />
          </button>
          
          <button 
            type="button"
            onClick={handleGenerateAI}
            disabled={isGenerating}
            className={`flex items-center gap-2 p-4 rounded-full shadow-lg text-white font-semibold transition-all
              ${isGenerating ? 'bg-purple-400 cursor-wait' : 'bg-purple-600 hover:bg-purple-700'}
            `}
          >
            <Sparkles size={20} className={isGenerating ? 'animate-spin' : ''} />
            {isGenerating ? 'Generando...' : 'Generar Conclusión IA'}
          </button>

          <button 
            type="button"
            onClick={handleDownloadPDF}
            disabled={isDownloading}
             className={`flex items-center gap-2 p-4 rounded-full shadow-lg text-white font-semibold transition-all
              ${isDownloading ? 'bg-slate-400 cursor-wait' : 'bg-slate-700 hover:bg-slate-800'}
            `}
          >
            <Download size={20} className={isDownloading ? 'animate-bounce' : ''} />
            <span className="font-semibold">{isDownloading ? 'Creando PDF...' : 'Descargar PDF'}</span>
          </button>

          <button 
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 bg-medical-600 text-white p-4 rounded-full shadow-lg hover:bg-medical-700 transition-all"
          >
            <Printer size={20} />
            <span className="font-semibold">Imprimir</span>
          </button>
        </div>

        {/* Paper Container */}
        <div className="flex justify-center min-h-[1100px] pb-24">
           <ReportPreview data={data} />
        </div>
        
      </div>

    </div>
  );
};

export default App;