import React, { useState, useEffect, useContext } from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import jsPDF from "jspdf";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import logo from "../assets/logo.png";
import { assets } from "../assets/assets";

const diseaseFields = {
  heart: [
    { name: "user_name", label: "Full Name", type: "text" },
    { name: "age", label: "Age", type: "number" },
    {
      name: "sex",
      label: "Sex",
      type: "select",
      options: [
        { label: "Male", value: 1 },
        { label: "Female", value: 0 },
      ],
    },
    {
      name: "cp",
      label: "Chest Pain Type",
      type: "select",
      options: [
        { label: "0", value: 0 },
        { label: "1", value: 1 },
        { label: "2", value: 2 },
        { label: "3", value: 3 },
      ],
    },
    {
      name: "trestbps",
      label: "Resting Blood Pressure (mm Hg)",
      type: "number",
    },
    { name: "chol", label: "Cholesterol (mg/dL)", type: "number" },
    {
      name: "fbs",
      label: "Fasting Blood Sugar > 120 mg/dL",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "restecg",
      label: "Resting ECG Results",
      type: "select",
      options: [
        { label: "0", value: 0 },
        { label: "1", value: 1 },
        { label: "2", value: 2 },
      ],
    },
    { name: "thalach", label: "Max Heart Rate Achieved", type: "number" },
    {
      name: "exang",
      label: "Exercise Induced Angina",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    { name: "oldpeak", label: "ST Depression (Oldpeak)", type: "number" },
    {
      name: "slope",
      label: "Slope of Peak Exercise ST Segment",
      type: "select",
      options: [
        { label: "0", value: 0 },
        { label: "1", value: 1 },
        { label: "2", value: 2 },
      ],
    },
    {
      name: "ca",
      label: "Number of Major Vessels (0-3)",
      type: "select",
      options: [
        { label: "0", value: 0 },
        { label: "1", value: 1 },
        { label: "2", value: 2 },
        { label: "3", value: 3 },
      ],
    },
    {
      name: "thal",
      label: "Thalassemia",
      type: "select",
      options: [
        { label: "Normal", value: 1 },
        { label: "Fixed Defect", value: 2 },
        { label: "Reversible Defect", value: 3 },
      ],
    },
  ],
  diabetes: [
    { name: "user_name", label: "Full Name", type: "text" },
    {
      name: "gender",
      label: "Enter your gender",
      type: "select",
      options: [
        { label: "Male", value: 1 },
        { label: "Female", value: 0 },
      ],
    },
    { name: "age", label: "Enter your age", type: "number" },
    {
      name: "hypertension",
      label: "Do you have Hypertension?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "heart_disease",
      label: "Do you have Heart Problem/Disease?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "smoking_history",
      label: "Ever smoked?",
      type: "select",
      options: [
        { label: "Never", value: "never" },
        { label: "Current", value: "current" },
        { label: "Past", value: "past" },
        { label: "Former", value: "former" },
        { label: "Not Current", value: "not current" },
      ],
    },
    { name: "bmi", label: "Enter your BMI", type: "number" },
    { name: "HbA1c_level", label: "Enter your Hba1c level", type: "number" }, // <-- renamed
    {
      name: "blood_glucose_level",
      label: "Enter your glucose level",
      type: "number",
    }, // <-- renamed
  ],

  pcos: [
    { name: "user_name", label: "Full Name", type: "text" },
    { name: "Age (yrs)", label: "Age (in years)", type: "number" },
    { name: "BMI", label: "BMI", type: "number" },
    { name: "AMH(ng/mL)", label: "AMH (ng/mL)", type: "number" },
    { name: "LH(mIU/mL)", label: "LH (mIU/mL)", type: "number" },
    { name: "FSH(mIU/mL)", label: "FSH (mIU/mL)", type: "number" },
    { name: "FSH/LH", label: "FSH/LH Ratio", type: "number" },
    {
      name: "Cycle length(days)",
      label: "Cycle Length (days)",
      type: "number",
    },
    {
      name: "Cycle(R/I)",
      label: "Cycle Regularity",
      type: "select",
      options: [
        { label: "Regular", value: 0 },
        { label: "Irregular", value: 1 },
      ],
    },
    {
      name: "Weight gain(Y/N)",
      label: "Weight Gain",
      type: "select",
      options: [
        { label: "No", value: 0 },
        { label: "Yes", value: 1 },
      ],
    },
    {
      name: "hair growth(Y/N)",
      label: "Hair Growth",
      type: "select",
      options: [
        { label: "No", value: 0 },
        { label: "Yes", value: 1 },
      ],
    },
    {
      name: "Skin darkening (Y/N)",
      label: "Skin Darkening",
      type: "select",
      options: [
        { label: "No", value: 0 },
        { label: "Yes", value: 1 },
      ],
    },
    {
      name: "Hair loss(Y/N)",
      label: "Hair Loss",
      type: "select",
      options: [
        { label: "No", value: 0 },
        { label: "Yes", value: 1 },
      ],
    },
    {
      name: "Pimples(Y/N)",
      label: "Pimples",
      type: "select",
      options: [
        { label: "No", value: 0 },
        { label: "Yes", value: 1 },
      ],
    },
    { name: "Follicle No. (L)", label: "Follicle No. (Left)", type: "number" },
    { name: "Follicle No. (R)", label: "Follicle No. (Right)", type: "number" },
    {
      name: "Avg. F size (L) (mm)",
      label: "Follicle Size (Left) (mm)",
      type: "number",
    },
    {
      name: "Avg. F size (R) (mm)",
      label: "Follicle Size (Right) (mm)",
      type: "number",
    },
    { name: "TSH (mIU/L)", label: "TSH (mIU/L)", type: "number" },
    {
      name: "Endometrium (mm)",
      label: "Endometrium Thickness (mm)",
      type: "number",
    },
    { name: "PRL(ng/mL)", label: "Prolactin (ng/mL)", type: "number" },
  ],

  stroke: [
    { name: "user_name", label: "Full Name", type: "text" },
    {
      name: "Chest Pain",
      label: "Have you experienced chest pain?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    { name: "Shortness of Breath",
      label: "Do you experience shortness of breath?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Irregular Heartbeat",
      label: "Have you been experiencing an irregular heartbeat?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Fatigue & Weakness",
      label: "Do you often feel unusually tired or lacking in energy?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Dizziness",
      label: "Have you experienced any episodes of dizziness or light-headedness recently?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Swelling (Edema)",
      label: "Are you experiencing any swelling or puffiness in your limbs or face?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Excessive Sweating",
      label: "Have you been experiencing excessive sweating?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Persistent Cough",
      label: "Are you experiencing a persistent or long-lasting cough?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    { name: "Nausea/Vomiting",
      label: "Have you been feeling nauseous or throwing up often?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "High Blood Pressure",
      label: "Have you ever been diagnosed with high blood pressure?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Chest Discomfort (Activity)",
      label: "Do you experience any chest pain or discomfort during physical activity or exertion?",
      type: "select",
      options: [
        {label: "Yes", value: 1},
        {label: "No", value: 0},
      ],
    },
    {
      name: "Cold Hands/Feet",
      label: "Have you noticed that your hands or feet often feel unusually cold?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {
      name: "Anxiety/Feeling of Doom",
      label: "Have you been feeling unusually anxious or tense lately?",
      type: "select",
      options: [
        { label: "Yes", value: 1 },
        { label: "No", value: 0 },
      ],
    },
    {name: "Age", label: "Enter your age", type: "number"},
  ],
};

const getRiskColor = (percentage) => {
  if (percentage <= 50) return "#10B981"; // Green (Low Risk)
  if (percentage <= 80) return "#F59E0B"; // Orange (Moderate Risk)
  return "#EF4444"; // Red (High Risk)
};

const Preloader = () => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-r from-blue-300 to-blue-100 z-50">
      {/* Animated Logo */}
      <motion.h1
        className="text-5xl font-bold text-blue-600 tracking-wide mb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        DIAGNO<span className="text-gray-800">AI</span>
      </motion.h1>

      {/* Animated Subheading */}
      <motion.p
        className="text-xl text-gray-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        Your health insights, one prediction away...
      </motion.p>

      {/* Pulse Loader with Custom Animation */}
      <div className="flex gap-1 mt-4">
        <motion.div
          className="w-2 h-2 bg-blue-600 rounded-full"
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="w-2 h-2 bg-blue-600 rounded-full"
          animate={{ y: [-5, 5, -5] }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.2,
          }}
        />
        <motion.div
          className="w-2 h-2 bg-blue-600 rounded-full"
          animate={{ y: [-5, 5, -5] }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.4,
          }}
        />
      </div>
    </div>
  );
};

const Prediction = () => {
  const { userData, backendUrl, token } = useContext(AppContext);
  const [pageLoading, setPageLoading] = useState(true);
  const [disease, setDisease] = useState("");
  const [formData, setFormData] = useState({});
  const [riskPercentage, setRiskPercentage] = useState("0%");
  const [riskLevel, setRiskLevel] = useState("Low Risk");
  const [riskMessage, setRiskMessage] = useState(
    "Please fill out the form to get your disease risk prediction."
  );
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setFormData({});
    setPrediction(null);
  }, [disease]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handlePrediction = async () => {
    if (!disease) {
      toast.error("Please select a disease");
      return;
    }

    const requiredFields = diseaseFields[disease].map((field) => field.name);
    for (let field of requiredFields) {
      if (field !== "user_name" && !formData[field] && formData[field] !== 0) {
        alert(`Please fill the field: ${field}`);
        return;
      }
    }

    setLoading(true);

    try {
      const { user_name, ...predictionData } = formData;

      // Use local backend URL instead of production URL
      const response = await fetch(
        `${backendUrl}/api/predict/${disease}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(predictionData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch prediction");
      }

      const result = await response.json();

      const finalRiskLevel = result.risk.includes("HIGH") || result.risk.includes("MODERATE") ? "High Risk" : "Low Risk";
      setRiskPercentage(`${result.probability}%`);
      setRiskLevel(finalRiskLevel);
      setRiskMessage(
        result.risk.includes("HIGH") || result.risk.includes("MODERATE")
          ? "Consult a doctor for further evaluation."
          : "Your health condition seems fine."
      );
      setPrediction(result.probability);

      const userId = userData?._id || "guest";

      // Use local backend URL instead of production URL
      const saveResponse = await fetch(
        `${backendUrl}/api/predictions/savePrediction`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            token: token, // Add token for authentication
          },
          body: JSON.stringify({
            disease,
            userId,
            userInputs: formData,
            predictionResult: finalRiskLevel,
            probability: result.probability,
          }),
        }
      );

      if (!saveResponse.ok) {
        const saveError = await saveResponse.json();
        throw new Error(`Failed to save prediction data: ${saveError.message}`);
      }
    } catch (error) {
      console.error("Error:", error);
      setRiskMessage(
        "Failed to get prediction or save data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAISuggestions = () => {
    const diseaseLabelMap = {
      diabetes: "Diabetes",
      pcos: "Polycystic Ovary Syndrome (PCOS)",
      heart: "Heart Disease",
      stroke: "Stroke",
    };

    const readableDisease = diseaseLabelMap[disease] || disease;

    // Create a detailed prompt that includes actual user data
    let userDataSummary = "";
    if (formData) {
      userDataSummary = "User Data:\n";
      Object.entries(formData).forEach(([key, value]) => {
        // Skip personal info fields
        if (key !== "user_name") {
          // Format the value for select fields
          let displayValue = value;
          const field = diseaseFields[disease]?.find(f => f.name === key);
          if (field && field.type === "select" && field.options) {
            const selectedOption = field.options.find(opt => opt.value == value);
            displayValue = selectedOption ? selectedOption.label : value;
          }
          userDataSummary += `- ${key}: ${displayValue}\n`;
        }
      });
    }

    const prompt = `Based on the following medical data, provide personalized health advice for a patient with ${riskLevel} of ${readableDisease}.
    
${userDataSummary}

Risk Probability: ${riskPercentage}

Please provide:
1. A brief explanation of what this risk level means
2. Specific lifestyle recommendations based on their data
3. Dietary suggestions tailored to their condition
4. Warning signs they should watch for
5. What type of specialist doctor they should consult
6. Any immediate actions they should take

Provide your advice in a structured and user-friendly format with clear headings.`;

    navigate("/ai-suggestions", {
      state: {
        prompt,
        disease,
        riskLevel,
        riskPercentage,
        formData,
      },
    });
  };

  const normalValues = {
    heart: {
      cp: { normal: "0-3", unit: "Type" },
      trestbps: { normal: "90-120", unit: "mm Hg" },
      chol: { normal: "< 200", unit: "mg/dL" },
      fbs: { normal: "< 100", unit: "mg/dL" },
      restecg: { normal: "0-2", unit: "Type" },
      thalach: { normal: "60-100", unit: "bpm" },
      exang: { normal: "0-1", unit: "Yes/No" },
      oldpeak: { normal: "0-2", unit: "mm" },
      slope: { normal: "0-2", unit: "Type" },
      ca: { normal: "0-3", unit: "Count" },
      thal: { normal: "1-3", unit: "Type" },
    },
    diabetes: {
      hypertension: { normal: "0-1", unit: "Yes/No" },
      heart_disease: { normal: "0-1", unit: "Yes/No" },
      smoking_history: { normal: "never-current", unit: "Type" },
      bmi: { normal: "18.5-24.9", unit: "kg/m²" },
      HbA1c_level: { normal: "4.0-5.6", unit: "%" },
      blood_glucose_level: { normal: "70-99", unit: "mg/dL" },
    },
    pcos: {
      "Age (yrs)": { normal: "15-49", unit: "Years" },
      "BMI": { normal: "18.5-24.9", unit: "kg/m²" },
      "AMH(ng/mL)": { normal: "1.0-5.0", unit: "ng/mL" },
      "LH(mIU/mL)": { normal: "1.5-8.0", unit: "mIU/mL" },
      "FSH(mIU/mL)": { normal: "3.5-12.0", unit: "mIU/mL" },
      "FSH/LH": { normal: "1.0-2.0", unit: "Ratio" },
      "Cycle length(days)": { normal: "21-35", unit: "Days" },
      "Cycle(R/I)": { normal: "0-1", unit: "Regular/Irregular" },
      "Weight gain(Y/N)": { normal: "0-1", unit: "Yes/No" },
      "hair growth(Y/N)": { normal: "0-1", unit: "Yes/No" },
      "Skin darkening (Y/N)": { normal: "0-1", unit: "Yes/No" },
      "Hair loss(Y/N)": { normal: "0-1", unit: "Yes/No" },
      "Pimples(Y/N)": { normal: "0-1", unit: "Yes/No" },
      "Follicle No. (L)": { normal: "5-10", unit: "Count" },
      "Follicle No. (R)": { normal: "5-10", unit: "Count" },
      "Avg. F size (L) (mm)": { normal: "15-25", unit: "mm" },
      "Avg. F size (R) (mm)": { normal: "15-25", unit: "mm" },
      "TSH (mIU/L)": { normal: "0.5-4.5", unit: "mIU/L" },
      "Endometrium (mm)": { normal: "7-14", unit: "mm" },
      "PRL(ng/mL)": { normal: "2.8-29.2", unit: "ng/mL" },
    },
    stroke: {
      "Chest Pain": { normal: "0-1", unit: "Yes/No" },
      "Shortness of Breath": { normal: "0-1", unit: "Yes/No" },
      "Irregular Heartbeat": { normal: "0-1", unit: "Yes/No" },
      "Fatigue & Weakness": { normal: "0-1", unit: "Yes/No" },
      "Dizziness": { normal: "0-1", unit: "Yes/No" },
      "Swelling (Edema)": { normal: "0-1", unit: "Yes/No" },
      "Excessive Sweating": { normal: "0-1", unit: "Yes/No" },
      "Persistent Cough": { normal: "0-1", unit: "Yes/No" },
      "Nausea/Vomiting": { normal: "0-1", unit: "Yes/No" },
      "High Blood Pressure": { normal: "0-1", unit: "Yes/No" },
      "Chest Discomfort (Activity)": { normal: "0-1", unit: "Yes/No" },
      "Cold Hands/Feet": { normal: "0-1", unit: "Yes/No" },
      "Anxiety/Feeling of Doom": { normal: "0-1", unit: "Yes/No" },
      "Age": { normal: "18-80", unit: "Years" },
    },
  };

  const handleDownloadCertificate = () => {
    if (!disease || prediction === null) {
      alert("Please complete the prediction first.");
      return;
    }

    const doc = new jsPDF();

    // Load Logo (Top Left, Resized to Maintain Aspect Ratio)
    const img = new Image();
    img.src = logo;
    img.onload = () => {
      doc.addImage(img, "PNG", 10, 7, 70, 20); // Adjust width and height to avoid squeezing

      // Contact Information (Adjusted Positioning)
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      doc.text("Email: adminNearestDoc@gmail.com", 140, 15);
      doc.text("Phone: +91 9903469038", 140, 20);

      // Title (Centered, Updated Text)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text("Prediction Certificate", 105, 40, { align: "center" });

      // Disease Name (Centered)
      doc.setFontSize(12);
      doc.setTextColor(60, 60, 60);
      doc.text(`Disease: ${disease.toUpperCase()}`, 105, 48, {
        align: "center",
      });

      doc.line(15, 50, 195, 50);

      // Date
      doc.setFontSize(10);
      const currentDate = new Date();
      const dateString = currentDate.toLocaleDateString();
      const timeString = currentDate.toLocaleTimeString();
      doc.text(`Date: ${dateString}`, 160, 57);
      doc.text(`Time: ${timeString}`, 160, 62);

      doc.setFontSize(13);
      doc.setFont("helvetica", "semi-bold");
      const patientName = formData["user_name"] || "N/A";
      doc.text(`Patient Name: ${patientName}`, 15, 57);
      
      // Handle age field for different diseases
      let patientAge = "N/A";
      if (disease === "heart") {
        patientAge = formData["age"] || "N/A";
      } else if (disease === "diabetes") {
        patientAge = formData["age"] || "N/A";
      } else if (disease === "pcos") {
        patientAge = formData["Age (yrs)"] || "N/A";
      } else if (disease === "stroke") {
        patientAge = formData["Age"] || "N/A";
      }
      doc.text(`Age: ${patientAge}`, 15, 62);
      
      // Handle gender field for different diseases
      let patientGender = "N/A";
      if (disease === "heart") {
        const sexValue = formData["sex"];
        patientGender = sexValue === 1 ? "Male" : sexValue === 0 ? "Female" : "N/A";
      } else if (disease === "diabetes") {
        const genderValue = formData["gender"];
        patientGender = genderValue === 1 ? "Male" : genderValue === 0 ? "Female" : "N/A";
      } else if (disease === "pcos") {
        // PCOS is typically for females, but we'll still show the data if available
        patientGender = "Female";
      } else if (disease === "stroke") {
        // Stroke can be for any gender, but we don't have a specific gender field
        patientGender = "N/A";
      }
      doc.text(`Gender: ${patientGender}`, 15, 67);

      doc.line(15, 70, 195, 70);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text("Patient Report", 105, 85, { align: "center" });

      // Patient Details Section
      let yPos = 96;
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Parameter", 20, yPos);
      doc.text("Normal Value", 78, yPos);
      doc.text("Unit", 120, yPos);
      doc.text("Patient Value", 148, yPos);
      doc.text("Unit", 180, yPos);
      doc.line(15, yPos + 5, 195, yPos + 5);
      yPos += 10;

      // Table Content
      doc.setFont("helvetica", "normal");
      diseaseFields[disease]
        .filter(
          (field) =>
            field.name !== "age" &&
            field.name !== "gender" &&
            field.name !== "sex" &&
            field.name !== "user_name" &&
            field.name !== "Age (yrs)" &&
            field.name !== "Age"
        ) // Exclude personal info fields
        .forEach((field) => {
          let value = formData[field.name] || "N/A";
          let normalInfo = normalValues[disease][field.name] || {
            normal: "--",
            unit: "--",
          };
          let normalValue = normalInfo.normal;
          let unit = normalInfo.unit;

          if (field.type === "select") {
            const selectedOption = field.options.find(
              (opt) => opt.value == value
            );
            value = selectedOption ? selectedOption.label : value;
          }
          doc.text(field.label, 20, yPos);
          doc.text(normalValue, 90, yPos, { align: "center" });
          doc.text(unit, 125, yPos, { align: "center" });
          doc.text(value, 160, yPos, { align: "center" });
          doc.text(unit, 185, yPos, { align: "center" });
          doc.line(15, yPos + 5, 195, yPos + 5);
          yPos += 10;
        });

      // Set Table Position
      const tableX = 30;
      let tableY = yPos + 10;
      const columnWidths = [80, 70]; // Column sizes for "Label" and "Value"
      const rowHeight = 10;
      const tableWidth = columnWidths.reduce((a, b) => a + b, 0);

      // Table Header
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setFillColor(230, 230, 230); // Light gray background for header
      doc.rect(tableX, tableY, tableWidth, rowHeight, "F");
      doc.setTextColor(0, 0, 0);
      doc.text("Prediction Result", tableX + tableWidth / 2, tableY + 7, {
        align: "center",
      });

      // Table Border
      doc.rect(tableX, tableY, tableWidth, rowHeight * 3);

      // Risk Level Row
      tableY += rowHeight;
      doc.setFont("helvetica", "normal");
      doc.text("Risk Level", tableX + 10, tableY + 7);
      doc.setTextColor(...(prediction >= 50 ? [200, 0, 0] : [0, 150, 0])); // Red for high risk, Green for low
      doc.text(riskLevel, tableX + columnWidths[0] + 10, tableY + 7);

      // Probability Row
      doc.setTextColor(0, 0, 0);
      tableY += rowHeight;
      doc.text("Probability", tableX + 10, tableY + 7);
      doc.text(`${riskPercentage}`, tableX + columnWidths[0] + 15, tableY + 7);
      // Footer Disclaimer
      const pageWidth = doc.internal.pageSize.width; // Get page width
      const pageHeight = doc.internal.pageSize.height; // Get page height

      doc.setTextColor(40, 40, 40);
      doc.line(15, pageHeight - 25, 195, pageHeight - 25); // Horizontal line above footer

      doc.setFontSize(10);
      doc.text(
        "This is a computer-generated report. Please consult a doctor for further evaluation.",
        pageWidth / 2, // Center horizontally
        pageHeight - 15, // Position near bottom
        { align: "center", maxWidth: 180 }
      );
      // Save PDF
      doc.save(`Prediction_${disease}_certificate.pdf`);
    };
  };

  return (
    <>
      {pageLoading ? (
        <Preloader />
      ) : (
        <div className="mt-15 flex flex-col items-center p-8">
          <div className="flex flex-col md:flex-row gap-8 max-w-7xl w-full bg-white rounded-3xl shadow-2xl p-10">
            <div className="w-full md:w-1/2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 [&::-webkit-scrollbar]:hidden">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select Disease
                </label>
                <select
                  className="block w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setDisease(e.target.value)}
                  value={disease}
                >
                  <option value="">Select</option>
                  <option value="heart">Heart Disease</option>
                  <option value="pcos">PCOS</option>
                  <option value="diabetes">Diabetes</option>
                  <option value="stroke">Stroke</option>
                </select>
              </div>

              {disease && (
                <form className="grid grid-cols-1 gap-4">
                  {diseaseFields[disease].map((field) => (
                    <div key={field.name} className="flex flex-col">
                      <label className="text-sm font-medium text-gray-700 mb-1">
                        {field.label}
                      </label>
                      {field.type === "select" ? (
                        <select
                          name={field.name}
                          value={formData[field.name] || ""}
                          onChange={handleInputChange}
                          className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Select</option>
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type === "text" ? "text" : "number"}
                          name={field.name}
                          value={formData[field.name] || ""}
                          onChange={handleInputChange}
                          placeholder={field.label}
                          className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className={`mt-4 py-3 px-6 text-white text-lg font-semibold rounded-lg shadow-md transition ${
                      loading
                        ? "bg-gray-500 cursor-not-allowed"
                        : "bg-blue-500 hover:bg-blue-600"
                    }`}
                    onClick={handlePrediction}
                    disabled={loading}
                  >
                    {loading ? "Predicting..." : "Predict Disease Risk"}
                  </button>
                </form>
              )}
            </div>

            <div className="w-full md:w-1/2 flex flex-col items-center justify-center">
              <h3 className="text-xl font-semibold text-gray-700 mb-6">
                Prediction Result
              </h3>

              <div className="w-64 h-64 flex items-center justify-center relative rounded-full shadow-lg bg-white">
                {prediction !== null ? (
                  <>
                    <PieChart width={250} height={250}>
                      <Pie
                        data={[
                          { name: "Risk", value: prediction },
                          { name: "Safe", value: 100 - prediction },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        <Cell fill={getRiskColor(prediction)} />
                        <Cell fill="#D1D5DB" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                    <div className="absolute flex flex-col items-center">
                      <span
                        className="text-4xl font-bold"
                        style={{ color: getRiskColor(prediction) }}
                      >
                        {riskPercentage}
                      </span>
                      <span
                        className="text-sm"
                        style={{ color: getRiskColor(prediction) }}
                      >
                        {riskLevel}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col justify-center items-center text-gray-400 text-center animate-pulse">
                    <img className="m-0 p-0 h-8 w-8" src={assets.bot} alt="" />
                    <p>Waiting for prediction...</p>
                  </div>
                )}
              </div>

              <button
                onClick={handleDownloadCertificate}
                className={`mt-6 py-3 px-6 text-white text-lg font-semibold rounded-lg shadow-md bg-green-500 hover:bg-green-600 transition ${
                  prediction == null ? "cursor-not-allowed opacity-50" : ""
                }`}
                disabled={prediction == null}
              >
                Download Prediction Certificate
              </button>

              <p className="mt-6 text-gray-500 text-sm text-center">
                {riskMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-center mt-6">
        <button
          onClick={handleAISuggestions}
          className={`py-3 px-6 text-white text-lg font-semibold rounded-lg shadow-md bg-purple-500 hover:bg-purple-600 transition ${
            prediction == null ? "cursor-not-allowed opacity-50" : ""
          }`}
          disabled={prediction == null}
        >
          View AI Suggestions
        </button>
      </div>
    </>
  );
};

export default Prediction;
