import consultationModel from "../models/consultationModel.js";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import path from "path";
import downloadFile from "../services/fileService.js";
import { processMedicalDocument } from "../services/geminiService.js";
import {
  startDocumentChat,
  continueDocumentChat,
} from "../services/geminiDocumentChat.service.js";
import {
  startConsultationChat,
  continueConsultationChat,
} from "../services/geminiConsultationChat.service.js";
// CREATE CONSULTATION
const createConsultation = async (req, res) => {
  try {
    const consultation = new consultationModel({
      ...req.body,
      userId: req.userId,
    });

    const savedConsultation = await consultation.save();

    res.status(201).json({
      success: true,
      message: "Consultation created successfully",
      consultation: savedConsultation,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL CONSULTATIONS
const getConsultations = async (req, res) => {
  try {
    const { userId } = req;

    const consultations = await consultationModel
      .find({ userId })
      .sort({ slotDate: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      consultations,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE CONSULTATION
const getConsultation = async (req, res) => {
  try {
    const { id } = req.params;

    const consultation = await consultationModel.findOne({
      _id: id,
      userId: req.userId,
    });
    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    res.status(200).json({
      success: true,
      consultation,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CONSULTATION
const updateConsultation = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedConsultation = await consultationModel.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId,
      },
      {
        ...req.body,
        userId: req.userId,
      },
      {
        new: true,
        runValidators: true,
      },
    );
    if (!updatedConsultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Consultation updated successfully",
      consultation: updatedConsultation,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE CONSULTATION
const deleteConsultation = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedConsultation = await consultationModel.findOneAndDelete({
      _id: id,
      userId: req.userId,
    });
    if (!deletedConsultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Consultation deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//UPLOAD FILE
const uploadConsultationFile = async (req, res) => {
  try {
    const { id } = req.params;
    const file = req.file;

    // 1. Check whether file was uploaded
    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    // 2. Find consultation belonging to current user
    const consultation = await consultationModel.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!consultation) {
      fs.unlinkSync(file.path);

      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    // 3. Upload original file to Cloudinary
    const fileUpload = await cloudinary.uploader.upload(file.path, {
      resource_type: "raw",
    });

    // 4. Create file metadata
    const newFile = {
      url: fileUpload.secure_url,
      publicId: fileUpload.public_id,
      fileName: file.originalname,
      fileType: file.mimetype,

      documentType: "",
      extractedData: null,
    };

    // 5. Add file to consultation
    consultation.files.push(newFile);

    // 6. Save file metadata
    await consultation.save();

    // Get the actual saved subdocument with MongoDB _id
    const savedFile = consultation.files[consultation.files.length - 1];

    // 7. Delete Multer temporary file
    fs.unlinkSync(file.path);

    // =====================================================
    // 8. DOWNLOAD PDF FROM CLOUDINARY
    // =====================================================

    const tempFilePath = path.join("uploads", `ai-${savedFile._id}.pdf`);

    await downloadFile(savedFile.url, tempFilePath);

    // =====================================================
    // 9. PROCESS PDF WITH GEMINI
    // =====================================================

    const aiResponse = await processMedicalDocument(tempFilePath);

    console.log("Gemini document processing completed.");

    console.log(aiResponse.text);

    // =====================================================
    // 10. PARSE GEMINI RESPONSE
    // =====================================================

    const aiData = JSON.parse(aiResponse.text);

    // =====================================================
    // 11. UPDATE FILE WITH AI DATA
    // =====================================================

    savedFile.documentType = aiData.documentType;
    savedFile.extractedData = aiData.extractedData;

    await consultation.save();

    // =====================================================
    // 12. DELETE TEMPORARY AI FILE
    // =====================================================

    fs.unlinkSync(tempFilePath);

    // =====================================================
    // 13. RESPONSE
    // =====================================================

    return res.status(201).json({
      success: true,
      message: "File uploaded and processed successfully",

      file: savedFile,
    });
  } catch (error) {
    console.log(error);

    // Remove Multer temporary file if it still exists
    if (req.file) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (unlinkError) {
        console.log("Temporary upload deletion failed");
      }
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteConsultationFile = async (req, res) => {
  try {
    const { id, fileId } = req.params;

    // 1. Find consultation belonging to logged-in user
    const consultation = await consultationModel.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    // 2. Find the file inside the consultation
    const file = consultation.files.id(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    // 3. Delete file from Cloudinary
    await cloudinary.uploader.destroy(file.publicId, {
      resource_type: "raw",
    });

    // 4. Remove file from MongoDB
    consultation.files.pull(fileId);

    // 5. Save consultation
    await consultation.save();

    // 6. Send response
    return res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const documentChat = async (req, res) => {
  try {
    const { id } = req.params;

    const { fileId, message, previousInteractionId } = req.body;

    // Validate message
    if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    // Validate fileId
    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: "File ID is required",
      });
    }

    // Find consultation belonging to logged-in user
    const consultation = await consultationModel.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    // Find file inside consultation
    const file = consultation.files.id(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    let result;

    // Follow-up question
    if (previousInteractionId) {
      try {
        result = await continueDocumentChat({
          previousInteractionId,
          question: message,
        });
      } catch (error) {
        // Invalid / expired interaction
        if (
          error?.message?.includes("400 Request contains an invalid argument")
        ) {
          return res.status(409).json({
            success: false,
            code: "INTERACTION_EXPIRED",
            message:
              "Your document chat session has expired. Please restart the chat.",
          });
        }

        // Gemini rate limit / quota
        if (
          error?.status === 429 ||
          error?.code === 429 ||
          error?.message?.includes("429") ||
          error?.message?.includes("RESOURCE_EXHAUSTED")
        ) {
          return res.status(429).json({
            success: false,
            code: "AI_RATE_LIMIT",
            message:
              "The AI service is temporarily busy. Please try again in a moment.",
          });
        }

        throw error;
      }
    }

    // First question
    else {
      try {
        result = await startDocumentChat({
          pdfUrl: file.url,
          question: message,
        });
      } catch (error) {
        // Gemini rate limit / quota
        if (
          error?.status === 429 ||
          error?.code === 429 ||
          error?.message?.includes("429") ||
          error?.message?.includes("RESOURCE_EXHAUSTED")
        ) {
          return res.status(429).json({
            success: false,
            code: "AI_RATE_LIMIT",
            message:
              "The AI service is temporarily busy. Please try again in a moment.",
          });
        }

        throw error;
      }
    }

    return res.status(200).json({
      success: true,
      reply: result.reply,
      interactionId: result.interactionId,
    });
  } catch (error) {
    console.error("Document chat error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to process document chat",
    });
  }
};

const consultationChat = async (req, res) => {
  try {
    const { id } = req.params;

    const { message, previousInteractionId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required.",
      });
    }

    const consultation = await consultationModel.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found.",
      });
    }

    const consultationContext = {
      doctorName: consultation.doctorName,
      department: consultation.department,
      slotDate: consultation.slotDate,
      slotTime: consultation.slotTime,

      reason: consultation.reason,
      symptoms: consultation.symptoms,
      diagnosis: consultation.diagnosis,

      medicines: consultation.medicines,

      notes: consultation.notes,
      followUpDate: consultation.followUpDate,

      documents: consultation.files.map((file) => ({
        fileName: file.fileName,
        fileType: file.fileType,
        documentType: file.documentType,
        extractedData: file.extractedData,
      })),
    };

    let result;

    if (previousInteractionId) {
      try {
        result = await continueConsultationChat({
          previousInteractionId,
          question: message,
        });
      } catch (error) {
        // Invalid / expired interaction
        if (
          error?.message?.includes("400 Request contains an invalid argument")
        ) {
          return res.status(409).json({
            success: false,
            code: "INTERACTION_EXPIRED",
            message:
              "Your consultation chat session has expired. Please restart the chat.",
          });
        }

        // Gemini rate limit / quota
        if (
          error?.status === 429 ||
          error?.code === 429 ||
          error?.message?.includes("429") ||
          error?.message?.includes("RESOURCE_EXHAUSTED")
        ) {
          return res.status(429).json({
            success: false,
            code: "AI_RATE_LIMIT",
            message:
              "The AI service is temporarily busy. Please try again in a moment.",
          });
        }

        throw error;
      }
    }

    // First question
    else {
      try {
        result = await startConsultationChat({
          consultationContext,
          question: message,
        });
      } catch (error) {
        // Gemini rate limit / quota
        if (
          error?.status === 429 ||
          error?.code === 429 ||
          error?.message?.includes("429") ||
          error?.message?.includes("RESOURCE_EXHAUSTED")
        ) {
          return res.status(429).json({
            success: false,
            code: "AI_RATE_LIMIT",
            message:
              "The AI service is temporarily busy. Please try again in a moment.",
          });
        }

        throw error;
      }
    }

    return res.status(200).json({
      success: true,
      reply: result.reply,
      interactionId: result.interactionId,
    });
  } catch (error) {
    console.error("Consultation chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process consultation chat.",
    });
  }
};

export {
  createConsultation,
  getConsultations,
  getConsultation,
  updateConsultation,
  deleteConsultation,
  uploadConsultationFile,
  deleteConsultationFile,
  documentChat,
  consultationChat,
};
