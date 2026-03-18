
'use server';

/**
 * @fileOverview Generates compliance improvement recommendations for an ASFL based on inspection results.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateComplianceRecommendationsInputSchema = z.object({
  inspectionResults: z.record(z.any()).describe('The inspection results data.').nullable(),
  asflName: z.string().describe('The name of the ASFL.'),
});
export type GenerateComplianceRecommendationsInput = z.infer<typeof GenerateComplianceRecommendationsInputSchema>;

const GenerateComplianceRecommendationsOutputSchema = z.object({
  recommendations: z.string().describe('AI-powered recommendations for improving compliance.'),
});
export type GenerateComplianceRecommendationsOutput = z.infer<typeof GenerateComplianceRecommendationsOutputSchema>;

export async function generateComplianceRecommendations(
  input: GenerateComplianceRecommendationsInput
): Promise<GenerateComplianceRecommendationsOutput> {
  return generateComplianceRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateComplianceRecommendationsPrompt',
  input: {schema: GenerateComplianceRecommendationsInputSchema},
  output: {schema: GenerateComplianceRecommendationsOutputSchema},
  prompt: `Based on the inspection results for {{asflName}}, provide actionable recommendations to improve compliance. 

Inspection Results: {{{inspectionResults}}}

Focus on specific areas where the ASFL can enhance its adherence to standards and criteria. The output MUST only contain the recommendations.`,
});

const generateComplianceRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateComplianceRecommendationsFlow',
    inputSchema: GenerateComplianceRecommendationsInputSchema,
    outputSchema: GenerateComplianceRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
