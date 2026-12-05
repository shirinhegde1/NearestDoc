import { useState, useEffect, useRef, useContext } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

function RuralWellnessBot() {
  const { token, userData } = useContext(AppContext);
  const [messages, setMessages] = useState([
    {
      text: "Hello! I'm your Wellness Assistant. Please tell me which language you prefer? (English, हिंदी, or ಕನ್ನಡ)",
      role: "bot",
      timestamp: new Date(),
      language: "english"
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(null); // Start with no language selected
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [predictions, setPredictions] = useState([]);

  // Flag to track if initial greeting has been spoken
  const [initialGreetingSpoken, setInitialGreetingSpoken] = useState(false);
  
  // Track last spoken message to prevent repetition
  const [lastSpokenMessage, setLastSpokenMessage] = useState("");
  


  const messagesEndRef = useRef(null);
  const followUpTimerRef = useRef(null);
  const [backendUrl] = useState(import.meta.env.VITE_BACKEND_URL);

  useEffect(() => {
    setTimeout(() => {
      setShowChat(true);
      // Speak the language preference prompt when chat is shown
      if (!initialGreetingSpoken) {
        const languagePrompt = "Hello! I'm your Wellness Assistant. Please tell me which language you prefer? (English, हिंदी, or ಕನ್ನಡ)";
        setTimeout(() => {
          speakText(languagePrompt, true, "english");
          setLastSpokenMessage(languagePrompt);
          setInitialGreetingSpoken(true);
        }, 500);
      }
    }, 300);

    return () => {
      if (followUpTimerRef.current) {
        clearTimeout(followUpTimerRef.current);
      }
    };
  }, []);

  // Fetch user appointments
  const fetchAppointments = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } });
      if (response.data.success) {
        setAppointments(response.data.appointments);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  // Fetch user predictions
  const fetchPredictions = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get(backendUrl + '/api/user/predictions', { headers: { token } });
      if (response.data.success) {
        setPredictions(response.data.predictions);
      }
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  // Load appointments and predictions when component mounts
  useEffect(() => {
    if (token) {
      fetchAppointments();
      fetchPredictions();
    }
  }, [token]);

  // Function to detect language from user input (returns null if no explicit language clue)
  const detectLanguage = (text) => {
    const lowerText = text.toLowerCase();
    const hindiPattern = /[ऀ-ॿ]/;
    const kannadaPattern = /[ಀ-೿]/;
      
    if (hindiPattern.test(text)) return "hindi";
    if (kannadaPattern.test(text)) return "kannada";
    if (lowerText.includes('hindi') || lowerText.includes('हिंदी')) return "hindi";
    if (lowerText.includes('kannada') || lowerText.includes('ಕನ್ನಡ')) return "kannada";
    if (lowerText.includes('english')) return "english";
    return null;
  };

  // Function to speak text using Web Speech API
  const speakText = (text, force = false, langOverride = null) => {
    // Don't repeat the same message unless forced
    if (!force && text === lastSpokenMessage) {
      return;
    }
    
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      const activeLang = langOverride || currentLanguage || "english";
      
      // Set language-specific voice
      utterance.lang = activeLang === "hindi" ? "hi-IN" : 
                     activeLang === "kannada" ? "kn-IN" : "en-US"; // Kannada language code is kn-IN
      
      utterance.rate = 1.0; // Normal speed
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onend = () => {
        setIsSpeaking(false);
        if (!force) {
          setLastSpokenMessage(text); // Update last spoken message when speech ends, unless forced
        }
      };
      
      speechSynthesis.speak(utterance);
    }
  };

  // Function to listen to user voice input
  const startListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsListening(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = currentLanguage === "hindi" ? "hi-IN" : 
                        currentLanguage === "kannada" ? "kn-IN" : "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setUserInput(transcript);
        setIsListening(false);
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.start();
    } else {
      alert("Voice recognition not supported in your browser");
    }
  };

  // Wellness response generator based on user complaints
  const generateWellnessResponse = (userMessage) => {
    const lowerCaseMessage = userMessage.toLowerCase();
    const detectedLang = detectLanguage(userMessage);
    const activeLang = detectedLang || currentLanguage || "english";
    if (detectedLang && detectedLang !== currentLanguage) {
      setCurrentLanguage(detectedLang);
    }

    // Check if user wants to repeat the last message
    if (lowerCaseMessage.includes('repeat') || 
        lowerCaseMessage.includes('ಪುನರಾವರ್ತಿಸಿ') || lowerCaseMessage.includes('पुनरावृत्ति')) {
      if (lastSpokenMessage) {
        // Speak the last message again with force
        setTimeout(() => {
          speakText(lastSpokenMessage, true, activeLang);
        }, 100);
        return { text: lastSpokenMessage, lang: activeLang, scheduleFollowUp: false };
      } else {
        const msg = activeLang === 'kannada' ? "ಯಾವುದನ್ನೂ ಪುನರಾವರ್ತಿಸಲು ನಾನು ನೆನಪಿಟ್ಟಿಲ್ಲ." :
                    activeLang === 'hindi' ? "मुझे कुछ भी दोहराने के लिए याद नहीं है." :
                    "I don't have anything to repeat.";
        return { text: msg, lang: activeLang, scheduleFollowUp: false };
      }
    }

    // Language-specific responses
    const responses = {
      english: {
        greeting: "Hello! I'm your Wellness Assistant",
        languagePrompt: "Please tell me which language you prefer? (English, हिंदी, or ಕನ್ನಡ)",
        feelingPrompt: "How are you doing today?",
        introGuidance: "As your wellness guide, I provide safe, natural yoga-based wellness guidance. Please tell me about your health concern - tiredness, body pain, stress, headache, poor sleep, or weakness. As your wellness guide, I provide safe, natural yoga-based wellness guidance. Please visit the nearest health center or doctor if symptoms are severe, painful, or continue for many days.",
        headache: "I understand you're experiencing a headache. Here's gentle yoga for relief: 1. Sit comfortably, close your eyes. 2. Take deep breaths for 2 minutes. 3. Gently massage your temples. 4. Rest in a quiet, dark place. For food, drink warm water with a pinch of salt. Avoid oily food today. Please visit the nearest health center if pain continues for many days.",
        bodyPain: "For body pain, try these gentle stretches: 1. Neck rolls - slowly rotate neck 5 times each direction. 2. Shoulder shrugs - raise shoulders up and down 10 times. 3. Back stretch - interlock fingers, stretch arms up, and bend side to side. Rest and apply warm cloth to painful areas. Avoid heavy work today. Please visit the nearest health center if pain continues for many days.",
        stress: "For stress, try this breathing exercise: 1. Sit comfortably with spine straight. 2. Close your eyes. 3. Breathe in for 4 counts, hold for 4 counts, breathe out for 6 counts. 4. Repeat 5 times. For yoga, try child's pose: 1. Kneel on floor, sit back on heels. 2. Bend forward, rest forehead on ground. 3. Stretch arms forward. 4. Hold for 1-2 minutes. For food, drink warm milk with turmeric before sleep. Please visit the nearest health center if stress continues for many days.",
        headacheYoga: "For headache relief, try this simple pose: 1. Sit on chair or floor with back straight. 2. Close your eyes gently. 3. Place palms on your eyes (without pressing). 4. Breathe slowly and deeply for 3-5 minutes. 5. Relax your shoulders. This helps calm your mind and reduce headache.",
        stressYoga: "For stress relief, try this pose: 1. Sit comfortably with legs crossed. 2. Place right hand on left knee. 3. Place left hand on right knee. 4. Close eyes and breathe deeply. 5. Hold for 3-5 minutes. This is called meditation pose and helps calm your mind.",
        general: "As your wellness guide, I provide safe, natural yoga-based wellness guidance. Please visit the nearest health center or doctor if symptoms are severe, painful, or continue for many days."
      },
      hindi: {
        greeting: "नमस्कार! मैं आपका स्वास्थ्य सहायक हूँ",
        languagePrompt: "कृपया बताएं कि आप किस भाषा में बात करना चाहते हैं? (हिंदी, ಕನ್ನಡ, या English)",
        feelingPrompt: "आज आप कैसा महसूस कर रहे हैं?",
        introGuidance: "अपने स्वास्थ्य मार्गदर्शक के रूप में, मैं सुरक्षित, प्राकृतिक योग-आधारित स्वास्थ्य मार्गदर्शन प्रदान करता हूं। कृपया मुझे अपनी स्वास्थ्य चिंता बताएं - थकान, शारीरिक दर्द, तनाव, सिरदर्द, खराब नींद, या कमजोरी। आपके स्वास्थ्य मार्गदर्शक के रूप में, मैं सुरक्षित, प्राकृतिक योग-आधारित स्वास्थ्य मार्गदर्शन प्रदान करता हूं। कृपया निकटतम स्वास्थ्य केंद्र या डॉक्टर पर जाएं यदि लक्षण गंभीर हैं, दर्द देते हैं, या कई दिनों तक जारी रहते हैं।",
        headache: "मुझे समझ में आता है कि आपको सिरदर्द हो रहा है। आराम के लिए योग करें: १. आराम से बैठें, आंखें बंद करें। २. २ मिनट तक गहरी सांस लें। ३. धीरे से अपने कनपटियों की मालिश करें। ४. शांत, अंधेरे स्थान पर आराम करें। खाने के लिए, गर्म पानी में नमक लें। आज तला हुआ खाना न खाएं। कृपया यदि दर्द कई दिनों तक जारी रहे तो निकटतम स्वास्थ्य केंद्र पर जाएं।",
        bodyPain: "शरीर के दर्द के लिए, ये धीमे स्ट्रेच करें: १. गर्दन घुमाएं - धीरे से ५ बार हर दिशा में। २. कंधे ऊपर नीचे करें - १० बार। ३. पीठ का स्ट्रेच - हाथ जोड़ें, ऊपर तानें, और दाएं बाएं झुकें। ४. आराम करें और गर्म कपड़ा लगाएं। आज भारी काम न करें। कृपया यदि दर्द कई दिनों तक जारी रहे तो निकटतम स्वास्थ्य केंद्र पर जाएं।",
        stress: "तनाव के लिए, ये सांस लेने की व्यायाम करें: १. सीधे बैठें। २. आंखें बंद करें। ३. ४ गिनती में सांस लें, ४ गिनती तक रोकें, ६ गिनती में छोड़ें। ४. ५ बार दोहराएं। योग के लिए, बालक आसन करें: १. घुटनों पर बैठें, एड़ियों पर बैठें। २. आगे झुकें, माथा जमीन पर रखें। ३. हाथ आगे तानें। ४. १-२ मिनट तक रखें। खाने के लिए, नींद से पहले हल्दी वाला गर्म दूध पिएं। कृपया यदि तनाव कई दिनों तक जारी रहे तो निकटतम स्वास्थ्य केंद्र पर जाएं।",
        headacheYoga: "सिरदर्द की राहत के लिए, ये सरल आसन करें: १. कुर्सी या जमीन पर सीधे बैठें। २. धीरे से आंखें बंद करें। ३. अपनी आंखों पर हथेलियां रखें (दबाए बिना)। ४. ३-५ मिनट तक धीमी गहरी सांस लें। ५. कंधों को ढीला करें। यह आपके मन को शांत करता है और सिरदर्द को कम करता है।",
        stressYoga: "तनाव की राहत के लिए, ये आसन करें: १. आराम से बैठें और पैर क्रॉस करें। २. दायें हाथ को बाएं घुटने पर रखें। ३. बाएं हाथ को दाएं घुटने पर रखें। ४. आंखें बंद करें और गहरी सांस लें। ५. ३-५ मिनट तक रखें। इसे ध्यान आसन कहा जाता है और यह मन को शांत करता है।",
        general: "आपके स्वास्थ्य मार्गदर्शक के रूप में, मैं सुरक्षित, प्राकृतिक योग-आधारित स्वास्थ्य मार्गदर्शन प्रदान करता हूं। कृपया निकटतम स्वास्थ्य केंद्र या डॉक्टर पर जाएं यदि लक्षण गंभीर हैं, दर्द देते हैं, या कई दिनों तक जारी रहते हैं।"
      },
      kannada: {
        greeting: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಆರೋಗ್ಯ ಸಹಾಯಕ",
        languagePrompt: "ದಯವಿಟ್ಟು ನೀವು ಯಾವ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಲು ಬಯಸುತ್ತೀರಿ? (ಕನ್ನಡ, हिंदी, ಅಥವಾ English)",
        feelingPrompt: "ಇಂದು ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ?",
        introGuidance: "ನಿಮ್ಮ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶಕರಾಗಿ, ನಾನು ಸುರಕ್ಷಿತ, ಸಹಜವಾದ ಯೋಗ-ಆಧಾರಿತ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನವನ್ನು ಒದಗಿಸುತ್ತೇನೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆರೋಗ್ಯದ ಕುರಿತು ಹೇಳಿ - ದಣಿವು, ದೇಹದ ನೋವು, ಒತ್ತಡ, ತಲೆನೋವು, ಕೆಟ್ಟ ನಿದ್ರೆ, ಅಥವಾ ದೌರ್ಬಲ್ಯ. ನಿಮ್ಮ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶಿಯಾಗಿ, ನಾನು ಸುರಕ್ಷಿತ, ಸಹಜವಾದ ಯೋಗ-ಆಧಾರಿತ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನವನ್ನು ಒದಗಿಸುತ್ತೇನೆ. ಲಕ್ಷಣಗಳು ತೀವ್ರವಾಗಿದ್ದರೆ, ನೋವಿನಿಂದ ಕೂಡಿದ್ದರೆ, ಅಥವಾ ಹಲವು ದಿನಗಳು ಮುಂದುವರಿದರೆ ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ ಅಥವಾ ವೈದ್ಯರಿಗೆ ಭೇಟಿ ನೀಡಿ.",
        headache: "ನಿಮಗೆ ತಲೆನೋವು ಬರುತ್ತಿದೆ ಎಂದು ನನಗೆ ತಿಳಿದಿದೆ. ಆರಾಮಕ್ಕಾಗಿ ಈ ಯೋಗ ಮಾಡಿ: ೧. ಆರಾಮವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ, ಕಣ್ಣುಗಳನ್ನು ಮುಚ್ಚಿ. ೨. ೨ ನಿಮಿಷಗಳ ಕಾಲ ಲಾಳವಾದ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ೩. ನಿಧಾನವಾಗಿ ನಿಮ್ಮ ಕಿವಿಗಳನ್ನು ಮಸಾಜ್ ಮಾಡಿ. ೪. ಶಾಂತ, ಕತ್ತಲಾದ ಸ್ಥಳದಲ್ಲಿ ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ. ಊಟಕ್ಕೆ, ಬಿಸಿನೀರಿಗೆ ಉಪ್ಪು ಬೆರೆಸಿ ಕುಡಿಯಿರಿ. ಈದಿನ ಎಣ್ಣೆಯುಕ್ತ ಆಹಾರ ತಿನ್ನಬೇಡಿ. ನೋವು ಹಲವು ದಿನಗಳು ಮುಂದುವರಿದರೆ ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.",
        bodyPain: "ದೇಹದ ನೋವಿಗಾಗಿ, ಈ ನಿಧಾನವಾದ ಸ್ಟ್ರೆಚ್ ಮಾಡಿ: ೧. ಕುತಿಯನ್ನು ತಿರುಗಿಸಿ - ಸ್ವಲ್ಪ ಸಮಯದಲ್ಲಿ ೫ ಬಾರಿ ಪ್ರತಿ ದಿಕ್ಕಿನಲ್ಲಿ. ೨. ಭುಜಗಳನ್ನು ಏರಿಸಿ ಇಳಿಸಿ - ೧೦ ಬಾರಿ. ೩. ಬೆನ್ನಿನ ಸ್ಟ್ರೆಚ್ - ಕೈಗಳನ್ನು ಜೋಡಿಸಿ, ಮೇಲಕ್ಕೆ ಚಾಚಿ, ಮತ್ತು ಬಾಗಿ. ೪. ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ ಮತ್ತು ಬಿಸಿ ಬಟ್ಟೆಯನ್ನು ಹಚ್ಚಿ. ಈದಿನ ಭಾರೀ ಕೆಲಸ ಮಾಡಬೇಡಿ. ನೋವು ಹಲವು ದಿನಗಳು ಮುಂದುವರಿದರೆ ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.",
        stress: "ತೊಂದರೆಗಾಗಿ, ಈ ಉಸಿರಾಟದ ವ್ಯಾಯಾಮ ಮಾಡಿ: ೧. ನೇರವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ೨. ಕಣ್ಣುಗಳನ್ನು ಮುಚ್ಚಿ. ೩. ೪ ಎಣಿಕೆಯಲ್ಲಿ ಉಸಿರು ಎಳೆಯಿರಿ, ೪ ಎಣಿಕೆಯವರೆಗೆ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳಿ, ೬ ಎಣಿಕೆಯಲ್ಲಿ ಬಿಡಿ. ೪. ೫ ಬಾರಿ ಪುನರಾವರ್ತಿಸಿ. ಯೋಗಕ್ಕಾಗಿ, ಮಗುವಿನ ಆಸನ ಮಾಡಿ: ೧. ಮೊಣಕಾಲಿನ ಮೇಲೆ ಕುಳಿತು, ಅಡಿಗಳ ಮೇಲೆ ಕುಳಿತುಕೊಳ್ಳಿ. ೨. ಮುಂದಕ್ಕೆ ಬಾಗಿ, ನೆರಳೆಯನ್ನು ನೆಲದ ಮೇಲೆ ಇರಿಸಿ. ೩. ಕೈಗಳನ್ನು ಮುಂದಕ್ಕೆ ಚಾಚಿ. ೪. ೧-೨ ನಿಮಿಷಗಳ ಕಾಲ ಹಾಗೆಯೇ ಇರಿಸಿ. ಊಟಕ್ಕಾಗಿ, ನಿದ್ದೆಗೆ ಹೊರಡುವ ಮುನ್ನ ಬಿಸಿ ಹಾಲಿಗೆ ಕರ್ಕೂರೆ ಬೆರೆಸಿ ಕುಡಿಯಿರಿ. ತೊಂದರೆ ಹಲವು ದಿನಗಳು ಮುಂದುವರಿದರೆ ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.",
        headacheYoga: "ತಲೆನೋವಿನ ಆರಾಮಕ್ಕಾಗಿ, ಈ ಸರಳವಾದ ಆಸನ ಮಾಡಿ: ೧. ಕುರ್ಚಿಯಲ್ಲಿ ಅಥವಾ ನೆಲದ ಮೇಲೆ ನೇರವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ೨. ನಿಧಾನವಾಗಿ ಕಣ್ಣುಗಳನ್ನು ಮುಚ್ಚಿ. ೩. ನಿಮ್ಮ ಕಣ್ಣುಗಳ ಮೇಲೆ ಗದ್ದಲೆಗಳನ್ನು ಇರಿಸಿ (ಒತ್ತಡದಿಂದ ಬಿನ್ನ). ೪. ೩-೫ ನಿಮಿಷಗಳ ಕಾಲ ನಿಧಾನವಾದ ಲಾಳವಾದ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ೫. ಭುಜಗಳನ್ನು ಆರಾಮವಾಗಿಸಿ. ಇದು ನಿಮ್ಮ ಮನಸ್ಸನ್ನು ಶಾಂತಗೊಳಿಸುತ್ತದೆ ಮತ್ತು ತಲೆನೋವನ್ನು ಕಡಿಮೆಗೊಳಿಸುತ್ತದೆ.",
        stressYoga: "ತೊಂದರೆಯ ಆರಾಮಕ್ಕಾಗಿ, ಈ ಆಸನ ಮಾಡಿ: ೧. ಆರಾಮವಾಗಿ ಕುಳಿತು ಮತ್ತು ಪಾದಗಳನ್ನು ಜೋಡಿಸಿ. ೨. ಬಲಗೈಯನ್ನು ಎಡಗೈಯ ಮೇಲೆ ಇರಿಸಿ. ೩. ಎಡಗೈಯನ್ನು ಬಲಗೈಯ ಮೇಲೆ ಇರಿಸಿ. ೪. ಕಣ್ಣುಗಳನ್ನು ಮುಚ್ಚಿ ಮತ್ತು ಲಾಳವಾದ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ೫. ೩-೫ ನಿಮಿಷಗಳ ಕಾಲ ಹಾಗೆಯೇ ಇರಿಸಿ. ಇದನ್ನು ಧ್ಯಾನ ಆಸನ ಎಂದು ಕರೆಯಲಾಗುತ್ತದೆ ಮತ್ತು ಇದು ಮನಸ್ಸನ್ನು ಶಾಂತಗೊಳಿಸುತ್ತದೆ.",
        general: "ನಿಮ್ಮ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶಿಯಾಗಿ, ನಾನು ಸುರಕ್ಷಿತ, ಸಹಜವಾದ ಯೋಗ-ಆಧಾರಿತ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನವನ್ನು ಒದಗಿಸುತ್ತೇನೆ. ಲಕ್ಷಣಗಳು ತೀವ್ರವಾಗಿದ್ದರೆ, ನೋವಿನಿಂದ ಕೂಡಿದ್ದರೆ, ಅಥವಾ ಹಲವು ದಿನಗಳು ಮುಂದುವರಿದರೆ ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ ಅಥವಾ ವೈದ್ಯರಿಗೆ ಭೇಟಿ ನೀಡಿ."
      }
    };

    // Check if this is a language selection response
    if (lowerCaseMessage.includes('kannada') || lowerCaseMessage.includes('ಕನ್ನಡ')) {
      setCurrentLanguage("kannada");
      const response = responses.kannada.introGuidance;
      setTimeout(() => {
        speakText(response, true, "kannada");
      }, 100);
      return { text: response, lang: "kannada", scheduleFollowUp: true };
    } else if (lowerCaseMessage.includes('hindi') || lowerCaseMessage.includes('हिंदी')) {
      setCurrentLanguage("hindi");
      const response = responses.hindi.introGuidance;
      setTimeout(() => {
        speakText(response, true, "hindi");
      }, 100);
      return { text: response, lang: "hindi", scheduleFollowUp: true };
    } else if (lowerCaseMessage.includes('english')) {
      setCurrentLanguage("english");
      const response = responses.english.introGuidance;
      setTimeout(() => {
        speakText(response, true, "english");
      }, 100);
      return { text: response, lang: "english", scheduleFollowUp: true };
    }
    
    // If current language is already set and user is asking for language options again
    if (lowerCaseMessage.includes('language') || lowerCaseMessage.includes('भाषा') || lowerCaseMessage.includes('ಭಾಷೆ')) {
      return { text: responses[activeLang].languagePrompt, lang: activeLang, scheduleFollowUp: false };
    }

    // Check for "how are you" / "how are you doing"
    if (
      lowerCaseMessage.includes('how are you') ||
      lowerCaseMessage.includes('how r u') ||
      lowerCaseMessage.includes('how u doing') ||
      lowerCaseMessage.includes('how are u') ||
      lowerCaseMessage.includes('कैसे हैं') ||
      lowerCaseMessage.includes('कैसे हो') ||
      lowerCaseMessage.includes('ಹೇಗಿದ್ದೀರಿ') ||
      lowerCaseMessage.includes('ಹೇಗಿದ್ದೀಯಾ')
    ) {
      const replyText =
        activeLang === 'hindi'
          ? "मैं बिल्कुल ठीक हूँ, पूछने के लिए धन्यवाद! आज आप कैसा महसूस कर रहे हैं? कृपया बताएं यदि आपको कोई स्वास्थ्य चिंता है।"
          : activeLang === 'kannada'
          ? "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಕೇಳಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು! ಇಂದು ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ? ನಿಮಗೆ ಯಾವುದೇ ಆರೋಗ್ಯ ಸಮಸ್ಯೆ ಇದ್ದರೆ ದಯವಿಟ್ಟು ತಿಳಿಸಿ."
          : "I'm doing great, thank you for asking! How are you doing today? Please let me know if you have any health concerns.";
      setTimeout(() => {
        speakText(replyText, true, activeLang);
      }, 100);
      return { text: replyText, lang: activeLang, scheduleFollowUp: false };
    }

    // Check for greetings
    if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi') || lowerCaseMessage.includes('hey') || 
        lowerCaseMessage.includes('namaste') || lowerCaseMessage.includes('ನಮಸ್ಕಾರ') || lowerCaseMessage.includes('नमस्कार')) {
      // First, respond with greeting in active language
      const greetingResponse = responses[activeLang].greeting + ".";
      const languagePrompt = responses[activeLang].languagePrompt;
      
      // Check for upcoming appointments (today's future appointments or tomorrow's appointments)
      const now = new Date();
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      // Parse time string to get hours and minutes
      const parseTime = (timeStr) => {
        const [time, period] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        
        if (period && period.toLowerCase() === 'pm' && hours !== 12) {
          hours += 12;
        } else if (period && period.toLowerCase() === 'am' && hours === 12) {
          hours = 0;
        }
        
        return { hours, minutes };
      };
      
      // Get today's and tomorrow's appointments
      const todayAppointments = appointments.filter(app => {
        const appDate = new Date(app.slotDate.split('_').reverse().join('-'));
        return appDate.toDateString() === today.toDateString() && !app.cancelled && !app.isCompleted;
      });
      
      const tomorrowAppointments = appointments.filter(app => {
        const appDate = new Date(app.slotDate.split('_').reverse().join('-'));
        return appDate.toDateString() === tomorrow.toDateString() && !app.cancelled && !app.isCompleted;
      });
      
      // Filter today's appointments to only include future ones
      const futureTodayAppointments = todayAppointments.filter(app => {
        const appDate = new Date(app.slotDate.split('_').reverse().join('-'));
        const timeParsed = parseTime(app.slotTime);
        
        // Create a date object with today's date and appointment time
        const appointmentDateTime = new Date();
        appointmentDateTime.setFullYear(appDate.getFullYear(), appDate.getMonth(), appDate.getDate());
        appointmentDateTime.setHours(timeParsed.hours, timeParsed.minutes, 0, 0);
        
        return appointmentDateTime > now;
      });
      
      // Select the next appointment (first from future today, or first from tomorrow if no future today appointments)
      let nextAppointment = null;
      if (futureTodayAppointments.length > 0) {
        nextAppointment = futureTodayAppointments[0];
      } else if (tomorrowAppointments.length > 0) {
        nextAppointment = tomorrowAppointments[0];
      }
      
      let finalResponse;
      if (nextAppointment) {
        const time = nextAppointment.slotTime;
        const doctor = nextAppointment.docData?.name || 'doctor';
        const address = nextAppointment.docData?.address?.line1 || 'location';
        const appDate = new Date(nextAppointment.slotDate.split('_').reverse().join('-'));
        const isTomorrow = appDate.toDateString() === tomorrow.toDateString();
        const dateText = isTomorrow ? 
          (activeLang === 'hindi' ? 'कल' : activeLang === 'kannada' ? 'ನಾಳೆ' : 'tomorrow') : 
          (activeLang === 'hindi' ? 'आज' : activeLang === 'kannada' ? 'ಇಂದು' : 'today');
        
        if (activeLang === 'hindi') {
          finalResponse = `${greetingResponse} ${languagePrompt} आपके पास ${dateText} ${time} बजे ${doctor} के साथ एक नियुक्ति है। स्थान: ${address}। स्वस्थ रहें! आज आप कैसा महसूस कर रहे हैं?`;
        } else if (activeLang === 'kannada') {
          finalResponse = `${greetingResponse} ${languagePrompt} ನಿಮಗೆ ${dateText} ${time} ಕ್ಕೆ ${doctor} ಜೊತೆಗೆ ನಿಯುಕ್ತಿ ಇದೆ. ಸ್ಥಳ: ${address}. ಆರೋಗ್ಯವಾಗಿ ಇರಲಿ! ಇಂದು ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ?`;
        } else {
          finalResponse = `${greetingResponse} ${languagePrompt} You have an appointment ${dateText} at ${time} with Dr. ${doctor}. Location: ${address}. Stay healthy! How are you doing today?`;
        }
      } else {
        if (activeLang === 'hindi') {
          finalResponse = `${greetingResponse} ${languagePrompt} आज आप कैसा महसूस कर रहे हैं?`;
        } else if (activeLang === 'kannada') {
          finalResponse = `${greetingResponse} ${languagePrompt} ಇಂದು ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ?`;
        } else {
          finalResponse = `${greetingResponse} ${languagePrompt} How are you doing today?`;
        }
      }
      
      setTimeout(() => {
        speakText(finalResponse, true, activeLang);
      }, 100);
      return { text: finalResponse, lang: activeLang, scheduleFollowUp: false };
    }

    // Check for common complaints
    if (lowerCaseMessage.includes('headache') || lowerCaseMessage.includes('head pain') || 
        lowerCaseMessage.includes('ತಲೆನೋವು') || lowerCaseMessage.includes('ತಲೆ ನೋವು') ||
        lowerCaseMessage.includes('सिरदर्द') || lowerCaseMessage.includes('तलेनोवु')) {
      const response = responses[activeLang].headache + " " + responses[activeLang].headacheYoga + " " + responses[activeLang].general;
      setTimeout(() => {
        speakText(response, true, activeLang);
      }, 100);
      return { text: response, lang: activeLang, scheduleFollowUp: false };
    }

    if (lowerCaseMessage.includes('body pain') || lowerCaseMessage.includes('back pain') || 
        lowerCaseMessage.includes('shoulder pain') || lowerCaseMessage.includes('body ache') ||
        lowerCaseMessage.includes('ದೇಹದ ನೋವು') || lowerCaseMessage.includes('ದೇಹ ನೋವಾಗ್ತಿದೆ') || lowerCaseMessage.includes('ಕೈ ಕಾಲು ನೋವಾಗ್ತಿದೆಯಾ') ||
        lowerCaseMessage.includes('शरीर दर्द') || lowerCaseMessage.includes('शरीरदर्द')) {
      const response = responses[activeLang].bodyPain + " " + responses[activeLang].general;
      setTimeout(() => {
        speakText(response, true, activeLang);
      }, 100);
      return { text: response, lang: activeLang, scheduleFollowUp: false };
    }

    if (lowerCaseMessage.includes('stress') || lowerCaseMessage.includes('tension') || 
        lowerCaseMessage.includes('anxiety') || lowerCaseMessage.includes('worry') ||
        lowerCaseMessage.includes('ತೊಂದರೆ') || lowerCaseMessage.includes('ಒತ್ತಡ') || 
        lowerCaseMessage.includes('तनाव') || lowerCaseMessage.includes('चिंता')) {
      const response = responses[activeLang].stress + " " + responses[activeLang].stressYoga + " " + responses[activeLang].general;
      setTimeout(() => {
        speakText(response, true, activeLang);
      }, 100);
      return { text: response, lang: activeLang, scheduleFollowUp: false };
    }

    if (lowerCaseMessage.includes('sleep') || lowerCaseMessage.includes('insomnia') || 
        lowerCaseMessage.includes('not sleeping') || lowerCaseMessage.includes('sleep problem') ||
        lowerCaseMessage.includes('ನಿದ್ರೆ') || lowerCaseMessage.includes('ನಿದ್ರೆಯಾಗುತ್ತಿಲ್ಲ') || 
        lowerCaseMessage.includes('निद्रा') || lowerCaseMessage.includes('नींद') || lowerCaseMessage.includes('सोना')) {
      if (activeLang === 'kannada') {
        const response = "ಉತ್ತಮ ನಿದ್ರೆಗಾಗಿ: ೧. ಮಲಗುವ ಮುನ್ಚೆ ಬಿಸಿ ಹಾಲಿಗೆ ಕರ್ಕೂರೆ ಬೆರೆಸಿ ಕುಡಿಯಿರಿ. ೨. ಮಲಗುವ ಮುನ್ಚೆ ೫ ನಿಮಿಷಗಳ ಕಾಲ ಲಾಳವಾದ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ೩. ನಿಮ್ಮ ಕೋಣೆಯನ್ನು ಶಾಂತವಾಗಿ ಮತ್ತು ಗಾಢವಾಗಿ ಇಡಿ. ೪. ಮಲಗುವ ೧ ಗಂಟೆ ಮುನ್ಚೆ ಮೊಬೈಲ್/ಲ್ಯಾಪ್ಟಾಪ್ ತೆರೆಗಳನ್ನು ತಪ್ಪಿಸಿ. ೫. ಧ್ಯಾನವನ್ನು ಅಥವಾ ಮೃದುವಾದ ಯೋಗವನ್ನು ಪ್ರಯತ್ನಿಸಿ. " + responses[activeLang].general;
        setTimeout(() => {
          speakText(response, true, activeLang);
        }, 100);
        return { text: response, lang: activeLang, scheduleFollowUp: false };
      } else if (activeLang === 'hindi') {
        const response = "बेहतर नींद के लिए: १. सोने से पहले गर्म दूध में हल्दी मिलाकर पिएं। २. सोने से पहले ५ मिनट तक गहरी सांस लें। ३. अपने कमरे को ठंडा और अंधेरा रखें। ४. सोने से १ घंटा पहले मोबाइल/लैपटॉप स्क्रीन से बचें। ५. ध्यान या हल्का योगा करें। " + responses[activeLang].general;
        setTimeout(() => {
          speakText(response, true, activeLang);
        }, 100);
        return { text: response, lang: activeLang, scheduleFollowUp: false };
      } else {
        const response = "For better sleep: 1. Drink warm milk with turmeric before bed. 2. Do deep breathing for 5 minutes before sleep. 3. Keep your room cool and dark. 4. Avoid mobile/laptop screens 1 hour before sleep. 5. Try meditation or gentle yoga. " + responses[activeLang].general;
        setTimeout(() => {
          speakText(response, true, activeLang);
        }, 100);
        return { text: response, lang: activeLang, scheduleFollowUp: false };
      }
    }

    if (lowerCaseMessage.includes('stomach') || lowerCaseMessage.includes('stomach pain') || 
        lowerCaseMessage.includes('stomach ache') || lowerCaseMessage.includes('food poisoning') ||
        lowerCaseMessage.includes('ಹೊಟ್ಟೆ') || lowerCaseMessage.includes('ಹೊಟ್ಟೆ ನೋವು') || 
        lowerCaseMessage.includes('पेट') || lowerCaseMessage.includes('पेट दर्द')) {
      let stomachResponse;
      if (activeLang === 'kannada') {
        stomachResponse = "ನೀವು ಏನು ತಿಂದಿದ್ದೀರಿ ಎಂದು ಹೇಳಿ? ನೀವು ತಿಂದದ್ದರಿಂದಾಗಿ ಹೊಟ್ಟೆ ನೋವು ಉಂಟಾಗಿರಬಹುದು. ಸ್ವಲ್ಪ ಬಿಸಿನೀರು ಕುಡಿಯಿರಿ ಮತ್ತು ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ. ನೋವು ಮುಂದುವರಿದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.";
      } else if (activeLang === 'hindi') {
        stomachResponse = "आपने क्या खाया था? आपको भोजन के कारण पेट दर्द हो सकता है। कुछ गर्म पानी पिएं और आराम करें। यदि दर्द जारी रहता है तो डॉक्टर से परामर्श करें।";
      } else {
        stomachResponse = "Think about what you ate. You might have a stomach ache due to food. Drink some warm water and rest. Consult a doctor if pain persists.";
      }
      setTimeout(() => {
        speakText(stomachResponse, true, activeLang);
      }, 100);
      return { text: stomachResponse, lang: activeLang, scheduleFollowUp: false };
    } else if (lowerCaseMessage.includes('tired') || lowerCaseMessage.includes('fatigue') || 
        lowerCaseMessage.includes('weakness') || lowerCaseMessage.includes('exhausted') ||
        lowerCaseMessage.includes('ಆಯಾಸ') || lowerCaseMessage.includes('ದಣಿವು') || 
        lowerCaseMessage.includes('थकान') || lowerCaseMessage.includes('थकावट')) {
      if (activeLang === 'kannada') {
        const response = "ದಣಿವಿನ ವಿಚಾರದಲ್ಲಿ: ೧. ಕಿರುನಿದ್ರೆ (೧೫-೨೦ ನಿಮಿಷಗಳು) ತೆಗೆದುಕೊಳ್ಳಿ. ೨. ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ. ೩. ಹಗುಲಾದ, ಪೌಷ್ಟಿಕ ಆಹಾರವನ್ನು ತಿನ್ನಿರಿ. ೪. ಪ್ರತಿ ೨ ಗಂಟೆಗಳಿಗೊಮ್ಮೆ ಮೃದುವಾದ ಸ್ಟ್ರೆಚ್ ಮಾಡಿ. ೫. ಸೂರ್ಯನ ಬೆಳಕನ್ನು ಪಡೆಯಿರಿ. " + responses[activeLang].general;
        setTimeout(() => {
          speakText(response, true, activeLang);
        }, 100);
        return { text: response, lang: activeLang, scheduleFollowUp: false };
      } else if (activeLang === 'hindi') {
        const response = "थकान के लिए: १. छोटी झपकी लें (१५-२० मिनट). २. ढेर सारा पानी पिएं. ३. हल्का, पोषण युक्त भोजन खाएं. ४. हर २ घंटे में धीरे से स्ट्रेच करें. ५. धूप का सेवन करें. " + responses[activeLang].general;
        setTimeout(() => {
          speakText(response, true, activeLang);
        }, 100);
        return { text: response, lang: activeLang, scheduleFollowUp: false };
      } else {
        const response = "For tiredness: 1. Take short power naps (15-20 minutes). 2. Drink plenty of water. 3. Eat light, nutritious food. 4. Do gentle stretches every 2 hours. 5. Get some sunlight exposure. " + responses[activeLang].general;
        setTimeout(() => {
          speakText(response, true, activeLang);
        }, 100);
        return { text: response, lang: activeLang, scheduleFollowUp: false };
      }
    }

    // Check if user says they are not feeling well
    if (
      lowerCaseMessage.includes('not good') ||
      lowerCaseMessage.includes('not well') ||
      lowerCaseMessage.includes('not fine') ||
      lowerCaseMessage.includes('unwell') ||
      lowerCaseMessage.includes('sick') ||
      lowerCaseMessage.includes('feeling bad') ||
      lowerCaseMessage.includes('तबीयत खराब') ||
      lowerCaseMessage.includes('ठीक नहीं') ||
      lowerCaseMessage.includes('ಸರಿ ಇಲ್ಲ') ||
      lowerCaseMessage.includes('ಹುಷಾರಿಲ್ಲ')
    ) {
      const replyText =
        activeLang === 'hindi'
          ? "यह सुनकर दुख हुआ। कृपया बताएं कि आपको क्या लक्षण महसूस हो रहे हैं — जैसे सिरदर्द, शरीर दर्द, थकान, तनाव, पेट दर्द, या नींद की समस्या?"
          : activeLang === 'kannada'
          ? "ಇದನ್ನು ಕೇಳಿ ಬೇಸರವಾಯಿತು. ದಯವಿಟ್ಟು ನಿಮಗೆ ಯಾವ ಲಕ್ಷಣಗಳು ಕಾಣಿಸುತ್ತಿವೆ ಎಂದು ತಿಳಿಸಿ — ತಲೆನೋವು, ದೇಹದ ನೋವು, ದಣಿವು, ಒತ್ತಡ, ಹೊಟ್ಟೆ ನೋವು, ಅಥವಾ ನಿದ್ರೆಯ ಸಮಸ್ಯೆ?"
          : "I'm sorry to hear that. Could you tell me what symptoms you're experiencing — such as headache, body pain, tiredness, stress, stomach pain, or trouble sleeping?";
      setTimeout(() => {
        speakText(replyText, true, activeLang);
      }, 100);
      return { text: replyText, lang: activeLang, scheduleFollowUp: false };
    }

    // Check if user replies they are doing fine/good
    if (
      /\b(i am |i'm |im |doing )?(good|fine|great|well|okay|ok|awesome|better)\b/.test(lowerCaseMessage) ||
      lowerCaseMessage.includes('ठीक हूँ') ||
      lowerCaseMessage.includes('अच्छा हूँ') ||
      lowerCaseMessage.includes('ಚೆನ್ನಾಗಿದ್ದೇನೆ')
    ) {
      const replyText =
        activeLang === 'hindi'
          ? "यह सुनकर अच्छा लगा कि आप ठीक हैं! अगर आपको कभी भी योग, आहार या स्वास्थ्य संबंधी सलाह की जरूरत हो तो मुझसे पूछें।"
          : activeLang === 'kannada'
          ? "ನೀವು ಚೆನ್ನಾಗಿದ್ದೀರಿ ಎಂದು ಕೇಳಿ ಸಂತೋಷವಾಯಿತು! ನಿಮಗೆ ಯಾವಾಗಲಾದರೂ ಯೋಗ, ಆಹಾರ ಅಥವಾ ಆರೋಗ್ಯ ಸಲಹೆ ಬೇಕಾದರೆ ನನ್ನನ್ನು ಕೇಳಿ."
          : "Glad to hear you're doing well! If you ever need any yoga, diet, or wellness tips, feel free to ask me anytime.";
      setTimeout(() => {
        speakText(replyText, true, activeLang);
      }, 100);
      return { text: replyText, lang: activeLang, scheduleFollowUp: false };
    }

    // Default response
    const defaultResponse = responses[activeLang].introGuidance;
    setTimeout(() => {
      speakText(defaultResponse, true, activeLang);
    }, 100);
    return { text: defaultResponse, lang: activeLang, scheduleFollowUp: false };
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    const trimmed = userInput.trim();
    if (!trimmed || isTyping) return;

    if (followUpTimerRef.current) {
      clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
    }

    const userMessage = {
      text: trimmed,
      role: "user",
      timestamp: new Date(),
      language: detectLanguage(trimmed) || currentLanguage || "english"
    };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setUserInput("");
    setIsTyping(true);

    // Simulate typing delay
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Generate response using wellness system
    const reply = generateWellnessResponse(trimmed);
    
    const botMessage = {
      text: reply.text,
      role: "bot",
      timestamp: new Date(),
      language: reply.lang
    };

    setMessages((prevMessages) => [...prevMessages, botMessage]);
    setIsTyping(false);

    if (reply.scheduleFollowUp) {
      const followUpText =
        reply.lang === "hindi"
          ? "आज आप कैसा महसूस कर रहे हैं?"
          : reply.lang === "kannada"
          ? "ಇಂದು ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ?"
          : "How are you doing today?";

      followUpTimerRef.current = setTimeout(() => {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            text: followUpText,
            role: "bot",
            timestamp: new Date(),
            language: reply.lang,
          },
        ]);
        speakText(followUpText, true, reply.lang);
        followUpTimerRef.current = null;
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // If input field is empty, start voice input
      if (!userInput.trim()) {
        toggleVoiceInput();
      } else {
        handleSendMessage();
      }
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      startListening();
    }
  };

  // Function to find nearest gynecologist
  const findNearestGynecologist = async () => {
    try {
      const greeting = currentLanguage === 'hindi' ? 
        "निकटतम महिला रोग विशेषज्ञ खोज रहे हैं..." :
        currentLanguage === 'kannada' ?
        "ಹತ್ತಿರದ ಮಹಿಳಾ ರೋಗ ತಜ್ಞರನ್ನು ಹುಡುಕುತ್ತಿದೆ..." :
        "Finding nearest gynecologist...";
      
      // Add message to chat
      const gynacMessage = {
        text: greeting,
        role: "bot",
        timestamp: new Date(),
        language: currentLanguage
      };
      
      setMessages(prev => [...prev, gynacMessage]);
      speakText(greeting, true);
    } catch (error) {
      console.error('Error finding nearest gynecologist:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed z-50 shadow-2xl bg-white rounded-xl flex flex-col transition-all duration-300 ${
        isExpanded
          ? "bottom-4 right-4 sm:bottom-6 sm:right-6 h-[88vh] w-[calc(100vw-2rem)] sm:w-[44rem] lg:w-[56rem] max-w-[95vw]"
          : "bottom-24 right-4 sm:right-20 h-[70vh] w-[22rem]"
      }`}
    >
      <div className="flex justify-between items-center p-3 bg-[#5f6FFF] text-white rounded-t-xl">
        <div className="flex items-center">
          <img className="w-8 h-8 mr-2 rounded-full bg-white p-0.5 object-contain" src={assets.chatbot} alt="Wellness Assistant" />
          <span className="font-semibold">Wellness Assistant</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs">
            {currentLanguage === 'hindi' ? 'हिंदी' : 
             currentLanguage === 'kannada' ? 'ಕನ್ನಡ' : 'English'}
          </span>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            title={isExpanded ? "Minimize chat" : "Extend chat"}
            aria-label={isExpanded ? "Minimize chat" : "Extend chat"}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
          >
            {isExpanded ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <polyline points="4 14 10 14 10 20" />
                <polyline points="20 10 14 10 14 4" />
                <line x1="14" y1="10" x2="21" y2="3" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {showChat && (
        <div className="flex-1 h-[55vh] overflow-y-auto p-4 bg-white space-y-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`p-3 rounded-lg text-sm leading-relaxed shadow-md transition-all duration-300 ${
                  isExpanded ? "max-w-[85%]" : "max-w-[82%]"
                } ${
                  msg.role === "user"
                    ? "bg-[#5f6FFF] text-white"
                    : "bg-[#DCE0FF] text-gray-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center space-x-1">
              <span className="text-gray-500 text-sm">Assistant is typing</span>
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  repeat: Infinity,
                  duration: 1,
                  ease: "easeInOut",
                }}
                className="w-1.5 h-1.5 bg-gray-500 rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  repeat: Infinity,
                  duration: 1,
                  ease: "easeInOut",
                  delay: 0.2,
                }}
                className="w-1.5 h-1.5 bg-gray-500 rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  repeat: Infinity,
                  duration: 1,
                  ease: "easeInOut",
                  delay: 0.4,
                }}
                className="w-1.5 h-1.5 bg-gray-500 rounded-full"
              />
            </div>
          )}

          <div ref={messagesEndRef}></div>
        </div>
      )}

      {showChat && (
        <div className="flex items-center gap-2 p-3 bg-white border-t border-gray-200 rounded-b-xl">
          <div className="flex-1 flex items-center rounded-full border border-gray-300 bg-white pr-2 focus-within:ring-2 focus-within:ring-[#5f6FFF] transition-all">
            <input
              type="text"
              placeholder="Type your health concern..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 px-4 py-2.5 text-sm bg-transparent text-black focus:outline-none"
            />
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={isListening ? "Stop voice input" : "Voice input"}
              aria-label={isListening ? "Stop voice input" : "Voice input"}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isListening
                  ? "bg-red-500 text-white animate-pulse"
                  : "text-gray-500 hover:text-[#5f6FFF] hover:bg-gray-100"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <rect x="9" y="2" width="6" height="11" rx="3" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
                <line x1="8" y1="22" x2="16" y2="22" />
              </svg>
            </button>
          </div>
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!userInput.trim() || isTyping}
            title="Send message"
            aria-label="Send message"
            className="p-3 bg-[#5f6FFF] text-white rounded-full shadow-md hover:bg-[#4a54cc] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default RuralWellnessBot;