import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    appointmentId: {
      type: String,
      required: true,
    },

    doctorName: {
      type: String,
      required: true,
    },

    department: {
      type: String,
      required: true,
    },

    slotDate: {
      type: Date,
      required: true,
    },

    slotTime: {
      type: String,
      required: true,
    },

    reason: {
      type: String,
      default: "",
    },

    symptoms: [
      {
        type: String,
      },
    ],

    diagnosis: {
      type: String,
      default: "",
    },

    medicines: [
      {
        name: {
          type: String,
          required: true,
        },

        dosage: {
          type: String,
          default: "",
        },

        frequency: {
          type: String,
          default: "",
        },

        duration: {
          type: String,
          default: "",
        },

        notes: {
          type: String,
          default: "",
        },
      },
    ],

    notes: {
      type: String,
      default: "",
    },
    files: {
      type: [
        {
          url: {
            type: String,
            required: true,
          },

          publicId: {
            type: String,
            required: true,
          },

          fileName: {
            type: String,
            required: true,
          },

          fileType: {
            type: String,
            required: true,
          },

          documentType: {
            type: String,
            default: "",
          },
          extractedData: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
          },
        },
      ],

      default: [],
    },

    followUpDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const consultationModel =
  mongoose.models.consultation ||
  mongoose.model("consultation", consultationSchema);

export default consultationModel;
