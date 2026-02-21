
import React, { useState } from 'react';
import { Activity, ActivityCategory, StudentInfo, SubmissionFeedback } from './types';
import { ActivityItem } from './components/ActivityItem';
import { analyzeExtensionActivities, generateSummaryParagraph } from './services/geminiService';
import { uploadToGoogleDrive } from './services/uploadService';

// =========================================================================
// PROFESSOR: COLE A URL QUE VOCÊ GEROU NO GOOGLE APPS SCRIPT AQUI:
const DRIVE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyurO6UuVYtaCq3VBtYWRnT9MYGyKhwSKvS5ELgaMOvpUj4QWKvDy08cEBXHzgNs4Q/exec';
// =========================================================================

const App: React.FC = () => {
  const [student, setStudent] = useState<StudentInfo>({
    name: '',
    registration: '',
    period: '',
    email: ''
  });

  const [activities, setActivities] = useState<Activity[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmissionFeedback | null>(null);
  const [step, setStep] = useState(1);

  // States for new activity form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ActivityCategory>(ActivityCategory.PROJETOS);
  const [newHours, setNewHours] = useState<number | ''>('');
  const [newDate, setNewDate] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newFile, setNewFile] = useState<{ data: string, name: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewFile({ data: reader.result as string, name: file.name });
      };
      reader.readAsDataURL(file);
    }
  };

  const addActivity = () => {
    if (!newTitle || !newHours || !newDate) {
      alert("Por favor, preencha Título, Carga Horária e Data/Período.");
      return;
    }
    const activity: Activity = {
      id: crypto.randomUUID(),
      title: newTitle, 
      category: newCategory, 
      hours: Number(newHours),
      date: newDate,
      description: newDescription, 
      file: newFile?.data, 
      fileName: newFile?.name
    };
    setActivities([...activities, activity]);
    // Reset form
    setNewTitle(''); 
    setNewHours(''); 
    setNewDate('');
    setNewDescription(''); 
    setNewFile(null);
  };

  const removeActivity = (id: string) => {
    setActivities(activities.filter(a => a.id !== id));
  };

  const finalSubmit = async () => {
    if (!DRIVE_SCRIPT_URL || DRIVE_SCRIPT_URL.includes('SUA_URL')) {
      alert("⚠️ Teste interrompido: Você precisa colar a URL do seu Google Script no código (App.tsx).");
      return;
    }

    setIsSubmitting(true);
    try {
      const totalHours = activities.reduce((sum, a) => sum + a.hours, 0);
      
      // Gera o resumo acadêmico via IA antes de enviar
      const summary = await generateSummaryParagraph(student.name, activities, totalHours);
      
      await uploadToGoogleDrive(DRIVE_SCRIPT_URL, student, activities, summary);
      
      alert("✅ ENVIO REALIZADO COM SUCESSO!\n\nSeus documentos foram processados e o relatório final foi encaminhado ao PRAExt da COECI-AP.");
      setActivities([]);
      setStep(1);
      setFeedback(null);
      setStudent({ name: '', registration: '', period: '', email: '' });
    } catch (error) {
      alert("❌ Erro no envio: " + (error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalHours = activities.reduce((sum, a) => sum + a.hours, 0);

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 md:px-0 bg-slate-50">
      <div className="max-w-4xl w-full">
        {/* Header Institucional UTFPR */}
        <header className="mb-12 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-slate-900 rounded-3xl shadow-xl mb-5 ring-4 ring-yellow-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Portal de Gestão da Extensão</h1>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="h-px w-8 bg-yellow-500"></span>
            <p className="text-slate-600 font-bold uppercase tracking-widest text-sm">Engenharia Civil - UTFPR-AP</p>
            <span className="h-px w-8 bg-yellow-500"></span>
          </div>
        </header>

        <div className="flex items-center justify-between mb-10 max-w-md mx-auto relative px-4">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 -translate-y-1/2"></div>
          {[1, 2, 3].map((s) => (
            <div 
              key={s}
              className={`w-11 h-11 rounded-full flex items-center justify-center font-bold transition-all border-2 ${
                step >= s ? 'bg-slate-900 text-yellow-400 border-slate-900 shadow-lg scale-110' : 'bg-white text-slate-400 border-slate-200'
              }`}
            >
              {s}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-slate-100 animate-fadeIn">
            <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-900 flex items-center justify-center text-sm font-black">1</span>
              Identificação do Acadêmico
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase ml-1">Nome Completo</label>
                <input type="text" value={student.name} onChange={(e) => setStudent({...student, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-yellow-400 focus:bg-white outline-none transition-all" placeholder="Digite seu nome completo" />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase ml-1">Matrícula (RA)</label>
                <input type="text" value={student.registration} onChange={(e) => setStudent({...student, registration: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-yellow-400 focus:bg-white outline-none transition-all" placeholder="Ex: 1234567" />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase ml-1">Período Letivo</label>
                <select value={student.period} onChange={(e) => setStudent({...student, period: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-yellow-400 focus:bg-white outline-none appearance-none cursor-pointer">
                  <option value="">Selecione o período...</option>
                  {[1,2,3,4,5,6,7,8,9,10].map(p => <option key={p} value={p}>{p}º Período</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase ml-1">E-mail Institucional</label>
                <input type="email" value={student.email} onChange={(e) => setStudent({...student, email: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-yellow-400 focus:bg-white outline-none transition-all" placeholder="nome@alunos.utfpr.edu.br" />
              </div>
            </div>
            <div className="mt-10 flex justify-end">
              <button onClick={() => setStep(2)} disabled={!student.name || !student.registration} className="bg-slate-900 text-yellow-400 font-black py-4 px-10 rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl disabled:opacity-50 disabled:scale-100">
                CONTINUAR
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-100 sticky top-4">
                  <h2 className="text-xl font-bold text-slate-800 mb-6">Nova Atividade</h2>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-400 uppercase ml-1">Título</label>
                      <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none" placeholder="Ex.: Projeto Calouro Solidário" />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-400 uppercase ml-1">Classificação</label>
                      <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as ActivityCategory)} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none cursor-pointer">
                        {Object.values(ActivityCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase ml-1">Carga Horária (h)</label>
                        <input type="number" value={newHours} onChange={(e) => setNewHours(e.target.value === '' ? '' : Number(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none" placeholder="Ex: 40" />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase ml-1">Data/Período</label>
                        <input type="text" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none" placeholder="" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-black text-slate-400 uppercase ml-1">Resumo da Atividade</label>
                      <textarea value={newDescription} onChange={(e) => setNewDescription(e.target.value)} rows={3} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl text-sm focus:ring-2 focus:ring-yellow-400 outline-none resize-none" placeholder="O que você desenvolveu?" />
                    </div>

                    <div className="bg-slate-50 p-5 rounded-2xl border-2 border-dashed border-slate-200 hover:border-yellow-400 transition-colors">
                      <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-tighter">Anexar Comprovante (PDF/JPG)</label>
                      <input type="file" onChange={handleFileChange} className="text-xs w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-yellow-400 hover:file:bg-slate-800" />
                      {newFile && <p className="text-[10px] text-blue-600 mt-3 font-bold flex items-center gap-1">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"/></svg>
                        {newFile.name}
                      </p>}
                    </div>
                    <button onClick={addActivity} className="w-full bg-slate-900 text-yellow-400 font-black py-4 rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95">
                      ADICIONAR À LISTA
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="flex justify-between items-end mb-8 px-2">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Registro de Atividades</h3>
                    <p className="text-slate-500 text-sm font-medium">{activities.length} itens cadastrados</p>
                  </div>
                  <div className="text-right bg-slate-900 px-6 py-3 rounded-2xl shadow-lg border-b-4 border-yellow-400">
                    <p className="text-3xl font-black text-yellow-400 leading-none">{totalHours}h</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Geral</p>
                  </div>
                </div>

                {activities.length === 0 ? (
                  <div className="bg-slate-100 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-20 text-center">
                    <div className="inline-flex p-4 bg-slate-200 rounded-full mb-4">
                      <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <p className="text-slate-400 font-bold">Nenhuma atividade registrada ainda.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {activities.map(activity => (
                      <ActivityItem key={activity.id} activity={activity} onRemove={() => removeActivity(activity.id)} />
                    ))}
                  </div>
                )}

                <div className="mt-10 flex justify-between gap-4">
                  <button onClick={() => setStep(1)} className="text-slate-500 font-bold px-8 py-4 border-2 border-slate-200 rounded-2xl hover:bg-slate-100 transition-colors uppercase text-xs tracking-widest">VOLTAR</button>
                  <button onClick={() => setStep(3)} disabled={activities.length === 0} className="bg-slate-900 text-yellow-400 font-black px-12 py-4 rounded-2xl shadow-xl disabled:opacity-50 hover:scale-105 active:scale-95 transition-all uppercase text-xs tracking-widest">REVISAR ENVIO</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-[3rem] shadow-2xl p-8 md:p-14 border border-slate-100 animate-fadeIn text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-yellow-400"></div>
            <h2 className="text-4xl font-black text-slate-900 mb-10">Conferência Final</h2>
            
            <div className="max-w-xl mx-auto space-y-6">
              <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                <div className="flex flex-col items-center gap-2 mb-6">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Acadêmico(a)</span>
                  <p className="text-3xl font-black text-slate-900 leading-tight">{student.name}</p>
                  <p className="text-slate-500 font-bold">Registro Acadêmico: {student.registration}</p>
                </div>
                
                <div className="h-px bg-slate-200 w-full mb-6"></div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-3xl font-black text-slate-900">{activities.length}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Atividades</p>
                  </div>
                  <div className="text-center p-4 bg-slate-900 rounded-2xl shadow-lg border-b-4 border-yellow-400">
                    <p className="text-3xl font-black text-yellow-400">{totalHours}h</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 text-white">Carga Total</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-12 flex flex-col md:flex-row gap-6 justify-center">
              <button onClick={() => setStep(2)} className="py-5 px-10 font-black text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest text-sm">VOLTAR PARA EDIÇÃO</button>
              <button onClick={finalSubmit} disabled={isSubmitting} className="bg-slate-900 text-yellow-400 font-black py-6 px-16 rounded-[2rem] shadow-2xl text-2xl disabled:opacity-50 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 mx-auto md:mx-0">
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-6 w-6 text-yellow-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    GERANDO RELATÓRIO...
                  </>
                ) : 'CONFIRMAR E ENVIAR'}
              </button>
            </div>
            
            <p className="mt-10 text-slate-400 text-xs font-medium italic">Ao confirmar, os documentos e informações serão enviados para o PRAExt da COECI-AP.</p>
          </div>
        )}

        <footer className="mt-20 text-center pb-12 px-6">
          <p className="text-slate-700 font-black text-xs uppercase tracking-wider mb-2">Coordenação do Curso de Engenharia Civil - COECI-AP</p>
          <p className="text-slate-500 font-bold text-[10px] mb-4">
            Professor Responsável pela Extensão (PRAExt): <span className="text-slate-900 underline decoration-yellow-400">Prof. Dr. Renan Borelli Galvão</span> (renanbgalvao@utfpr.edu.br)
          </p>

        </footer>
      </div>
    </div>
  );
};

export default App;
