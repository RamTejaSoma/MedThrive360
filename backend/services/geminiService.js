import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = "gemini-3.6-flash";

const uploadPdfToGemini = async (filePath) => {
  const uploadedFile = await ai.files.upload({
    file: filePath,
    config: {
      mime_type: "application/pdf",
    },
  });

  return uploadedFile;
};

const createDocumentInteraction = async (fileUri, mimeType, message) => {
  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,

    input: [
      {
        type: "text",
        text: message,
      },
      {
        type: "document",
        uri: fileUri,
        mime_type: mimeType,
      },
    ],
  });

  return interaction;
};

const continueDocumentInteraction = async (previousInteractionId, message) => {
  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,

    previous_interaction_id: previousInteractionId,

    input: message,
  });

  return interaction;
};
const processMedicalDocument = async (filePath) => {
  const uploadedFile = await ai.files.upload({
    file: filePath,
    config: {
      mime_type: "application/pdf",
    },
  });

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,

    contents: [
      createUserContent([
        `
You are a medical document extraction system.

Analyze the attached medical document carefully and return ONLY
valid JSON in this format:

{
  "documentType": "string",
  "extractedData": {}
}

## DOCUMENT TYPE

Identify the most specific type of medical document.

Examples:
CBC Report, Blood Test Report, Lab Report, Prescription,
X-Ray Report, MRI Report, CT Report, Ultrasound Report,
Discharge Summary, Medical Report, Other.

Do not invent a document type if it cannot be determined.

## EXTRACTED DATA

Create a comprehensive and structured representation of the
medically relevant information contained in the document.

The goal is to preserve maximum useful information without
losing important details.

Include information such as, when present:

- Patient name, age, sex and relevant identifiers
- Doctor, hospital or laboratory information
- Report date and collection date
- Test/investigation names
- ALL reported results, including normal results
- Numerical values and units
- Reference ranges
- Normal, Low, High or Borderline status/flags
- Observations and findings
- Interpretations and conclusions
- Diagnoses
- Recommendations
- Medicines
- Dosage, frequency and duration
- Timing and medication instructions
- Follow-up information
- Other medically relevant notes or information

## TABLES AND STRUCTURED CONTENT

Pay special attention to tables and visually structured sections.

Preserve the correct relationship between:

test/investigation → result → unit → reference range → status

Do not mix values between rows or columns.

For example:

{
  "name": "Hemoglobin",
  "result": 12.5,
  "unit": "g/dL",
  "referenceRange": "13.0 - 17.0 g/dL",
  "status": "Low"
}

Preserve all relevant rows of a table, not only abnormal rows.

## DOCUMENT-SPECIFIC STRUCTURE

Use a structure appropriate to the actual document.

For example, a laboratory report may contain:

{
  "patientInformation": {},
  "reportInformation": {},
  "investigations": [],
  "interpretation": [],
  "recommendations": []
}

A prescription may contain:

{
  "patientInformation": {},
  "doctorInformation": {},
  "medicines": [],
  "instructions": [],
  "followUp": {}
}

An imaging report may contain:

{
  "patientInformation": {},
  "studyInformation": {},
  "findings": [],
  "impression": "",
  "recommendations": []
}

These are examples only. Do not force every document into the
same structure. Structure the data according to what is actually
present in the document.

## COMPLETENESS AND ACCURACY

Do not create a summary or shortened version of the document.

Extract maximum medically relevant information.

Do not extract only abnormal findings. Normal results and other
relevant information must also be preserved.

Do not invent, guess or infer information that is not explicitly
supported by the document.

If information is unavailable, omit it rather than making up a value.

Preserve numerical values, units, reference ranges, dates and
medical terminology accurately.

Do not round or alter values unless the document itself does so.

## REMOVE ONLY IRRELEVANT CONTENT

Exclude clearly irrelevant content such as:

- Repeated page headers and footers
- Page numbers
- Advertisements or marketing material
- Decorative text
- Repeated boilerplate
- Duplicate information

Preserve doctor, hospital or laboratory names when they are relevant
to identifying the report or its medical context.

Do not extract contact details such as phone numbers, email addresses,
websites or full addresses unless they are medically relevant.

## OUTPUT
Return ONLY valid JSON.
No markdown, comments, explanations, or additional text.
The final response must contain exactly two top-level fields:

{
  "documentType": "...",
  "extractedData": {}
}
        `,

        createPartFromUri(
          uploadedFile.uri,
          uploadedFile.mimeType,
        ),
      ]),
    ],
  });

  return response;
};
export {
  uploadPdfToGemini,
  createDocumentInteraction,
  continueDocumentInteraction,
  processMedicalDocument,
};
