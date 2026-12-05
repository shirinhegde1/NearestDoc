import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { marked } from "marked";
import { assets } from "../assets/assets";

function MediHubBot() {
  const [messages, setMessages] = useState([
    {
      text: "Hello! I'm NearestDoc AI, your healthcare assistant. How can I help you today?",
      role: "bot",
      timestamp: new Date(),
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setShowChat(true), 300);
  }, []);

  // Rule-based response generator
  const generateResponse = (userMessage) => {
    const lowerCaseMessage = userMessage.toLowerCase();
    
    // How are you responses
    if (lowerCaseMessage.includes('how are you') || lowerCaseMessage.includes('how r u') || lowerCaseMessage.includes('how u doing')) {
      return "I'm doing great, thank you for asking! How are you doing today? Feel free to share any health questions.";
    }

    // Greeting responses
    if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi') || lowerCaseMessage.includes('hey')) {
      return "Hello there! I'm NearestDoc AI, your healthcare assistant. How can I help you today?";
    }
    
    // Who are you responses
    if (lowerCaseMessage.includes('who are you') || lowerCaseMessage.includes('what are you')) {
      return "I am NearestDoc AI, your healthcare assistant. I can help you with medical information, symptom checking, and health advice.";
    }
    
    // Symptom responses
    if (lowerCaseMessage.includes('headache')) {
      return "Headaches can have various causes. For occasional headaches, rest in a quiet, dark room and stay hydrated. If you experience severe or persistent headaches, please consult a healthcare professional. Over-the-counter pain relievers may help, but follow dosage instructions carefully.";
    }
    
    if (lowerCaseMessage.includes('fever')) {
      return "Fever is often a sign that your body is fighting an infection. Rest, stay hydrated, and monitor your temperature. You can take acetaminophen or ibuprofen as directed. Seek medical attention if the fever is above 103°F (39.4°C), lasts more than 3 days, or is accompanied by severe symptoms.";
    }
    
    if (lowerCaseMessage.includes('cough')) {
      return "For a dry cough, try honey, warm tea, or throat lozenges. For a productive cough, staying hydrated helps thin mucus. Avoid irritants like smoke. See a doctor if the cough persists for more than 2-3 weeks, is accompanied by fever, or produces blood.";
    }
    
    if (lowerCaseMessage.includes('stomach') || lowerCaseMessage.includes('nausea')) {
      return "For stomach discomfort or nausea, try eating bland foods like crackers or toast. Stay hydrated with small sips of water. Ginger tea may help with nausea. Avoid spicy, fatty, or acidic foods. Consult a doctor if symptoms persist or worsen.";
    }
    
    // General medical advice
    if (lowerCaseMessage.includes('diet') || lowerCaseMessage.includes('nutrition')) {
      return "A balanced diet includes fruits, vegetables, whole grains, lean proteins, and healthy fats. Limit processed foods, excess sugar, and sodium. Stay hydrated and practice portion control. For personalized dietary advice, consult a registered dietitian.";
    }
    
    if (lowerCaseMessage.includes('exercise') || lowerCaseMessage.includes('workout')) {
      return "Adults should aim for at least 150 minutes of moderate aerobic activity or 75 minutes of vigorous activity per week, plus muscle-strengthening activities twice a week. Start slowly and gradually increase intensity. Always warm up before and cool down after exercise.";
    }
    
    // Default response for non-healthcare topics
    if (!lowerCaseMessage.includes('health') && !lowerCaseMessage.includes('medical') && !lowerCaseMessage.includes('doctor') && !lowerCaseMessage.includes('medicine') && !lowerCaseMessage.includes('symptom') && !lowerCaseMessage.includes('pain') && !lowerCaseMessage.includes('treatment')) {
      return "I am NearestDoc AI, your healthcare assistant. Please ask me questions only related to healthcare.";
    }
    
    // Default healthcare response
    return "As a healthcare assistant, I can provide general information, but I'm not a substitute for professional medical advice. For specific concerns, please consult with a qualified healthcare provider. Could you tell me more about your health concern?";
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    const userMessage = {
      text: userInput,
      role: "user",
      timestamp: new Date(),
    };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setUserInput("");
    setIsTyping(true);

    // Simulate typing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate response using rule-based system
    const responseText = generateResponse(userInput);
    
    const botMessage = {
      text: responseText,
      role: "bot",
      timestamp: new Date(),
    };

    setMessages((prevMessages) => [...prevMessages, botMessage]);
    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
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
          : "bottom-26 right-21 h-[70vh] w-[22rem]"
      }`}
    >
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <motion.img
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-44"
          src={assets.bot_logo}
          alt="Chatbot"
        />
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          title={isExpanded ? "Minimize chat" : "Extend chat"}
          aria-label={isExpanded ? "Minimize chat" : "Extend chat"}
          className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
        >
          {isExpanded ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <polyline points="4 14 10 14 10 20" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          )}
        </button>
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
                className={`p-3 max-w-[80%] rounded-lg text-sm shadow-md transition-all duration-300 ${
                  msg.role === "user"
                    ? "bg-[#5f6FFF] text-white"
                    : "bg-[#DCE0FF] text-gray-800"
                }`}
                dangerouslySetInnerHTML={{ __html: marked(msg.text) }}
              ></div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center space-x-1">
              <span className="text-gray-500 text-sm">Bot is typing</span>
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
        <div className="flex items-center p-3 bg-white">
          <input
            type="text"
            placeholder="Type your message..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyPress}
            className="flex-1 p-3 text-sm rounded-full border border-gray-300 text-black focus:outline-none focus:ring-2 focus:ring-[#5f6FFF] transition-all"
          />
          <button
            onClick={handleSendMessage}
            className="ml-3 p-3 text-sm bg-[#5f6FFF] text-white rounded-full shadow-md hover:bg-[#4a54cc] transition-all duration-300"
          >
            Send
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default MediHubBot;