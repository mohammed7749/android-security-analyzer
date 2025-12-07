import React, { useState, useEffect } from 'react';
import { Upload, Shield, FileText, AlertTriangle, CheckCircle, Download, RefreshCw, Printer, Terminal as TerminalIcon, Search, X } from 'lucide-react';
import { AnalysisReport, AnalysisStep, Severity } from './types';
import { generateMockReport } from './utils/mockData';
import { Terminal } from './components/Terminal';
import { ReportTemplate } from './components/ReportTemplate';
import { CodeSnippet } from './components/CodeSnippet';

// Helper for Arabic translation of steps
const stepLabels: Record<AnalysisStep, string> = {
  [AnalysisStep.IDLE]: 'انتظار الملف',
  [AnalysisStep.VALIDATING]: 'التحقق من التصريح...',
  [AnalysisStep.DECOMPILING]: 'فك الحزمة واسترجاع الكود (Apktool/Jadx)...',
  [AnalysisStep.STATIC_ANALYSIS]: 'فحص الثغرات الساكن (Static Analysis)...',
  [AnalysisStep.STRUCTURAL_ANALYSIS]: 'تحليل بنيوية الكود (Call Graphs)...',
  [AnalysisStep.DYNAMIC_PREP]: 'تجهيز بيئة التحليل الديناميكي...',
  [AnalysisStep.GENERATING_REPORT]: 'إعداد التقرير النهائي...',
  [AnalysisStep.COMPLETED]: 'تم الانتهاء',
};

export default function App() {
  const [step, setStep] = useState<AnalysisStep>(AnalysisStep.IDLE);
  const [logs, setLogs] = useState<string[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [viewMode, setViewMode] = useState<'DASHBOARD' | 'REPORT'>('DASHBOARD');
  const [searchQuery, setSearchQuery] = useState('');

  const addLog = (msg: string) => setLogs(prev => [...prev, msg]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!authorized) {
      alert("الرجاء تأكيد تصريح الاختبار أولاً.");
      return;
    }
    const file = e.target.files?.[0];
    if (file) {
      startAnalysis(file.name);
    }
  };

  const startAnalysis = async (fileName: string) => {
    setStep(AnalysisStep.VALIDATING);
    setLogs([]);
    setSearchQuery('');
    setViewMode('DASHBOARD');
    
    const steps = [
      { s: AnalysisStep.VALIDATING, t: 1000, msg: `Checking permissions for ${fileName}... OK` },
      { s: AnalysisStep.DECOMPILING, t: 2500, msg: `Decompiling resources and dex files... Extracted AndroidManifest.xml` },
      { s: AnalysisStep.STATIC_ANALYSIS, t: 2000, msg: `Scanning for hardcoded secrets... FOUND 3 ISSUES` },
      { s: AnalysisStep.STATIC_ANALYSIS, t: 1500, msg: `Verifying crypto implementations... MD5 usage detected` },
      { s: AnalysisStep.STRUCTURAL_ANALYSIS, t: 2000, msg: `Building call graph for PaymentActivity...` },
      { s: AnalysisStep.DYNAMIC_PREP, t: 1500, msg: `Simulating hook points for Frida...` },
      { s: AnalysisStep.GENERATING_REPORT, t: 1000, msg: `Compiling PDF artifacts...` },
      { s: AnalysisStep.COMPLETED, t: 500, msg: `Analysis Complete.` },
    ];

    for (const sequence of steps) {
      setStep(sequence.s);
      addLog(`[${new Date().toLocaleTimeString()}] ${sequence.msg}`);
      await new Promise(r => setTimeout(r, sequence.t));
    }
    
    setReport(generateMockReport());
  };

  const reset = () => {
    setStep(AnalysisStep.IDLE);
    setReport(null);
    setLogs([]);
    setSearchQuery('');
  };

  // Filter vulnerabilities based on search query
  const filteredVulnerabilities = report?.vulnerabilities.filter(v => 
    v.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.category.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-secondary text-slate-200 flex flex-col">
      {/* Header */}
      <header className="bg-primary border-b border-slate-700 p-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-accent/10 p-2 rounded-lg">
              <Shield className="w-8 h-8 text-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">كاشف <span className="text-accent text-sm font-light">KASHIF</span></h1>
              <p className="text-xs text-slate-400">Android Security Analysis Assistant</p>
            </div>
          </div>
          <div className="flex gap-4">
             {step === AnalysisStep.COMPLETED && (
                <>
                  <button 
                    onClick={() => setViewMode(viewMode === 'DASHBOARD' ? 'REPORT' : 'DASHBOARD')}
                    className="flex items-center gap-2 px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 transition"
                  >
                    <FileText size={18} />
                    {viewMode === 'DASHBOARD' ? 'عرض التقرير' : 'لوحة التحكم'}
                  </button>
                  <button 
                    onClick={reset}
                    className="flex items-center gap-2 px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 transition"
                  >
                    <RefreshCw size={18} />
                    تحليل جديد
                  </button>
                </>
             )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto p-4 md:p-8">
        
        {/* Upload State */}
        {step === AnalysisStep.IDLE && (
          <div className="h-[60vh] flex flex-col items-center justify-center animate-fade-in">
            <div className="max-w-xl w-full bg-primary/50 border-2 border-dashed border-slate-600 rounded-2xl p-12 text-center hover:border-accent transition-colors relative group">
              <input 
                type="file" 
                accept=".apk,.aab" 
                onChange={handleUpload}
                disabled={!authorized}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <div className="flex flex-col items-center gap-4 group-hover:scale-105 transition-transform">
                <div className="bg-slate-800 p-6 rounded-full">
                  <Upload className={`w-12 h-12 ${authorized ? 'text-accent' : 'text-slate-500'}`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">رفع ملف APK للتحليل</h3>
                  <p className="text-slate-400">قم بسحب الملف هنا أو اضغط للاختيار</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
              <input 
                type="checkbox" 
                id="auth-check" 
                checked={authorized}
                onChange={(e) => setAuthorized(e.target.checked)}
                className="w-5 h-5 accent-accent cursor-pointer"
              />
              <label htmlFor="auth-check" className="text-sm cursor-pointer select-none">
                أقر بأنني أمتلك تصريحًا رسميًا لاختبار أمان هذا التطبيق، وأتحمل المسؤولية الكاملة.
              </label>
            </div>
          </div>
        )}

        {/* Processing State */}
        {step !== AnalysisStep.IDLE && step !== AnalysisStep.COMPLETED && (
          <div className="max-w-3xl mx-auto space-y-8 mt-12">
             <div className="text-center">
                <h2 className="text-2xl font-bold mb-2 text-white">{stepLabels[step]}</h2>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-accent animate-progress-indeterminate"></div>
                </div>
             </div>
             <Terminal step={step} logs={logs} />
          </div>
        )}

        {/* Results State */}
        {step === AnalysisStep.COMPLETED && report && (
          <div className="animate-fade-in">
            
            {viewMode === 'DASHBOARD' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Col: Stats */}
                <div className="space-y-6">
                  {/* Metadata Card */}
                  <div className="bg-primary border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-white">
                      <TerminalIcon size={20} />
                      بيانات التطبيق
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between border-b border-slate-800 pb-2">
                        <span className="text-slate-400">Package</span>
                        <span className="font-mono text-accent">{report.metadata.packageName}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-2">
                        <span className="text-slate-400">Version</span>
                        <span>{report.metadata.versionName} ({report.metadata.versionCode})</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-2">
                        <span className="text-slate-400">SDK (Min/Target)</span>
                        <span>{report.metadata.minSdk} / {report.metadata.targetSdk}</span>
                      </div>
                       <div className="flex justify-between pt-2">
                        <span className="text-slate-400">Size</span>
                        <span>{report.metadata.size}</span>
                      </div>
                    </div>
                  </div>

                  {/* Components Stats */}
                  <div className="bg-primary border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4 text-white">المكونات (Components)</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-800 p-3 rounded text-center">
                        <div className="text-2xl font-bold text-blue-400">{report.exportedComponents.activities}</div>
                        <div className="text-xs text-slate-400">Activities</div>
                      </div>
                      <div className="bg-slate-800 p-3 rounded text-center">
                        <div className="text-2xl font-bold text-green-400">{report.exportedComponents.services}</div>
                        <div className="text-xs text-slate-400">Services</div>
                      </div>
                      <div className="bg-slate-800 p-3 rounded text-center">
                        <div className="text-2xl font-bold text-purple-400">{report.exportedComponents.receivers}</div>
                        <div className="text-xs text-slate-400">Receivers</div>
                      </div>
                      <div className="bg-slate-800 p-3 rounded text-center">
                        <div className="text-2xl font-bold text-orange-400">{report.exportedComponents.providers}</div>
                        <div className="text-xs text-slate-400">Providers</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Col: Vulnerabilities */}
                <div className="lg:col-span-2 space-y-6">
                   {/* Summary Banner */}
                   <div className="bg-gradient-to-l from-red-900/40 to-red-900/10 border border-red-500/30 rounded-xl p-6 mb-6">
                      <div className="flex items-start gap-4 mb-5">
                          <div className="bg-red-500/20 p-3 rounded-full shrink-0">
                              <AlertTriangle className="text-red-500 w-6 h-6" />
                          </div>
                          <div>
                              <h3 className="text-xl font-bold text-red-100">تم اكتشاف مخاطر أمنية عالية</h3>
                              <p className="text-red-200/70 text-sm mt-1 leading-relaxed">
                                  وجد التحليل مؤشرات خطيرة تتطلب اهتماماً فورياً. يوصى بشدة بمعالجة هذه الثغرات قبل نشر التطبيق لتجنب أي استغلال أمني.
                              </p>
                          </div>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
                          <div className="bg-red-950/40 rounded-lg p-4 border border-red-500/20 flex flex-col items-center justify-center text-center">
                              <span className="text-red-200 text-sm font-medium mb-1">Critical</span>
                              <span className="text-3xl font-bold text-red-500">{report.vulnerabilities.filter(v => v.severity === Severity.CRITICAL).length}</span>
                              <span className="text-xs text-red-400/60 mt-1">حرجة</span>
                          </div>
                          <div className="bg-orange-950/40 rounded-lg p-4 border border-orange-500/20 flex flex-col items-center justify-center text-center">
                              <span className="text-orange-200 text-sm font-medium mb-1">High</span>
                              <span className="text-3xl font-bold text-orange-500">{report.vulnerabilities.filter(v => v.severity === Severity.HIGH).length}</span>
                              <span className="text-xs text-orange-400/60 mt-1">عالية</span>
                          </div>
                      </div>
                   </div>

                   {/* Search Bar */}
                   <div className="relative">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input 
                        type="text" 
                        placeholder="بحث عن ثغرة (العنوان، المعرف، الوصف)..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg py-3 pr-10 pl-10 text-slate-200 focus:outline-none focus:border-accent transition-colors placeholder:text-slate-500"
                      />
                      {searchQuery && (
                        <button 
                          onClick={() => setSearchQuery('')}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                        >
                          <X size={18} />
                        </button>
                      )}
                   </div>
                   
                   <div className="text-sm text-slate-400 px-1 mb-2">
                     تم العثور على {filteredVulnerabilities.length} ثغرة مطابقة
                   </div>

                   {/* List */}
                   <div className="space-y-4">
                      {filteredVulnerabilities.length > 0 ? (
                        filteredVulnerabilities.map((vuln) => (
                          <div key={vuln.id} className="bg-primary border border-slate-700 rounded-xl p-5 hover:border-slate-500 transition group">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                <span className={`w-2 h-2 rounded-full ${
                                  vuln.severity === Severity.CRITICAL ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 
                                  vuln.severity === Severity.HIGH ? 'bg-orange-500' : 'bg-blue-500'
                                }`} />
                                <h4 className="font-bold text-lg group-hover:text-accent transition-colors">{vuln.title}</h4>
                              </div>
                              <span className="text-xs font-mono text-slate-500 bg-slate-800 px-2 py-1 rounded">{vuln.id}</span>
                            </div>
                            
                            <p className="text-slate-300 text-sm mb-4 leading-relaxed">{vuln.description}</p>
                            
                            {vuln.snippet && (
                              <CodeSnippet 
                                code={vuln.snippet} 
                                fileName={vuln.file} 
                                line={vuln.line}
                                language={vuln.file.endsWith('.xml') ? 'markup' : 'java'}
                              />
                            )}

                            <div className="flex items-center gap-2 text-xs text-green-400 bg-green-900/10 p-2 rounded border border-green-900/30">
                              <CheckCircle size={14} />
                              <span>{vuln.recommendation}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center p-8 text-slate-500 bg-slate-800/30 rounded-xl border border-dashed border-slate-700">
                          لا توجد نتائج مطابقة للبحث
                        </div>
                      )}
                   </div>
                </div>

              </div>
            ) : (
              // Report View Mode
              <div className="relative">
                <div className="fixed bottom-8 left-8 z-50 flex flex-col gap-2 no-print">
                   <button onClick={() => window.print()} className="bg-accent hover:bg-blue-600 text-white p-4 rounded-full shadow-lg transition flex items-center justify-center gap-2">
                     <Printer />
                     <span>طباعة PDF</span>
                   </button>
                </div>
                <div className="bg-slate-200 text-black rounded-lg overflow-hidden min-h-screen">
                   <ReportTemplate report={report} />
                </div>
              </div>
            )}
            
          </div>
        )}
      </main>
    </div>
  );
}