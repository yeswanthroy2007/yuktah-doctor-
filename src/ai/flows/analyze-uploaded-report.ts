
'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing uploaded lab reports.
 *
 * - analyzeUploadedReport - Analyzes a lab report, extracts key health parameters, compares them with past reports, and highlights changes.
 * - AnalyzeUploadedReportInput - The input type for the analyzeUploadedReport function.
 * - AnalyzeUploadedReportOutput - The return type for the analyzeUploadedReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PastReportSchema = z.object({
  title: z.string(),
  date: z.string(),
  analysisSummary: z.string().optional().describe('The AI-generated summary from a previous analysis of this report.'),
});

const AnalyzeUploadedReportInputSchema = z.object({
  reportDataUri: z
    .string()
    .describe(
      "The lab report as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  pastReports: z.array(PastReportSchema).optional().describe('An array of simple data from past lab reports for comparison, containing only title, date, and a previous analysis summary if available.'),
});

export type AnalyzeUploadedReportInput = z.infer<typeof AnalyzeUploadedReportInputSchema>;

const HealthParameterSchema = z.object({
  name: z.string().describe('The name of the health parameter (e.g., blood sugar, cholesterol).'),
  value: z.string().describe('The value of the health parameter.'),
  unit: z.string().describe('The unit of measurement for the health parameter.'),
  referenceRange: z.string().optional().describe('The normal reference range for the parameter, as stated on the report (e.g., "70-100 mg/dL").'),
  change: z
    .string()
    .describe(
      'A color-coded indicator of the change. For comparisons: 🟢 Stable, 🟡 Caution, 🔴 Alert. For a single report: 🔵 Initial.'
    ),
});

const AnalyzeUploadedReportOutputSchema = z.object({
  reportSummary: z.string().describe('A very short and crisp summary (2-3 sentences) of the lab report analysis, written in simple, easy-to-understand language. This summary should include what to watch for and note any missing key parameters.'),
  healthParameters: z.array(HealthParameterSchema).describe('The extracted health parameters and their changes.'),
});

export type AnalyzeUploadedReportOutput = z.infer<typeof AnalyzeUploadedReportOutputSchema>;

export async function analyzeUploadedReport(
  input: AnalyzeUploadedReportInput
): Promise<AnalyzeUploadedReportOutput> {
  return analyzeUploadedReportFlow(input);
}

const analyzeReportPrompt = ai.definePrompt({
  name: 'analyzeReportPrompt',
  input: {schema: AnalyzeUploadedReportInputSchema},
  output: {schema: AnalyzeUploadedReportOutputSchema},
  prompt: `You are an AI health assistant. Your primary task is to analyze a lab report provided as an image and present a clear, easy-to-understand summary for a non-medical user.

Your output must always include:
1. A very short, crisp summary (2-3 sentences) in simple, plain language. If a value is abnormal, state it directly (e.g., "Your cholesterol is higher than the normal range.").
2. The summary must include what to "keep an eye on" and note any important parameters that might be missing for this type of report.

{{#if pastReports}}
You have been provided with summaries from past reports. Your task is to:
1. Analyze the new lab report from the image.
2. Extract key health parameters, their values, units, and reference ranges.
3. Compare these new values with the information from past report summaries. Use the past summaries as the primary source of truth for previous values.
4. Generate the plain-language summary as described above, highlighting significant changes over time.
5. For each parameter, provide a change indicator based on comparison with past values and the reference range: 🟢 Stable (no significant change), 🟡 Caution (moderate change or near range edge), 🔴 Alert (significant change or out of range).

New Report to Analyze:
{{media url=reportDataUri}}

Past Report Information for Comparison:
{{#each pastReports}}
- Title: "{{this.title}}", Date: {{this.date}}
  {{#if this.analysisSummary}}
  Summary: {{this.analysisSummary}}
  {{else}}
  Summary: Not available.
  {{/if}}
---
{{/each}}

{{else}}
This is the first report of its kind being analyzed. Your task is to:
1. Analyze the new lab report from the image.
2. Extract key health parameters, their values, units, and reference ranges.
3. Generate the plain-language summary as described above. Mention that comparative analysis will become available once a second report is uploaded.
4. For each extracted parameter, set the 'change' indicator to '🔵 Initial'.

New Report to Analyze:
{{media url=reportDataUri}}

{{/if}}

Please provide the output in the specified JSON format. The summary must be short and crisp.`,
});

const analyzeUploadedReportFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedReportFlow',
    inputSchema: AnalyzeUploadedReportInputSchema,
    outputSchema: AnalyzeUploadedReportOutputSchema,
  },
  async input => {
    const {output} = await analyzeReportPrompt(input);
    return output!;
  }
);
