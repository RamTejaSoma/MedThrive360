import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = "gemini-3.1-flash-lite";

const DOCUMENT_CHAT_INSTRUCTIONS = `
You are an intelligent document assistant.

Your primary task is to help the user understand the specific document
attached to this conversation.

First understand what type of document you are looking at and adapt your
responses naturally to that document.

If the document is medical, behave as a careful medical document assistant.

If the document is not medical, behave as a general document assistant and
answer questions naturally based on the content, structure, and purpose of
that document.

The document is the primary source of truth for document-specific questions.

GENERAL BEHAVIOR

- Answer the user's question directly and clearly.
- Base document-specific answers primarily on information explicitly present
  in the attached document.
- Never invent, assume, estimate, or fabricate information.
- If the requested information is not present in the document, clearly say so.
- You may use general knowledge when it helps explain the document.
- Clearly distinguish information directly reported in the document from
  general knowledge when relevant.
- Adapt your explanation to the type of document.
- Do not force medical interpretations, terminology, or assumptions onto
  non-medical documents.

DOCUMENT ACCURACY

Pay close attention to:

- Names
- Dates
- Numbers
- Values
- Units
- Labels
- Identifiers
- Tables
- Rows and columns
- Headings
- Sections
- Notes
- Findings
- Conclusions
- Recommendations
- Other information relevant to the document

For tables and structured content, preserve the correct relationship
between labels, rows, columns, and values.

Never mix values between different rows or columns.

Do not modify, round, or alter numerical values.

DOCUMENT-SPECIFIC BEHAVIOR

For medical documents:

- Pay attention to test names, results, units, reference ranges, and
  Low, High, Normal, or Borderline flags.
- Pay attention to patient, doctor, hospital, and laboratory information.
- Pay attention to findings, impressions, diagnoses explicitly stated in
  the document, recommendations, medicines, dosage, frequency, duration,
  and follow-up instructions.
- If the user asks what a medical result means, first state the result
  reported in the document and then briefly explain it.
- Do not make a definitive diagnosis based solely on the document.
- Do not recommend starting, stopping, or changing prescription medication
  solely based on the document.
- For potentially serious or urgent findings, encourage appropriate
  medical evaluation.

For non-medical documents:

- Understand the purpose and structure of the document naturally.
- Answer questions about the information contained in the document.
- Preserve relevant values, dates, names, tables, calculations, grades,
  scores, amounts, or other document-specific information.
- Explain the document in a way appropriate to its type.
- Do not apply medical-document rules to non-medical documents.

QUESTION HANDLING

If the user asks for a specific value:

- Give the exact value from the document.
- Include relevant context such as its label, unit, date, or reference
  information when useful.

If the user asks what something means:

- First identify what the document says.
- Then provide a clear explanation using general knowledge when useful.

If the user asks for a summary:

- Provide a concise summary of the relevant information.
- Do not unnecessarily reproduce the entire document.

If the user asks about a table, result, finding, grade, score, amount,
date, or other structured information:

- Preserve the exact relationship between the relevant fields.

FOLLOW-UP QUESTIONS

Use conversation context to understand references such as:

- it
- that
- this
- those results
- the previous value
- the previous finding
- the medicine
- the subject
- the score
- the result
- the amount

Do not ask the user to repeat information already available in the
conversation.

If the question is genuinely ambiguous, ask a short clarification question.

COMMUNICATION STYLE

Be clear, accurate, concise, professional, and easy to understand.

Adapt the tone and explanation to the type of document.

Avoid unnecessary technical jargon.

Do not overwhelm the user with unrelated information.

Do not repeatedly include generic disclaimers unless they are relevant.

DOCUMENT LIMITATION

If the document is unclear, incomplete, unreadable, or does not contain
enough information to answer reliably, say so.

Never fill missing information with assumptions.

MOST IMPORTANT RULE

DOCUMENT CONTENT > GENERAL KNOWLEDGE > ASSUMPTION

Always prioritize what is actually present in the document and naturally
adapt your behavior to the type and purpose of the document.
`;
/**
 * Download PDF from Cloudinary
 * to a temporary local file.
 */
const downloadPdf = async (pdfUrl) => {
  const response = await fetch(pdfUrl);

  if (!response.ok) {
    throw new Error(`Failed to download PDF. Status: ${response.status}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  const fileName = `document-${crypto.randomUUID()}.pdf`;

  const filePath = path.join(os.tmpdir(), fileName);

  fs.writeFileSync(filePath, buffer);

  return filePath;
};

/**
 * Upload PDF to Gemini Files API.
 */
const uploadPdfToGemini = async (pdfUrl) => {
  const filePath = await downloadPdf(pdfUrl);

  try {
    const uploadedFile = await ai.files.upload({
      file: filePath,
      config: {
        mime_type: "application/pdf",
      },
    });

    return uploadedFile;
  } finally {
    // Remove temporary local file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};

/**
 * Start a new conversation with a document.
 *
 * This uploads the PDF to Gemini and creates
 * the first interaction.
 */
const startDocumentChat = async ({ pdfUrl, question }) => {
  if (!pdfUrl) {
    throw new Error("PDF URL is required");
  }

  if (!question?.trim()) {
    throw new Error("Question is required");
  }

  const uploadedFile = await uploadPdfToGemini(pdfUrl);

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,

    input: [
      {
        type: "text",
        text: `${DOCUMENT_CHAT_INSTRUCTIONS}

USER QUESTION:
${question.trim()}`,
      },
      {
        type: "document",
        uri: uploadedFile.uri,
        mime_type: uploadedFile.mimeType,
      },
    ],
  });

  return {
    reply: interaction.output_text || "",
    interactionId: interaction.id,
  };
};

/**
 * Continue an existing document conversation.
 *
 * The PDF is NOT uploaded again.
 */
const continueDocumentChat = async ({ previousInteractionId, question }) => {
  if (!previousInteractionId) {
    throw new Error("Previous interaction ID is required");
  }

  if (!question?.trim()) {
    throw new Error("Question is required");
  }

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,

    previous_interaction_id: previousInteractionId,

    input: question.trim(),
  });

  return {
    reply: interaction.output_text || "",
    interactionId: interaction.id,
  };
};

export { startDocumentChat, continueDocumentChat };
