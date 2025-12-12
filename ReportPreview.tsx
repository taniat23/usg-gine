import React from 'react';
import { ReportData } from '../types';

interface ReportPreviewProps {
  data: ReportData;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ data }) => {
  return (
    <div id="report-content" className="w-full h-full bg-white shadow-lg p-10 max-w-[210mm] mx-auto text-slate-800 report-preview print:shadow-none print:p-0">
      
      {/* Header */}
      <div className="border-b-4 border-medical-600 pb-6 mb-8 flex justify-between items-start">
        <div className="flex items-center gap-4">
          {data.logo ? (
             <img src={data.logo} alt="Logo Clínica" className="h-24 w-auto object-contain max-w-[200px]" />
          ) : (
             <div className="h-20 w-20 bg-slate-100 flex items-center justify-center text-slate-400 rounded-lg border border-slate-200">
               <span className="text-xs text-center px-1">Sin Logo</span>
             </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">INFORME ECOGRÁFICO</h1>
            <h2 className="text-lg text-medical-600 font-semibold mt-1">GINECOLÓGICO / TRANSVAGINAL</h2>
          </div>
        </div>
        <div className="text-right text-sm text-slate-500 pt-2">
          <p>Fecha: {data.date}</p>
          <p>ID: {data.patientId || 'N/A'}</p>
        </div>
      </div>

      {/* Patient Info Grid */}
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-8 grid grid-cols-2 gap-y-2 gap-x-8 text-sm">
        <div className="flex justify-between border-b border-slate-200 py-1">
          <span className="font-semibold text-slate-600">Paciente:</span>
          <span className="font-bold">{data.patientName || '_________________'}</span>
        </div>
        <div className="flex justify-between border-b border-slate-200 py-1">
          <span className="font-semibold text-slate-600">Edad:</span>
          <span>{data.patientAge} años</span>
        </div>
        <div className="flex justify-between border-b border-slate-200 py-1">
          <span className="font-semibold text-slate-600">Médico Referente:</span>
          <span>{data.referringDoctor}</span>
        </div>
        <div className="flex justify-between border-b border-slate-200 py-1">
          <span className="font-semibold text-slate-600">F.U.M:</span>
          <span>{data.lastPeriod || 'No refiere'}</span>
        </div>
        <div className="col-span-2 mt-2">
          <span className="font-semibold text-slate-600 block mb-1">Indicación Clínica:</span>
          <p className="italic text-slate-700">{data.indication || 'Control de rutina'}</p>
        </div>
      </div>

      {/* Report Body */}
      <div className="space-y-6 text-sm leading-relaxed">
        
        {/* Bladder */}
        <div>
          <h3 className="text-medical-700 font-bold uppercase text-xs tracking-wider border-b border-slate-200 mb-2">Vejiga Urinaria</h3>
          <p>{data.bladder}</p>
        </div>

        {/* Uterus */}
        <div>
          <h3 className="text-medical-700 font-bold uppercase text-xs tracking-wider border-b border-slate-200 mb-2">Útero</h3>
          <div className="grid grid-cols-1 gap-2">
            <p><span className="font-semibold">Posición:</span> {data.uterus.position}.</p>
            <p><span className="font-semibold">Dimensiones:</span> {data.uterus.dimensions.length} x {data.uterus.dimensions.height} x {data.uterus.dimensions.width} cm.</p>
            <p><span className="font-semibold">Volumen:</span> {data.uterus.dimensions.volume} cc.</p>
            <p><span className="font-semibold">Miometrio:</span> {data.uterus.myometrium}.</p>
            <p><span className="font-semibold">Endometrio:</span> Grosor de {data.uterus.endometriumThickness || '--'} mm, aspecto {data.uterus.endometriumAppearance}.</p>
          </div>
        </div>

        {/* Ovaries */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <h3 className="text-medical-700 font-bold uppercase text-xs tracking-wider border-b border-slate-200 mb-2">Ovario Derecho</h3>
            {!data.rightOvary.visible ? (
              <p className="italic text-slate-500">No visualizado / Ovariectomía</p>
            ) : (
              <ul className="list-disc list-inside space-y-1">
                <li><span className="font-semibold">Dimensiones:</span> {data.rightOvary.dimensions.length} x {data.rightOvary.dimensions.height} x {data.rightOvary.dimensions.width} cm</li>
                <li><span className="font-semibold">Volumen:</span> {data.rightOvary.dimensions.volume} cc</li>
                <li>{data.rightOvary.appearance}</li>
                {data.rightOvary.notes && <li>{data.rightOvary.notes}</li>}
              </ul>
            )}
          </div>
          <div>
            <h3 className="text-medical-700 font-bold uppercase text-xs tracking-wider border-b border-slate-200 mb-2">Ovario Izquierdo</h3>
            {!data.leftOvary.visible ? (
              <p className="italic text-slate-500">No visualizado / Ovariectomía</p>
            ) : (
              <ul className="list-disc list-inside space-y-1">
                <li><span className="font-semibold">Dimensiones:</span> {data.leftOvary.dimensions.length} x {data.leftOvary.dimensions.height} x {data.leftOvary.dimensions.width} cm</li>
                <li><span className="font-semibold">Volumen:</span> {data.leftOvary.dimensions.volume} cc</li>
                <li>{data.leftOvary.appearance}</li>
                {data.leftOvary.notes && <li>{data.leftOvary.notes}</li>}
              </ul>
            )}
          </div>
        </div>

        {/* Posterior Compartment (Douglas, Torus, Fornices) */}
        <div>
          <h3 className="text-medical-700 font-bold uppercase text-xs tracking-wider border-b border-slate-200 mb-2">Compartimento Posterior / Fondos de Saco</h3>
          <div className="grid grid-cols-1 gap-1">
            <p><span className="font-semibold">Fondo de Saco de Douglas:</span> {data.douglasPouch}</p>
            <p><span className="font-semibold">Torus Uterino / Lig. Uterosacros:</span> {data.torusUterinus}</p>
            <p><span className="font-semibold">Fondos de Saco Vaginales:</span> {data.vaginalFornix}</p>
          </div>
        </div>
      </div>

      {/* Images Section */}
      {data.images.length > 0 && (
        <div className="mt-8 break-inside-avoid">
           <h3 className="text-medical-700 font-bold uppercase text-xs tracking-wider border-b border-slate-200 mb-4">Imágenes del Estudio</h3>
           <div className="grid grid-cols-2 gap-4">
              {data.images.map((img, index) => (
                <div key={index} className="aspect-[4/3] bg-black border border-slate-300 overflow-hidden rounded-sm flex items-center justify-center">
                  <img src={img} alt={`Ecografía ${index + 1}`} className="w-full h-full object-contain" />
                </div>
              ))}
           </div>
        </div>
      )}

      {/* Conclusion */}
      <div className="mt-8 bg-medical-50 border-l-4 border-medical-500 p-4 rounded-r-lg break-inside-avoid">
        <h3 className="text-medical-800 font-bold text-base mb-2 uppercase">Conclusión Diagnóstica</h3>
        <div className="whitespace-pre-wrap text-slate-800 font-medium">
          {data.conclusion || 'Pendiente de redacción...'}
        </div>
      </div>

      {/* Footer / Signature Placeholder */}
      <div className="mt-16 pt-8 border-t border-slate-300 flex justify-between items-center break-inside-avoid">
        <div className="text-xs text-slate-400">
          Generado con GinecoReport AI
        </div>
        <div className="text-center w-64">
          <div className="h-16 border-b border-slate-400 mb-2"></div>
          <p className="font-bold text-slate-800 text-sm">Firma del Médico / Sonografista</p>
        </div>
      </div>

    </div>
  );
};