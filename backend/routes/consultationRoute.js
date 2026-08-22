import express from "express";
import documentUpload from "../middlewares/documentUpload.js";
import {
  createConsultation,
  getConsultations,
  getConsultation,
  updateConsultation,
  deleteConsultation,
  uploadConsultationFile,
  deleteConsultationFile,
  documentChat,
  consultationChat,
} from "../contollers/consultationController.js";

import authUser from "../middlewares/authUser.js";

const consultationRouter = express.Router();

// Create consultation
consultationRouter.post("/", authUser, createConsultation);

// Get all consultations
consultationRouter.get("/", authUser, getConsultations);

// Get single consultation
consultationRouter.get("/:id", authUser, getConsultation);

// Update consultation
consultationRouter.put("/:id", authUser, updateConsultation);

// Delete consultation
consultationRouter.delete("/:id", authUser, deleteConsultation);

consultationRouter.post(
  "/:id/files",
  authUser,
  documentUpload.single("file"),
  uploadConsultationFile,
);

consultationRouter.delete(
  "/:id/files/:fileId",
  authUser,
  deleteConsultationFile,
);

consultationRouter.post("/:id/chat/document", authUser, documentChat);

consultationRouter.post("/:id/chat", authUser, consultationChat);

export default consultationRouter;
