import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import DocumentChat from "../components/DocumentChat";
import ConsultationChat from "../components/ConsultationChat";

const ConsultationDetails = () => {
  const navigate = useNavigate();
  const { consultationId } = useParams();

  const { backendUrl, token } = useContext(AppContext);

  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedChatFile, setSelectedChatFile] = useState(null);
  const [showConsultationChat, setShowConsultationChat] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const formatSlotDate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  const getConsultation = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + `/api/consultations/${consultationId}`,
        {
          headers: {
            token,
          },
        },
      );

      if (data.success) {
        setConsultation(data.consultation);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };
  const deleteConsultation = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this consultation?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const { data } = await axios.delete(
        backendUrl + `/api/consultations/${consultationId}`,
        {
          headers: {
            token,
          },
        },
      );

      if (data.success) {
        toast.success(data.message);

        navigate("/my-appointments");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || error.message);
    }
  };
  const uploadFile = async () => {
    if (!selectedFile) {
      toast.error("Please select a file");
      return;
    }

    let toastId;

    try {
      setUploadingFile(true);

      toastId = toast.loading(
        "Uploading and analyzing your report... This may take a few moments.",
      );

      const formData = new FormData();

      formData.append("file", selectedFile);

      const { data } = await axios.post(
        backendUrl + `/api/consultations/${consultationId}/files`,
        formData,
        {
          headers: {
            token,
          },
        },
      );

      if (data.success) {
        toast.update(toastId, {
          render: "Report uploaded and analyzed successfully!",
          type: "success",
          isLoading: false,
          autoClose: 3000,
        });

        // Add the newly uploaded file to the UI
        setConsultation((prev) => ({
          ...prev,
          files: [...(prev.files || []), data.file],
        }));

        setSelectedFile(null);
      } else {
        toast.update(toastId, {
          render: data.message,
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.log(error);

      if (toastId) {
        toast.update(toastId, {
          render:
            error.response?.data?.message || "Failed to upload the report.",
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
      }
    } finally {
      setUploadingFile(false);
    }
  };
  const deleteFile = async (fileId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this file?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingFileId(fileId);

      const { data } = await axios.delete(
        backendUrl + `/api/consultations/${consultationId}/files/${fileId}`,
        {
          headers: {
            token,
          },
        },
      );

      if (data.success) {
        toast.success(data.message);

        setConsultation((prev) => ({
          ...prev,
          files: prev.files.filter((file) => file._id !== fileId),
        }));
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || error.message);
    } finally {
      setDeletingFileId(null);
    }
  };
  useEffect(() => {
    if (token && consultationId) {
      getConsultation();
    }
  }, [token, consultationId]);

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-10">Loading...</div>;
  }

  if (!consultation) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">Consultation not found</div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Consultation Details</h1>

      <div className="border rounded-lg p-6">
        {/* Doctor Information */}

        <div className="mb-6 flex items-start justify-between gap-4">
          {/* Doctor Information */}
          <div>
            <h2 className="text-xl font-semibold">{consultation.doctorName}</h2>

            <p className="text-gray-500">{consultation.department}</p>

            <p className="text-gray-500 mt-2">
              {formatSlotDate(consultation.slotDate)}
              {" | "}
              {consultation.slotTime}
            </p>
          </div>

          {/* AI Consultation Button */}
          <button
            type="button"
            onClick={() => setShowConsultationChat(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition shrink-0"
          >
            <span className="text-base">✦</span>
            AI Consultation
          </button>
        </div>

        <hr className="mb-6" />

        {/* Reason */}

        <div className="mb-6">
          <h3 className="font-medium mb-2">Reason for Visit</h3>

          <p className="text-gray-600">{consultation.reason}</p>
        </div>

        {/* Symptoms */}

        {consultation.symptoms?.length > 0 && (
          <div className="mb-6">
            <h3 className="font-medium mb-2">Symptoms</h3>

            <div className="flex flex-wrap gap-2">
              {consultation.symptoms.map((symptom, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                >
                  {symptom}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Diagnosis */}

        {consultation.diagnosis && (
          <div className="mb-6">
            <h3 className="font-medium mb-2">Diagnosis</h3>

            <p className="text-gray-600">{consultation.diagnosis}</p>
          </div>
        )}

        {/* Medicines */}

        {consultation.medicines?.length > 0 && (
          <div className="mb-6">
            <h3 className="font-medium mb-4">Medicines</h3>

            <div className="space-y-4">
              {consultation.medicines.map((medicine, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <p className="font-medium mb-2">{medicine.name}</p>

                  <div className="grid sm:grid-cols-3 gap-3 text-sm">
                    {medicine.dosage && (
                      <div>
                        <p className="text-gray-500">Dosage</p>
                        <p>{medicine.dosage}</p>
                      </div>
                    )}

                    {medicine.frequency && (
                      <div>
                        <p className="text-gray-500">Frequency</p>
                        <p>{medicine.frequency}</p>
                      </div>
                    )}

                    {medicine.duration && (
                      <div>
                        <p className="text-gray-500">Duration</p>
                        <p>{medicine.duration}</p>
                      </div>
                    )}
                  </div>

                  {medicine.notes && (
                    <p className="text-sm text-gray-600 mt-3">
                      {medicine.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}

        {consultation.notes && (
          <div className="mb-6">
            <h3 className="font-medium mb-2">Notes</h3>

            <p className="text-gray-600">{consultation.notes}</p>
          </div>
        )}

        {/* Files / Reports */}
        {/* Files / Reports */}

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Reports & Prescriptions</h3>

            <label className="cursor-pointer px-4 py-2 border rounded-lg hover:bg-gray-100 transition">
              + Upload Report
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (file) {
                    setSelectedFile(file);
                  }
                }}
              />
            </label>
          </div>

          {selectedFile && (
            <div className="mb-4 p-3 border rounded-lg flex items-center justify-between">
              <p className="text-sm">
                Selected file:{" "}
                <span className="font-medium">{selectedFile.name}</span>
              </p>

              <button
                type="button"
                onClick={uploadFile}
                disabled={uploadingFile}
                className="px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50"
              >
                {uploadingFile ? "Analyzing..." : "Upload File"}
              </button>
            </div>
          )}

          {consultation.files?.length > 0 ? (
            <div className="space-y-3">
              {consultation.files.map((file) => (
                <div
                  key={file._id}
                  className="border rounded-lg p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{file.fileName}</p>

                    <p className="text-sm text-gray-500">
                      {file.documentType || "Medical Report"}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
                    >
                      View
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedChatFile(file)}
                      className="px-4 py-2 bg-black text-white rounded-lg hover:opacity-80 transition"
                    >
                      Chat
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteFile(file._id)}
                      disabled={deletingFileId === file._id}
                      className="px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deletingFileId === file._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">
              No reports or prescriptions uploaded yet.
            </p>
          )}
        </div>

        {/* Follow-up */}

        {consultation.followUpDate && (
          <div>
            <h3 className="font-medium mb-2">Follow-up Date</h3>

            <p className="text-gray-600">
              {formatSlotDate(consultation.followUpDate)}
            </p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t">
          <button
            type="button"
            onClick={deleteConsultation}
            className="px-6 py-3 border border-red-500 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all duration-300"
          >
            Delete Consultation
          </button>
        </div>
      </div>
      {selectedChatFile && (
        <DocumentChat
          consultationId={consultationId}
          file={selectedChatFile}
          onClose={() => setSelectedChatFile(null)}
        />
      )}
      {showConsultationChat && (
        <ConsultationChat
          consultationId={consultationId}
          onClose={() => setShowConsultationChat(false)}
        />
      )}
    </div>
  );
};

export default ConsultationDetails;
