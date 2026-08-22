import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";

const Consultations = () => {
  const { backendUrl, token } = useContext(AppContext);

  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const formatConsultationDate = (date) => {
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

  const getConsultations = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/consultations", {
        headers: {
          token,
        },
      });

      if (data.success) {
        setConsultations(data.consultations);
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

  useEffect(() => {
    if (token) {
      getConsultations();
    } else {
      setLoading(false);
    }
  }, [token]);

  if (!token) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold mb-3">My Consultations</h1>

        <p className="text-gray-500">
          Please login to view your consultations.
        </p>

        <button
          onClick={() => navigate("/login")}
          className="mt-6 px-6 py-2 bg-primary text-white rounded-full"
        >
          Login
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Loading consultations...</p>
      </div>
    );
  }

  if (consultations.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold mb-3">My Consultations</h1>

        <p className="text-gray-500">You don't have any consultations yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-8">My Consultations</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {consultations.map((consultation) => (
          <div
            key={consultation._id}
            className="border rounded-xl p-5 shadow-sm"
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold">
                {consultation.doctorName}
              </h2>

              <p className="text-gray-500 text-sm">{consultation.department}</p>
            </div>

            <div className="text-sm text-gray-600 mb-4">
              <p>
                <span className="font-medium">Date:</span>{" "}
                {formatConsultationDate(consultation.slotDate)}
              </p>

              <p>
                <span className="font-medium">Time:</span>{" "}
                {consultation.slotTime}
              </p>
            </div>

            <div className="mb-5">
              <p className="text-sm text-gray-500 mb-1">Reason for Visit</p>

              <p className="text-gray-700">{consultation.reason}</p>
            </div>

            <button
              onClick={() => navigate(`/consultation/${consultation._id}`)}
              className="w-full py-2 border rounded-lg hover:bg-primary hover:text-white transition-all duration-300"
            >
              View Complete Consultation
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Consultations;
