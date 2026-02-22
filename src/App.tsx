/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Anchor, 
  UserPlus, 
  GraduationCap, 
  FileText, 
  Send, 
  X, 
  CheckCircle2, 
  Phone, 
  Mail, 
  Upload,
  Globe,
  ChevronRight,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types & Constants ---

type Language = 'UA' | 'EN';

interface Translations {
  title: string;
  subtitle: string;
  abiturientBtn: string;
  studentBtn: string;
  backHome: string;
  
  // Abiturient Section
  abiturientTitle: string;
  abiturientInfo: string;
  submitDocs: string;
  
  // Student Section
  studentTitle: string;
  orderStudyCert: string;
  orderEdeboCert: string;
  
  // Form Fields
  fullName: string;
  admissionBase: string;
  phone: string;
  email: string;
  uploadPdf: string;
  uploadRezerv: string;
  studyForm: string;
  course: string;
  groupNumber: string;
  send: string;
  cancel: string;
  
  // Options
  bases: string[];
  studyForms: string[];
  courses: string[];
  
  // Messages
  confirmMsg: string;
  successAbiturient: string;
  successStudent: string;
  errorMsg: string;
}

const translations: Record<Language, Translations> = {
  UA: {
    title: 'ВСП «ДІВТ НТУ»',
    subtitle: 'Відокремлений структурний підрозділ «Дунайський інститут водного транспорту Національного транспортного університету»',
    abiturientBtn: 'Абітурієнту',
    studentBtn: 'Здобувачу вищої освіти',
    backHome: 'На головну',
    
    abiturientTitle: 'Інформація для абітурієнтів',
    abiturientInfo: 'Приєднуйтесь до команди професіоналів морської галузі. Ми пропонуємо сучасну освіту, практичну підготовку та гарантоване працевлаштування.',
    submitDocs: 'Подати документи',
    
    studentTitle: 'Сервіси для студентів',
    orderStudyCert: 'Замовити довідку з місця навчання',
    orderEdeboCert: 'Замовити довідку з ЄДЕБО',
    
    fullName: 'ПІБ (повністю)',
    admissionBase: 'База вступу',
    phone: 'Телефон',
    email: 'Email',
    uploadPdf: 'Завантажити документи (PDF)',
    uploadRezerv: 'Витяг з Резерв+ (PDF)',
    studyForm: 'Форма навчання',
    course: 'Курс',
    groupNumber: 'Номер групи',
    send: 'Відправити',
    cancel: 'Скасувати',
    
    bases: ['Після школи', 'Після коледжу', 'Після вищої освіти'],
    studyForms: ['Денна', 'Заочна'],
    courses: ['1', '1ск', '2', '2са', '3', '3ск', '4'],
    
    confirmMsg: 'Ви впевнені, що хочете відправити заявку?',
    successAbiturient: 'Дякуємо за вашу заявку! Наші спеціалісти зв\'яжуться з вами найближчим часом.',
    successStudent: 'Ваше замовлення прийняте! Ви можете отримати довідку в четвер з 9:00 до 14:00.',
    errorMsg: 'Сталася помилка при відправці. Спробуйте пізніше.'
  },
  EN: {
    title: 'VSP "DIWT NTU"',
    subtitle: 'Separate Structural Unit "Danube Institute of Water Transport of the National Transport University"',
    abiturientBtn: 'Applicant',
    studentBtn: 'Student',
    backHome: 'Home',
    
    abiturientTitle: 'Information for Applicants',
    abiturientInfo: 'Join the team of maritime professionals. We offer modern education, practical training, and guaranteed employment.',
    submitDocs: 'Submit Documents',
    
    studentTitle: 'Student Services',
    orderStudyCert: 'Order Study Certificate',
    orderEdeboCert: 'Order EDEBO Certificate',
    
    fullName: 'Full Name',
    admissionBase: 'Admission Base',
    phone: 'Phone',
    email: 'Email',
    uploadPdf: 'Upload Documents (PDF)',
    uploadRezerv: 'Extract from Rezerv+ (PDF)',
    studyForm: 'Study Form',
    course: 'Course',
    groupNumber: 'Group Number',
    send: 'Send',
    cancel: 'Cancel',
    
    bases: ['After School', 'After College', 'After Higher Education'],
    studyForms: ['Full-time', 'Part-time'],
    courses: ['1', '1sk', '2', '2sa', '3', '3sk', '4'],
    
    confirmMsg: 'Are you sure you want to submit the application?',
    successAbiturient: 'Thank you for your application! Our specialists will contact you shortly.',
    successStudent: 'Your order has been accepted! You can pick up the certificate on Thursday from 9:00 to 14:00.',
    errorMsg: 'An error occurred during submission. Please try again later.'
  }
};

const TELEGRAM_TOKEN = '8458608349:AAH9D0nd8MZs8DXc4x69aDJukf00CxyA5dM';
const TELEGRAM_CHAT_ID = '-5113491134';

// --- Components ---

export default function App() {
  const [lang, setLang] = useState<Language>('UA');
  const [view, setView] = useState<'home' | 'abiturient' | 'student'>('home');
  const [modal, setModal] = useState<'none' | 'abiturientForm' | 'studentForm'>('none');
  const [studentFormType, setStudentFormType] = useState<'study' | 'edebo'>('study');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const t = translations[lang];

  const handleLanguageToggle = () => {
    setLang(prev => prev === 'UA' ? 'EN' : 'UA');
  };

  const sendToTelegram = async (data: any, type: string) => {
    let message = `*Нова заявка: ${type}*\n\n`;
    Object.entries(data).forEach(([key, value]) => {
      if (typeof value === 'string' || typeof value === 'number') {
        message += `*${key}:* ${value}\n`;
      }
    });

    try {
      const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'Markdown'
        })
      });
      return response.ok;
    } catch (error) {
      console.error('Telegram error:', error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, type: string) => {
    e.preventDefault();
    if (!window.confirm(t.confirmMsg)) return;

    setIsSubmitting(true);
    
    try {
      const formData = new FormData(e.currentTarget);
      formData.append('formType', type);

      const response = await fetch('/api/submit-form', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setSuccessMessage(type === 'Абітурієнт' || type === 'Applicant' ? t.successAbiturient : t.successStudent);
        setModal('none');
      } else {
        alert(t.errorMsg);
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert(t.errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8] font-sans text-slate-900 selection:bg-blue-100">
      {/* Navigation / Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#003366]/95 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setView('home')}
          >
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
              <Anchor className="text-[#003366] w-7 h-7" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-white font-bold text-lg leading-tight tracking-tight">
                {t.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleLanguageToggle}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/20 text-sm font-semibold"
            >
              <Globe className="w-4 h-4" />
              {lang}
            </button>
            {view !== 'home' && (
              <button 
                onClick={() => setView('home')}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white transition-all shadow-md text-sm font-semibold"
              >
                {t.backHome}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.section 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 text-center relative overflow-hidden"
            >
              {/* Decorative Background */}
              <div className="absolute inset-0 -z-10 opacity-10 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600 rounded-full blur-[120px]" />
              </div>

              <div className="max-w-4xl mx-auto">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8 inline-block p-4 bg-white rounded-3xl shadow-xl"
                >
                  <Anchor className="w-16 h-16 text-[#003366]" />
                </motion.div>
                
                <h2 className="text-4xl md:text-6xl font-extrabold text-[#003366] mb-6 leading-tight tracking-tight">
                  {t.title}
                </h2>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center mt-12">
                  <button 
                    onClick={() => setView('abiturient')}
                    className="group relative px-8 py-6 bg-[#003366] text-white rounded-2xl shadow-2xl hover:bg-[#004080] transition-all flex flex-col items-center gap-3 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    <UserPlus className="w-8 h-8 mb-1" />
                    <span className="text-xl font-bold">{t.abiturientBtn}</span>
                    <ChevronRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button 
                    onClick={() => setView('student')}
                    className="group relative px-8 py-6 bg-white text-[#003366] border-2 border-[#003366] rounded-2xl shadow-xl hover:bg-blue-50 transition-all flex flex-col items-center gap-3"
                  >
                    <GraduationCap className="w-8 h-8 mb-1" />
                    <span className="text-xl font-bold">{t.studentBtn}</span>
                    <ChevronRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'abiturient' && (
            <motion.section 
              key="abiturient"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="max-w-5xl mx-auto px-4 py-16"
            >
              <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100">
                <div className="md:flex">
                  <div className="md:w-1/2 bg-[#003366] p-12 text-white flex flex-col justify-center">
                    <h2 className="text-3xl font-bold mb-6">{t.abiturientTitle}</h2>
                    <p className="text-blue-100 text-lg leading-relaxed mb-8">
                      {t.abiturientInfo}
                    </p>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-blue-200">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>Державне замовлення</span>
                      </div>
                      <div className="flex items-center gap-3 text-blue-200">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>Сучасні тренажери</span>
                      </div>
                      <div className="flex items-center gap-3 text-blue-200">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>Плавпрактика</span>
                      </div>
                    </div>
                  </div>
                  <div className="md:w-1/2 p-12 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                      <FileText className="w-10 h-10 text-[#003366]" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-4">Готові вступати?</h3>
                    <p className="text-slate-500 mb-8">Заповніть коротку форму і ми допоможемо вам з документами.</p>
                    <button 
                      onClick={() => setModal('abiturientForm')}
                      className="w-full py-4 bg-[#003366] text-white rounded-xl font-bold text-lg shadow-lg hover:bg-[#004080] transition-all transform hover:-translate-y-1"
                    >
                      {t.submitDocs}
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'student' && (
            <motion.section 
              key="student"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="max-w-5xl mx-auto px-4 py-16"
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl font-extrabold text-[#003366] mb-4">{t.studentTitle}</h2>
                <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full" />
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <button 
                  onClick={() => { setStudentFormType('study'); setModal('studentForm'); }}
                  className="group bg-white p-10 rounded-[2rem] shadow-xl border border-slate-100 hover:border-blue-300 transition-all text-left flex flex-col gap-6"
                >
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                    <FileText className="w-8 h-8 text-[#003366] group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{t.orderStudyCert}</h3>
                    <p className="text-slate-500">Стандартна довідка для подання за місцем вимоги.</p>
                  </div>
                  <div className="mt-auto flex items-center gap-2 text-blue-600 font-bold">
                    <span>Замовити</span>
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </button>

                <button 
                  onClick={() => { setStudentFormType('edebo'); setModal('studentForm'); }}
                  className="group bg-white p-10 rounded-[2rem] shadow-xl border border-slate-100 hover:border-blue-300 transition-all text-left flex flex-col gap-6"
                >
                  <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                    <GraduationCap className="w-8 h-8 text-indigo-700 group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{t.orderEdeboCert}</h3>
                    <p className="text-slate-500">Довідка з реєстру ЄДЕБО (потрібна для ТЦК та відстрочки).</p>
                  </div>
                  <div className="mt-auto flex items-center gap-2 text-indigo-600 font-bold">
                    <span>Замовити</span>
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {modal !== 'none' && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModal('none')}
              className="absolute inset-0 bg-[#001a33]/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-2xl font-bold text-[#003366]">
                  {modal === 'abiturientForm' ? t.submitDocs : (studentFormType === 'study' ? t.orderStudyCert : t.orderEdeboCert)}
                </h3>
                <button 
                  onClick={() => setModal('none')}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="p-8 overflow-y-auto">
                <form 
                  onSubmit={(e) => handleSubmit(e, modal === 'abiturientForm' ? 'Абітурієнт' : (studentFormType === 'study' ? 'Довідка з місця навчання' : 'Довідка ЄДЕБО'))}
                  className="space-y-6"
                >
                  {/* Common Fields */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 ml-1">{t.fullName}</label>
                      <input required name="fullName" type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 ml-1">{t.phone}</label>
                      <input required name="phone" type="tel" placeholder="+38 000 000 00 00" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                    </div>
                  </div>

                  {modal === 'abiturientForm' ? (
                    <>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">{t.email}</label>
                          <input required name="email" type="email" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">{t.admissionBase}</label>
                          <select required name="admissionBase" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white">
                            {t.bases.map(b => <option key={b} value={b}>{b}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">{t.uploadPdf}</label>
                        <div className="relative group">
                          <input required name="docs" type="file" accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                          <div className="w-full px-4 py-6 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-2 group-hover:border-blue-400 transition-colors">
                            <Upload className="w-8 h-8 text-slate-400 group-hover:text-blue-500" />
                            <span className="text-slate-500 font-medium">Натисніть або перетягніть файл</span>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">{t.studyForm}</label>
                          <select required name="studyForm" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white">
                            {t.studyForms.map(f => <option key={f} value={f}>{f}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">{t.course}</label>
                          <select required name="course" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white">
                            {t.courses.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">{t.groupNumber}</label>
                          <input required name="groupNumber" type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                        </div>
                      </div>
                      {studentFormType === 'edebo' && (
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 ml-1">{t.uploadRezerv}</label>
                          <div className="relative group">
                            <input required name="rezerv" type="file" accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                            <div className="w-full px-4 py-6 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-2 group-hover:border-indigo-400 transition-colors">
                              <Upload className="w-8 h-8 text-slate-400 group-hover:text-indigo-500" />
                              <span className="text-slate-500 font-medium">Завантажити Витяг з Резерв+</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex gap-4 pt-4">
                    <button 
                      type="button"
                      onClick={() => setModal('none')}
                      className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                    >
                      {t.cancel}
                    </button>
                    <button 
                      disabled={isSubmitting}
                      type="submit"
                      className="flex-2 py-4 bg-[#003366] text-white rounded-xl font-bold shadow-lg hover:bg-[#004080] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          {t.send}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Notification */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] w-full max-w-md px-4"
          >
            <div className="bg-emerald-500 text-white p-6 rounded-3xl shadow-2xl flex items-start gap-4 border border-emerald-400">
              <div className="bg-white/20 p-2 rounded-full">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-lg mb-1">Успішно!</p>
                <p className="text-emerald-50 opacity-90">{successMessage}</p>
              </div>
              <button 
                onClick={() => setSuccessMessage(null)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6 text-white">
            <Anchor className="w-6 h-6" />
            <span className="font-bold text-xl">{t.title}</span>
          </div>
          <p className="max-w-2xl mx-auto mb-8 text-sm leading-relaxed">
            {t.subtitle}
          </p>
          <div className="flex justify-center gap-8 mb-8">
            <a href="#" className="hover:text-white transition-colors flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span>+38 (04841) 2-10-89</span>
            </a>
            <a href="#" className="hover:text-white transition-colors flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>diwt@ntu.edu.ua</span>
            </a>
          </div>
          <div className="pt-8 border-t border-slate-800 text-xs">
            © {new Date().getFullYear()} ВСП «ДІВТ НТУ». Всі права захищені.
          </div>
        </div>
      </footer>
    </div>
  );
}
