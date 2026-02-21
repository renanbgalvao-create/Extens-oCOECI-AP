
import { GoogleGenAI, Type } from "@google/genai";
import { Activity } from "../types";

export const analyzeExtensionActivities = async (activities: Activity[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Como um assistente de coordenação de curso de Engenharia Civil da UTFPR, analise as seguintes atividades de extensão submetidas por um aluno. 
  Verifique se as descrições parecem condizentes com as categorias escolhidas, se os períodos/datas fazem sentido e se agregam valor à formação do engenheiro civil.
  
  Atividades:
  ${activities.map(a => `- ${a.title} (${a.category}): ${a.hours}h em ${a.date} - ${a.description}`).join('\n')}
  
  Retorne um JSON com:
  - valid: boolean (se as atividades parecem válidas de forma geral)
  - score: number (0 a 100 de quão bem descritas estão)
  - suggestions: string (dicas para o aluno melhorar a descrição ou o que falta)`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            valid: { type: Type.BOOLEAN },
            score: { type: Type.NUMBER },
            suggestions: { type: Type.STRING }
          },
          required: ["valid", "score", "suggestions"]
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Erro ao analisar com Gemini:", error);
    return {
      valid: true,
      score: 0,
      suggestions: "Não foi possível realizar a análise automática no momento."
    };
  }
};

export const generateSummaryParagraph = async (studentName: string, activities: Activity[], totalHours: number) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Escreva um parágrafo formal, em tom acadêmico e profissional, resumindo as atividades de extensão realizadas pelo aluno(a) ${studentName}.
  O resumo deve mencionar a natureza das atividades (projetos, cursos, etc) e confirmar a carga horária total de ${totalHours} horas.
  Este parágrafo será usado no encerramento de um relatório oficial de atividades de extensão para a coordenação de Engenharia Civil da UTFPR.
  
  Lista de atividades:
  ${activities.map(a => `- ${a.title} (${a.category})`).join('\n')}
  
  Retorne apenas o texto do parágrafo, sem introduções ou comentários.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Erro ao gerar resumo:", error);
    return `O aluno ${studentName} completou um total de ${totalHours} horas em atividades de extensão diversificadas, conforme documentos anexados neste relatório.`;
  }
};
