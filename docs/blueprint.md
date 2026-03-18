# **App Name**: ASFL Inspector

## Core Features:

- Inspector Authentication: Secure login/logout for inspectors using Firebase Authentication.
- ASFL and Inspection Management: Create, edit, view, and list ASFLs and inspections.
- Dynamic Inspection Form: Render a dynamic form based on predefined standards (Compliance, Governance, Transparency, Programmatic Approach) and ASFL categorization.
- Automated Scoring: Automatically calculate scores based on responses and apply ponderations to determine the overall grade and level of compliance. LLM tool to help the user improve its compliance plan by using this automatic feedback.
- Data Storage: Store ASFL data (members, programs, contacts) and inspection responses in Firestore.
- Image Upload: Allow inspectors to upload images as evidence and store them in Firebase Storage.
- Word Report Generation: Generate a Word report based on a predefined template using a Cloud Function, including ASFL data, inspection results, images, and recommendations.

## Style Guidelines:

- Primary color: Dark blue (#2E3192) to convey trust and professionalism.
- Background color: Light gray (#F0F2F5) to provide a clean and neutral backdrop.
- Accent color: Teal (#008080) to highlight important actions and elements.
- Body font: 'Inter' (sans-serif) for a modern, neutral, and readable text.
- Headline font: 'Space Grotesk' (sans-serif) for headlines and short amounts of body text. Note: currently only Google Fonts are supported.
- Use clear, professional icons representing standards and criteria.
- A clean, structured layout with clear sections for each standard and dimension.
- Subtle transitions and loading animations to enhance user experience.