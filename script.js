// Check for Web Speech API support
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const SpeechSynthesis = window.speechSynthesis;

const assistantImage = document.getElementById('assistant-image');
const conversationBox = document.getElementById('conversation-box');
const startBtn = document.getElementById('start-btn');

// Replace with your actual SerpApi key
const API_KEY = "a8e39445372e2023f2c5136b55c6dbf81079e457b73d467e194d6596098b1fc5";

// Function to add a message to the conversation box
function addMessage(text, sender) {
    const messageElement = document.createElement('p');
    messageElement.textContent = text;
    messageElement.classList.add(sender + '-message');
    conversationBox.appendChild(messageElement);
    conversationBox.scrollTop = conversationBox.scrollHeight;
}

if (!SpeechRecognition) {
    addMessage("Your browser does not support the Web Speech API.", 'assistant');
    startBtn.style.display = 'none';
} else {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = false;

    startBtn.addEventListener('click', () => {
        addMessage("Listening...", 'assistant');
        recognition.start();
        startBtn.style.display = 'none';
    });

    recognition.onend = () => {
        if (startBtn.style.display === 'none') {
            recognition.start();
        }
    };

    recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript.trim();
        addMessage("You: " + transcript, 'user');

        getAssistantResponse(transcript);
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
            addMessage("Please allow microphone access to use the assistant.", 'assistant');
        }
    };
}

async function getAssistantResponse(command) {
    command = command.toLowerCase();
    const now = new Date();

    if (command.includes("hello") || command.includes("hi")) {
        const response = "Hello there! How can I help you?";
        addMessage("Assistant: " + response, 'assistant');
        speak(response);
    } else if (command.includes("what time is it") || command.includes("current time")) {
        const response = `The current time is ${now.toLocaleTimeString()}.`;
        addMessage("Assistant: " + response, 'assistant');
        speak(response);
    } else if (command.includes("open youtube") || command.includes("launch youtube")) {
        window.open('https://www.youtube.com', '_blank');
        const response = "Opening YouTube now.";
        addMessage("Assistant: " + response, 'assistant');
        speak(response);
    } else if (command.includes("search for")) {
        const query = command.replace("search for", "").trim();
        if (query) {
            window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
            const response = `Searching for ${query}.`;
            addMessage("Assistant: " + response, 'assistant');
            speak(response);
        } else {
            const response = "What would you like me to search for?";
            addMessage("Assistant: " + response, 'assistant');
            speak(response);
        }
    } else if (command.includes("browse to") || command.includes("go to") || command.includes("open website")) {
        let url = command.replace("browse to", "").replace("go to", "").replace("open website", "").trim();
        if (url) {
            if (!url.startsWith('http')) {
                url = `https://${url}`;
            }
            window.open(url, '_blank');
            const response = `Opening ${url}.`;
            addMessage("Assistant: " + response, 'assistant');
            speak(response);
        } else {
            const response = "What website would you like me to open?";
            addMessage("Assistant: " + response, 'assistant');
            speak(response);
        }
    }
    // New command to clear the conversation box
    else if (command.includes("clear chat") || command.includes("clear conversation")) {
        conversationBox.innerHTML = '';
        const response = "Conversation cleared.";
        addMessage("Assistant: " + response, 'assistant');
        speak(response);
    }
    else {
        addMessage("Assistant: I don't know the answer to that. Searching the web...", 'assistant');
        speak("I don't know the answer to that. Searching the web...");
        
        const answer = await fetchAnswerFromAPI(command);
        addMessage("Assistant: " + answer, 'assistant');
        speak(answer);
    }
}

async function fetchAnswerFromAPI(query) {
    const url = `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(query)}&api_key=${API_KEY}`;
    
    // This line will print the full URL to your browser's console for debugging.
    console.log("Checking API URL:", url);
    
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.answer_box && data.answer_box.snippet) {
            return `I found this answer: ${data.answer_box.snippet}`;
        } else if (data.organic_results && data.organic_results.length > 0) {
            const firstResult = data.organic_results[0];
            return `I found this: ${firstResult.title}. ${firstResult.snippet}.`;
        } else {
            return "I'm sorry, I couldn't find a direct answer to that.";
        }
    } catch (error) {
        console.error("API call failed:", error);
        return "I'm having trouble connecting to the search service right now.";
    }
}

function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.5; // Set the speech rate (1 is normal, 1.5 is faster)
    SpeechSynthesis.speak(utterance);
}