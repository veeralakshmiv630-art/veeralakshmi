import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      dashboard: "Dashboard",
      upload: "Upload",
      history: "History",
      logout: "Logout",
      welcome: "Welcome back",
      recentReports: "Recent Reports",
      generateReport: "Generate AI Report",
      patientName: "Patient Name",
      reportType: "Report Type",
      status: "Status",
      actions: "Actions",
      findings: "Findings",
      interpretation: "Interpretation",
      recommendations: "Recommendations",
      approve: "Approve",
      edit: "Edit",
      chat: "Chat with AI",
    },
  },
  es: {
    translation: {
      dashboard: "Panel",
      upload: "Subir",
      history: "Historial",
      logout: "Cerrar sesión",
      welcome: "Bienvenido de nuevo",
      recentReports: "Informes Recientes",
      generateReport: "Generar Informe AI",
      patientName: "Nombre del Paciente",
      reportType: "Tipo de Informe",
      status: "Estado",
      actions: "Acciones",
      findings: "Hallazgos",
      interpretation: "Interpretación",
      recommendations: "Recomendaciones",
      approve: "Aprobar",
      edit: "Editar",
      chat: "Chatear con AI",
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
