import type { InspectionResponses, ScoreDetails, Standard } from './types';

export function calculateScores(
  responses: InspectionResponses,
  standards: Standard[]
): ScoreDetails {
  const scoreDetails: ScoreDetails = {
    scores: {},
    total: 0,
    grade: null,
    level: null,
  };

  standards.forEach((standard) => {
    let earnedPoints = 0;
    let totalScoringCriteria = 0;
    
    standard.criteria.forEach((criterion) => {
      if (criterion.nonScoring) return;

      const response = responses[criterion.id];
      
      // LÓGICA DE MATRIZ OFICIAL:
      // Los "No aplica" se excluyen totalmente del denominador para no penalizar el puntaje.
      if (response !== 'No aplica' && response !== null && response !== undefined) {
        totalScoringCriteria++;
        if (response === 'Cumple') {
          earnedPoints++;
        }
      }
    });

    // Puntuación del componente (0-100)
    const score = totalScoringCriteria > 0 ? (earnedPoints / totalScoringCriteria) * 100 : 0;
    
    // Aporte ponderado
    const weightedScore = score * standard.weight;

    // REDONDEO CRÍTICO (ESTILO EXCEL): 
    // Se redondea el aporte de cada componente a dos decimales ANTES de sumarlo al gran total.
    // Esto garantiza que la suma de 10.00 + 22.86 + 33.33 + 10.91 sea exactamente 77.10.
    const roundedWeightedScore = Math.round(weightedScore * 100) / 100;

    scoreDetails.scores[standard.id] = {
        score: Math.round(score * 100) / 100,
        weightedScore: roundedWeightedScore,
        earnedPoints,
        evaluatedCount: totalScoringCriteria
    };
    
    scoreDetails.total += roundedWeightedScore;
  });

  // Aseguramos que el total final también tenga el formato correcto
  scoreDetails.total = Math.round(scoreDetails.total * 100) / 100;
  
  if (scoreDetails.total >= 90) {
    scoreDetails.grade = 'A';
    scoreDetails.level = 'Nivel Muy Alto de Cumplimiento';
  } else if (scoreDetails.total >= 80) {
    scoreDetails.grade = 'B';
    scoreDetails.level = 'Nivel Alto de Cumplimiento';
  } else if (scoreDetails.total >= 70) {
    scoreDetails.grade = 'C';
    scoreDetails.level = 'Nivel Medio de Cumplimiento';
  } else if (scoreDetails.total >= 60) {
    scoreDetails.grade = 'D';
    scoreDetails.level = 'Nivel Bajo de Cumplimiento';
  } else if (scoreDetails.total >= 50) {
    scoreDetails.grade = 'E';
    scoreDetails.level = 'Cumplimiento Deficiente';
  } else {
    scoreDetails.grade = 'F';
    scoreDetails.level = 'Cumplimiento Insuficiente / Alerta Crítica';
  }

  return scoreDetails;
}
