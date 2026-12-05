import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const hasValidGeminiKey =
  Boolean(apiKey) &&
  !apiKey.includes("your_actual_api_key") &&
  apiKey.trim().length > 10;
const genAI = hasValidGeminiKey ? new GoogleGenerativeAI(apiKey) : null;

const DISEASE_META = {
  diabetes: {
    label: "Diabetes",
    specialist: "Endocrinologist",
    specialistRoute: "/doctors/Endocrinologist",
  },
  heart: {
    label: "Heart Disease",
    specialist: "Cardiologist",
    specialistRoute: "/doctors/Cardiologist",
  },
  stroke: {
    label: "Stroke",
    specialist: "Neurologist",
    specialistRoute: "/doctors/Neurologist",
  },
  pcos: {
    label: "Polycystic Ovary Syndrome (PCOS)",
    specialist: "Gynecologist",
    specialistRoute: "/doctors/Gynecologist",
  },
};

function generateFallbackSuggestions({ disease, riskLevel, riskPercentage, formData, prompt }) {
  let detectedDisease = (disease || "").toLowerCase();
  if (!detectedDisease && prompt) {
    if (/diabetes/i.test(prompt)) detectedDisease = "diabetes";
    else if (/heart/i.test(prompt)) detectedDisease = "heart";
    else if (/stroke/i.test(prompt)) detectedDisease = "stroke";
    else if (/pcos|polycystic/i.test(prompt)) detectedDisease = "pcos";
  }

  const meta = DISEASE_META[detectedDisease] || {
    label: "Health Assessment",
    specialist: "General physician",
    specialistRoute: "/doctors/General%20physician",
  };

  const level = riskLevel || (/high risk/i.test(prompt || "") ? "High Risk" : "Low Risk");
  const prob =
    riskPercentage ||
    (prompt && prompt.match(/Risk Probability:\s*([^\n]+)/i)?.[1]) ||
    "N/A";
  const isHigh = /high|moderate/i.test(level);
  const inputs = formData || {};

  const observations = [];
  if (detectedDisease === "diabetes") {
    const bmi = Number(inputs.bmi);
    const hba1c = Number(inputs.HbA1c_level);
    const glucose = Number(inputs.blood_glucose_level);
    if (!Number.isNaN(hba1c) && hba1c >= 6.5) {
      observations.push(`Your **HbA1c (${hba1c}%)** is in the diabetic range (≥ 6.5%).`);
    } else if (!Number.isNaN(hba1c) && hba1c >= 5.7) {
      observations.push(`Your **HbA1c (${hba1c}%)** is in the pre-diabetic range (5.7%–6.4%).`);
    }
    if (!Number.isNaN(glucose) && glucose >= 140) {
      observations.push(`Your **blood glucose (${glucose} mg/dL)** is elevated.`);
    }
    if (!Number.isNaN(bmi) && bmi >= 25) {
      observations.push(`Your **BMI (${bmi})** is above the optimal range (18.5–24.9).`);
    }
    if (String(inputs.hypertension) === "1") {
      observations.push("You reported **hypertension**, which increases cardiometabolic risk.");
    }
  } else if (detectedDisease === "heart") {
    const bp = Number(inputs.trestbps);
    const chol = Number(inputs.chol);
    if (!Number.isNaN(bp) && bp >= 130) {
      observations.push(`Your **resting blood pressure (${bp} mm Hg)** is above ideal (< 120 mm Hg).`);
    }
    if (!Number.isNaN(chol) && chol >= 200) {
      observations.push(`Your **cholesterol (${chol} mg/dL)** is borderline high or high (≥ 200 mg/dL).`);
    }
    if (String(inputs.exang) === "1") {
      observations.push("You reported **exercise-induced angina**, which warrants timely cardiology review.");
    }
  } else if (detectedDisease === "stroke") {
    const flagged = Object.entries(inputs)
      .filter(([k, v]) => k !== "user_name" && k !== "Age" && String(v) === "1")
      .map(([k]) => k);
    if (flagged.length > 0) {
      observations.push(`Reported warning symptoms/factors: **${flagged.join(", ")}**.`);
    }
  } else if (detectedDisease === "pcos") {
    const bmi = Number(inputs.BMI);
    if (!Number.isNaN(bmi) && bmi >= 25) {
      observations.push(`Your **BMI (${bmi})** is above the typical target range (18.5–24.9).`);
    }
    if (String(inputs["Cycle(R/I)"]) === "4" || String(inputs["Cycle(R/I)"]) === "1") {
      observations.push("Irregular menstrual cycles reported — tracking cycle length and hormone levels with a specialist is recommended.");
    }
  }

  const lifestyleByDisease = {
    diabetes: [
      "Aim for **150 minutes/week** of brisk walking, cycling, or swimming plus 2 days of light resistance exercise.",
      "Take a **10–15 minute walk after meals** to blunt post-meal blood sugar spikes.",
      "Prioritize **7–8 hours of sleep** per night and avoid smoking or excess alcohol.",
    ],
    heart: [
      "Engage in **30 minutes of moderate aerobic activity** (e.g., brisk walking) 5 days a week if cleared by a doctor.",
      "Monitor blood pressure at home regularly and practice stress reduction (deep breathing or yoga).",
      "Avoid tobacco/smoking and limit caffeine if you notice palpitations.",
    ],
    stroke: [
      "Keep **blood pressure strictly controlled** and check it daily if elevated.",
      "Stay active with gentle daily movement, avoid smoking, and manage stress carefully.",
      "Maintain consistent hydration and medication adherence if prescribed for BP or heart rhythm.",
    ],
    pcos: [
      "Combine **brisk walking/cardio with strength training** 3–4 times a week to improve insulin sensitivity.",
      "Practice stress-lowering yoga or mindfulness daily, as high cortisol can worsen hormonal imbalance.",
      "Maintain a consistent sleep schedule of **7–8 hours** to support hormone regulation.",
    ],
  };

  const dietByDisease = {
    diabetes: [
      "Choose **high-fiber, low-glycemic foods**: whole grains (oats, brown rice, millets), legumes, leafy greens, and non-starchy vegetables.",
      "Avoid sugary drinks, refined flour, sweets, and deep-fried snacks.",
      "Pair carbohydrates with lean protein or healthy fats (nuts, seeds, curd/yogurt) to stabilize glucose.",
    ],
    heart: [
      "Follow a **heart-healthy DASH/Mediterranean pattern**: plenty of vegetables, fruits, whole grains, and legumes.",
      "Limit **sodium (< 2,300 mg/day)**, trans fats, processed meats, and fried foods.",
      "Include omega-3-rich sources such as walnuts, flaxseeds, chia seeds, or fatty fish.",
    ],
    stroke: [
      "Adopt a **low-sodium, potassium-rich diet** (spinach, bananas, avocados, lentils, oats) to support healthy blood pressure.",
      "Cut back on packaged salty snacks, pickles, excess oil, and saturated fats.",
      "Stay well hydrated with water and herbal teas throughout the day.",
    ],
    pcos: [
      "Focus on **low-GI, anti-inflammatory meals**: whole millets, quinoa, lentils, broccoli, berries, and leafy greens.",
      "Minimize refined sugar, white bread, sugary beverages, and ultra-processed foods.",
      "Include adequate lean protein and healthy fats (flaxseeds, walnuts, olive oil) at each meal.",
    ],
  };

  const warningsByDisease = {
    diabetes: [
      "Frequent urination, excessive thirst, unexplained weight loss, or extreme fatigue",
      "Blurred vision, slow-healing cuts/wounds, or tingling/numbness in hands or feet",
      "Dizziness, sweating, or shakiness (possible hypoglycemia if on medication)",
    ],
    heart: [
      "Chest pain, pressure, tightness, or discomfort spreading to arm, jaw, neck, or back",
      "Shortness of breath at rest or minimal exertion, cold sweats, or sudden dizziness",
      "Irregular/racing heartbeat or swelling in ankles and feet",
    ],
    stroke: [
      "**Sudden face drooping, arm weakness, or slurred/difficult speech (FAST — seek emergency care immediately)**",
      "Sudden severe headache, confusion, vision loss, or loss of balance/coordination",
      "Recurring dizziness, chest discomfort, or uncontrolled blood pressure spikes",
    ],
    pcos: [
      "Missed periods for 3+ months or unusually heavy/prolonged bleeding",
      "Rapid weight gain, severe acne, or sudden worsening of excess hair growth",
      "Persistent pelvic pain or signs of insulin resistance (darkening skin patches, fatigue)",
    ],
  };

  const lifestyle = lifestyleByDisease[detectedDisease] || lifestyleByDisease.diabetes;
  const diet = dietByDisease[detectedDisease] || dietByDisease.diabetes;
  const warnings = warningsByDisease[detectedDisease] || warningsByDisease.heart;

  return `## 1. Risk Assessment Summary
- **Condition**: ${meta.label}
- **Predicted Risk Level**: **${level}** (Model Confidence: **${prob}**)
- ${
    isHigh
      ? "Your prediction indicates an **elevated risk profile**. Early lifestyle adjustments and timely consultation with a doctor can significantly lower long-term complications."
      : "Your prediction currently indicates a **low risk profile**. Continue maintaining healthy daily habits and schedule periodic preventive checkups."
  }
${
  observations.length > 0
    ? `\n### Key Observations From Your Inputs\n${observations.map((o) => `- ${o}`).join("\n")}`
    : ""
}

## 2. Lifestyle Recommendations
${lifestyle.map((item) => `- ${item}`).join("\n")}

## 3. Tailored Dietary Suggestions
${diet.map((item) => `- ${item}`).join("\n")}

## 4. Warning Signs to Watch For
${warnings.map((item) => `- ${item}`).join("\n")}

## 5. Recommended Specialist
- Consult a **${meta.specialist}** (or a **General physician** for an initial clinical evaluation and lab confirmation).

## 6. Immediate Next Steps
- Download your **Prediction Certificate** from the results page to share with your doctor.
- Book an appointment with a verified **${meta.specialist}** on NearestDoc for a formal medical evaluation.
- *Disclaimer: This guidance is informational and does not replace professional medical diagnosis or treatment.*`;
}

const AISuggestions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { prompt, disease, riskLevel, riskPercentage, formData } = location.state || {};

  const [markdownContent, setMarkdownContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [usedFallback, setUsedFallback] = useState(false);

  const delay = (ms) => new Promise((res) => setTimeout(res, ms));

  useEffect(() => {
    const fetchAIResponse = async () => {
      if (!prompt && !disease) {
        setMarkdownContent(
          generateFallbackSuggestions({
            disease: "diabetes",
            riskLevel: "Low Risk",
            riskPercentage: "N/A",
            formData: {},
          })
        );
        setUsedFallback(true);
        setLoading(false);
        return;
      }

      if (!genAI) {
        setMarkdownContent(
          generateFallbackSuggestions({ disease, riskLevel, riskPercentage, formData, prompt })
        );
        setUsedFallback(true);
        setLoading(false);
        return;
      }

      let retries = 2;
      let retryDelay = 1500;
      let succeeded = false;

      while (retries >= 0) {
        try {
          const model = genAI.getGenerativeModel({
            model: import.meta.env.VITE_GEMINI_MODEL || "gemini-1.5-flash",
          });

          const result = await model.generateContent(prompt);
          const response = await result.response.text();

          setMarkdownContent(response);
          succeeded = true;
          break;
        } catch (err) {
          console.error("Gemini API Error:", err);

          if (err.message && err.message.includes("429") && retries > 0) {
            await delay(retryDelay);
            retryDelay *= 2;
            retries--;
            continue;
          }
          break;
        }
      }

      if (!succeeded) {
        setMarkdownContent(
          generateFallbackSuggestions({ disease, riskLevel, riskPercentage, formData, prompt })
        );
        setUsedFallback(true);
      }

      setLoading(false);
    };

    fetchAIResponse();
  }, [prompt, disease, riskLevel, riskPercentage, formData]);

  const detectedKey = (disease || "").toLowerCase();
  const specialistRoute =
    DISEASE_META[detectedKey]?.specialistRoute || "/doctors";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <h2 className="text-3xl font-bold text-purple-800 mb-6 text-center">
          🧠 AI Health Suggestions
        </h2>

        {loading ? (
          <div className="text-center text-gray-500 text-lg animate-pulse py-10">
            ⏳ Generating personalized health advice...
          </div>
        ) : (
          <>
            <div className="prose prose-lg max-w-none text-gray-800 space-y-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-blue-700 [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-800 [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:my-1">
              <ReactMarkdown>{markdownContent}</ReactMarkdown>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => navigate("/prediction")}
                className="px-6 py-2.5 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-medium cursor-pointer"
              >
                ← Back to Prediction
              </button>
              <button
                onClick={() => navigate(specialistRoute)}
                className="px-6 py-2.5 rounded-full bg-[#5f6FFF] text-white hover:bg-[#4a54cc] text-sm font-medium cursor-pointer"
              >
                Book Recommended Doctor
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AISuggestions;