// Initialize AOS (Animate On Scroll)
AOS.init({ duration: 1000, once: true });

// LEAFLET MAP - GOOGLE MAPS STYLE
const map = L.map('map').setView([19.0178, 72.8478], 15);
L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
    attribution: 'Google Maps'
}).addTo(map);

// Add primary marker
L.marker([19.0178, 72.8478]).addTo(map).bindPopup("<b>Main Hub: Town Square Retail</b><br>Field Monitoring Active").openPopup();

// Map Navigation Search
async function navCity() {
    const city = document.getElementById('citySearch').value;
    if(!city) return;
    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${city}`);
        const data = await res.json();
        if(data.length > 0) {
            map.flyTo([data[0].lat, data[0].lon], 13, { duration: 3 });
            L.marker([data[0].lat, data[0].lon]).addTo(map).bindPopup(`Digitized Node: ${city}`).openPopup();
        } else {
            alert("Location not found in database.");
        }
    } catch (e) {
        console.error("Map Search Error:", e);
    }
}

// Chart.js - Digital Payment Usage (Doughnut)
const payCtx = document.getElementById('payDoughnut').getContext('2d');
new Chart(payCtx, {
    type: 'doughnut',
    data: {
        labels: ['UPI', 'Cash', 'Credit Card'],
        datasets: [{ 
            data: [70, 20, 10], 
            backgroundColor: ['#6366f1', '#94a3b8', '#0ea5e9'],
            hoverOffset: 30,
            borderColor: '#fff',
            borderWidth: 5
        }]
    },
    options: { 
        responsive: true, 
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { font: { family: 'Outfit', size: 14 } } } },
        animation: { animateScale: true }
    }
});

// Chart.js - Digital Tool Adoption (Bar)
const toolCtx = document.getElementById('toolBar').getContext('2d');
new Chart(toolCtx, {
    type: 'bar',
    data: {
        labels: ['Tally', 'Vyapar', 'Excel', 'Others'],
        datasets: [{ 
            label: 'Usage %', 
            data: [40, 30, 20, 10], 
            backgroundColor: ['#6366f1', '#4f46e5', '#3b82f6', '#94a3b8'],
            borderRadius: 15
        }]
    },
    options: { 
        responsive: true, 
        maintainAspectRatio: false,
        plugins: { legend: { display:false } },
        scales: { 
            y: { beginAtZero: true, max: 100, ticks: { font: { family: 'Outfit' } } },
            x: { ticks: { font: { family: 'Outfit', size: 14 } } }
        }
    }
});

// POS Billing Simulator Logic
let totalAmount = 0;
function addToBill() {
    const name = document.getElementById('pName').value;
    const price = parseFloat(document.getElementById('pPrice').value);
    
    if(!name || isNaN(price)) {
        alert("Please enter a valid product name and price.");
        return;
    }

    const billRecord = document.getElementById('billRec');
    
    // Clear the placeholder if it's the first item
    if(totalAmount === 0) billRecord.innerHTML = '';

    // Create record entry
    const entry = document.createElement('div');
    entry.style.cssText = "display:flex; justify-content:space-between; padding:15px 0; border-bottom:1px solid #f1f5f9; font-weight:700; transform: scale(0.9); opacity: 0; animation: entryFade 0.5s forwards;";
    entry.innerHTML = `<span>${name}</span> <span>₹ ${price.toFixed(2)}</span>`;
    
    billRecord.appendChild(entry);

    // Update Totals
    totalAmount += price;
    document.getElementById('billVal').innerText = `₹ ${totalAmount.toFixed(2)}`;

    // Reset Inputs
    document.getElementById('pName').value = '';
    document.getElementById('pPrice').value = '';
}

// Chatbot Assistant Logic
function toggleChat() {
    const chat = document.getElementById('chat-widget');
    chat.classList.toggle('chat-closed');
}

// Speech-to-Text (Audio to Text) Logic
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';

    function startSpeech() {
        const mic = document.getElementById('mic-btn');
        mic.classList.add('active');
        recognition.start();
    }

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        document.getElementById('chat-input').value = transcript;
        document.getElementById('mic-btn').classList.remove('active');
        sendChat();
    };

    recognition.onend = () => {
        document.getElementById('mic-btn').classList.remove('active');
    };
} else {
    document.getElementById('mic-btn').style.display = 'none';
    console.warn("Speech Recognition not supported.");
}

// Text-to-Speech (Read the answer) Logic
let currentUtterance = null;
function toggleSpeech(text, btn) {
    const synth = window.speechSynthesis;
    
    if (synth.speaking) {
        synth.cancel();
        btn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        if (currentUtterance && currentUtterance.text === text) {
            currentUtterance = null;
            return;
        }
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => { btn.innerHTML = '<i class="fas fa-volume-up"></i> Listen'; };
    btn.innerHTML = '<i class="fas fa-stop-circle"></i> Stop';
    currentUtterance = utterance;
    synth.speak(utterance);
}

// Update Chat Log and Bot Logic
function sendChat() {
    const input = document.getElementById('chat-input');
    const body = document.getElementById('chat-body');
    const msg = input.value.trim();

    if(!msg) return;

    // Add user message
    const userDiv = document.createElement('div');
    userDiv.className = 'msg user';
    userDiv.innerText = msg;
    body.appendChild(userDiv);
    input.value = '';

    // Scroll to bottom
    body.scrollTop = body.scrollHeight;

    // Logic for bot response
    setTimeout(() => {
        const botDiv = document.createElement('div');
        botDiv.className = 'msg bot';
        
        const lowMsg = msg.toLowerCase();
        let response = "I'm still learning! But you can ask me about 'Tally', 'UPI', or 'Project Details'.";

        if(lowMsg.includes('tally')) {
            response = "Tally Prime is a professional accounting software used for GST billing and financial management. Our survey shows 40% of businesses use it.";
        } else if(lowMsg.includes('upi')) {
            response = "UPI is the most popular digital payment method in our study, used by 70% of the small businesses we surveyed!";
        } else if(lowMsg.includes('project') || lowMsg.includes('gaurav')) {
            response = "This project was built by Gaurav Digambar Thorat to study the impact of digital tools on local shops.";
        } else if(lowMsg.includes('vyapar')) {
            response = "Vyapar is a mobile-friendly billing app popular among small retailers. Our study found 30% usage among local shops.";
        }

        // Create message text and speaker button (Using this as a reference)
        const chatID = Date.now();
        botDiv.innerHTML = `<div>${response}</div><button class="speak-btn" id="btn-${chatID}" onclick="toggleSpeech('${response.replace(/'/g, "\\'")}', this)"><i class="fas fa-volume-up"></i> Listen</button>`;
        
        body.appendChild(botDiv);
        body.scrollTop = body.scrollHeight;

        // Auto-speak the response
        const newBtn = document.getElementById(`btn-${chatID}`);
        toggleSpeech(response, newBtn);
    }, 1000);
}
