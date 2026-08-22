import React, { useState } from "react";
import { useLocation,useNavigate} from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { useContext } from "react";

const AddConsultation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { appointmentId, doctorName, department, slotDate, slotTime } =
    location.state || {};
  const { backendUrl, token } = useContext(AppContext);
  const months = [
    "",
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

  const formatSlotDate = (slotDate) => {
    if (!slotDate) return "";

    const dateArray = slotDate.split("_");

    return `${dateArray[0]} ${months[Number(dateArray[1])]} ${dateArray[2]}`;
  };

  const [reason, setReason] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  const [symptoms, setSymptoms] = useState([]);
  const [symptomInput, setSymptomInput] = useState("");

  const [medicines, setMedicines] = useState([]);

  const addMedicine = () => {
    setMedicines([
      ...medicines,
      {
        name: "",
        dosage: "",
        frequency: "",
        duration: "",
        notes: "",
      },
    ]);
  };
  const dateArray = slotDate.split("_");

  const formattedSlotDate = new Date(
    Number(dateArray[2]),
    Number(dateArray[1]) - 1,
    Number(dateArray[0]),
  );

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const updateMedicine = (index, field, value) => {
    const updatedMedicines = [...medicines];

    updatedMedicines[index][field] = value;

    setMedicines(updatedMedicines);
  };
  const removeSymptom = (index) => {
    setSymptoms(symptoms.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error("Please enter the reason for visit");
      return;
    }
    try {
      const consultationData = {
        appointmentId,
        doctorName,
        department,
        slotDate: formattedSlotDate,
        slotTime,
        reason,
        symptoms,
        diagnosis,
        medicines,
        notes,
        followUpDate: followUpDate || null,
      };

      const { data } = await axios.post(
        backendUrl + "/api/consultations",
        consultationData,
        {
          headers: {
            token,
          },
        },
      );

      if (data.success) {
        toast.success(data.message);

        setReason("");
        setSymptoms([]);
        setSymptomInput("");
        setDiagnosis("");
        setMedicines([]);
        setNotes("");
        setFollowUpDate("");
        navigate("/my-appointments");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);

      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-8">Add Consultation Details</h1>

      {/* Appointment Information */}
      <div className="border rounded-lg p-5 mb-8">
        <h2 className="text-lg font-medium mb-4">Appointment Details</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-500 text-sm">Doctor</p>

            <p className="font-medium">{doctorName}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Department</p>

            <p className="font-medium">{department}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Date</p>

            <p className="font-medium">{formatSlotDate(slotDate)}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Time</p>

            <p className="font-medium">{slotTime}</p>
          </div>
        </div>
      </div>

      {/* Reason */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">
          Reason for Visit <span className="text-red-500">*</span>
        </label>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows="3"
          required
          className="w-full border rounded-lg p-3 outline-none"
          placeholder="Enter reason for visit"
        />
      </div>

      {/* Symptoms */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Symptoms</label>

        <div className="flex gap-2">
          <input
            type="text"
            value={symptomInput}
            onChange={(e) => setSymptomInput(e.target.value)}
            className="flex-1 border rounded-lg p-3 outline-none"
            placeholder="Enter symptom"
          />

          <button
            type="button"
            onClick={() => {
              if (symptomInput.trim()) {
                setSymptoms([...symptoms, symptomInput.trim()]);

                setSymptomInput("");
              }
            }}
            className="px-5 py-2 border rounded-lg"
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {symptoms.map((symptom, index) => (
            <div
              key={index}
              className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-full text-sm"
            >
              <span>{symptom}</span>

              <button
                type="button"
                onClick={() => removeSymptom(index)}
                className="text-red-500 font-medium"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Diagnosis */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Diagnosis</label>

        <textarea
          value={diagnosis}
          onChange={(e) => setDiagnosis(e.target.value)}
          rows="3"
          className="w-full border rounded-lg p-3 outline-none"
          placeholder="Enter diagnosis"
        />
      </div>
      {/* Medicines */}

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">Medicines</h2>

          <button
            type="button"
            onClick={addMedicine}
            className="px-4 py-2 border rounded-lg"
          >
            + Add Medicine
          </button>
        </div>

        {medicines.length === 0 && (
          <p className="text-sm text-gray-500">No medicines added yet.</p>
        )}

        <div className="space-y-5">
          {medicines.map((medicine, index) => (
            <div key={index} className="border rounded-lg p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium">Medicine {index + 1}</h3>

                <button
                  type="button"
                  onClick={() => removeMedicine(index)}
                  className="text-red-500 text-sm"
                >
                  Remove
                </button>
              </div>

              {/* Medicine Name */}

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Medicine Name
                </label>

                <input
                  type="text"
                  value={medicine.name}
                  onChange={(e) =>
                    updateMedicine(index, "name", e.target.value)
                  }
                  className="w-full border rounded-lg p-3 outline-none"
                  placeholder="Enter medicine name"
                />
              </div>

              {/* Dosage + Frequency */}

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Dosage
                  </label>

                  <input
                    type="text"
                    value={medicine.dosage}
                    onChange={(e) =>
                      updateMedicine(index, "dosage", e.target.value)
                    }
                    className="w-full border rounded-lg p-3 outline-none"
                    placeholder="e.g. 500 mg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Frequency
                  </label>

                  <input
                    type="text"
                    value={medicine.frequency}
                    onChange={(e) =>
                      updateMedicine(index, "frequency", e.target.value)
                    }
                    className="w-full border rounded-lg p-3 outline-none"
                    placeholder="e.g. 2 times a day"
                  />
                </div>
              </div>

              {/* Duration + Notes */}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration
                  </label>

                  <input
                    type="text"
                    value={medicine.duration}
                    onChange={(e) =>
                      updateMedicine(index, "duration", e.target.value)
                    }
                    className="w-full border rounded-lg p-3 outline-none"
                    placeholder="e.g. 5 days"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Notes / Timing
                  </label>

                  <input
                    type="text"
                    value={medicine.notes}
                    onChange={(e) =>
                      updateMedicine(index, "notes", e.target.value)
                    }
                    className="w-full border rounded-lg p-3 outline-none"
                    placeholder="e.g. After lunch"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Doctor Notes */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Notes</label>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows="4"
          className="w-full border rounded-lg p-3 outline-none"
          placeholder="Enter consultation notes"
        />
      </div>

      {/* Follow Up */}
      <div className="mb-8">
        <label className="block text-sm font-medium mb-2">Follow-up Date</label>

        <input
          type="date"
          value={followUpDate}
          onChange={(e) => setFollowUpDate(e.target.value)}
          className="border rounded-lg p-3 outline-none"
        />
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="px-6 py-3 bg-primary text-white rounded-lg"
      >
        Save Consultation
      </button>
    </div>
  );
};

export default AddConsultation;
