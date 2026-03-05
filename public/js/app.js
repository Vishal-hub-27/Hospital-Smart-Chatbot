// Smart Hospital Assistant front-end
const DF_ENDPOINT = (location.origin.includes('http') ? location.origin : 'http://localhost:5000') + '/dialogflow';

// Language dictionary
const langData = {
  en: {
    title: "Smart Hospital Assistant",
    language: "Language",
    headline: "Welcome!",
    tagline: "Choose what you need below.",
    case: "How to Apply for Case Paper",
    case_sub: "Step-by-step guidance",
    emergency: "Emergency Help",
    emergency_sub: "Quick contact & directions",
    ward: "Find a Specific Ward",
    ward_sub: "Directions & floors",
    doctor: "Doctor Availability & Timing",
    doctor_sub: "OPD hours & duty list",
    footer: "Scan the hospital QR to open this assistant on your phone.",
    input_ph: "Type your message...",
    send: "Send",
    voice: "Voice input",
    // Page-specific suggestions
    caseSuggestions: [
      "How to apply for case paper?",
      "Where to get patient case paper?",
      "Do I need documents for case paper?",
      "Case paper fees?",
      "How much time to get case paper?"
    ],
    emergencySuggestions: [
      "Where is the emergency ward?",
      "Ambulance number please",
      "Doctor on duty now?",
      "Help! patient is unconscious"
    ],
    wardSuggestions: [
      "Where is orthopedic ward?",
      "Where is ICU?",
      "Where is maternity ward?",
      "Where is pediatric ward?"
    ],
    doctorSuggestions: [
      "Is Dr. Sharma available today?",
      "Orthopedic doctor timing?",
      "Pediatrician available now?",
      "ENT doctor OPD timing?",
      "When is Dr. Patil available?"
    ]
  },
  mr: {
    title: "रुग्णालय सहाय्यक",
    language: "भाषा",
    headline: "नमस्कार!",
    tagline: "कृपया खालीलपैकी पर्याय निवडा.",
    case: "केस पेपर कसा मिळवायचा?",
    case_sub: "पायरी-पायरी मार्गदर्शन",
    emergency: "आपत्कालीन मदत",
    emergency_sub: "त्वरित संपर्क आणि दिशा",
    ward: "विशिष्ट वार्ड शोधा",
    ward_sub: "दिशा व मजले",
    doctor: "डॉक्टर उपलब्धता व वेळ",
    doctor_sub: "OPD वेळ व ड्युटी लिस्ट",
    footer: "हा सहाय्यक मोबाईलमध्ये उघडण्यासाठी QR स्कॅन करा.",
    input_ph: "तुमचा संदेश टाका...",
    send: "पाठवा",
    voice: "आवाज इनपुट",
    caseSuggestions: [
      "केस पेपर कसा मिळवायचा?",
      "केस पेपर कुठे मिळेल?",
      "केस पेपरसाठी कोणते कागद लागतात?",
      "केस पेपर फी किती?",
      "केस पेपर मिळायला किती वेळ?"
    ],
    emergencySuggestions: [
      "आपत्कालीन वार्ड कुठे आहे?",
      "ॲम्ब्युलन्स क्रमांक द्या",
      "सध्या ड्युटीवर कोण डॉक्टर?",
      "मदत! पेशंट बेशुद्ध आहे"
    ],
    wardSuggestions: [
      "ऑर्थोपेडिक वार्ड कुठे आहे?",
      "ICU कुठे आहे?",
      "मॅटर्निटी वार्ड कुठे आहे?",
      "पेडियाट्रिक वार्ड कुठे आहे?"
    ],
    doctorSuggestions: [
      "डॉ. शर्मा आज उपलब्ध आहेत का?",
      "ऑर्थोपेडिक डॉक्टर वेळ?",
      "पेडियाट्रिशन आत्ता उपलब्ध?",
      "ENT डॉक्टर OPD वेळ?",
      "डॉ. पाटील केव्हा येतात?"
    ]
  }
};

let currentLang = localStorage.getItem('lang') || 'mr';

function changeLanguage(lang){
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyLang();
}

function applyLang(){
  const t = langData[currentLang];
  // Common header/home text
  const map = {
    t_title: t.title,
    t_langlabel: t.language,
    t_headline: t.headline,
    t_tagline: t.tagline,
    t_case: t.case,
    t_case_sub: t.case_sub,
    t_emergency: t.emergency,
    t_emergency_sub: t.emergency_sub,
    t_ward: t.ward,
    t_ward_sub: t.ward_sub,
    t_doctor: t.doctor,
    t_doctor_sub: t.doctor_sub,
    t_footer: t.footer,
    t_page_title: document.body.dataset.page === 'case' ? (currentLang==='mr'? 'केस पेपर सहाय्यक':'Case Paper Assistant')
                 : document.body.dataset.page === 'emergency' ? (currentLang==='mr'?'आपत्कालीन सहाय्यक':'Emergency Assistant')
                 : document.body.dataset.page === 'ward' ? (currentLang==='mr'?'वार्ड सहाय्यक':'Ward Assistant')
                 : document.body.dataset.page === 'doctor' ? (currentLang==='mr'?'डॉक्टर सहाय्यक':'Doctor Assistant')
                 : undefined
  };
  Object.entries(map).forEach(([id,val])=>{
    if(val!==undefined){
      const el = document.getElementById(id);
      if(el) el.innerText = val;
    }
  });

  // input placeholders
  const input = document.getElementById('userInput');
  if(input) input.placeholder = t.input_ph;
  const sendBtn = document.getElementById('sendBtn');
  if(sendBtn) sendBtn.innerText = t.send;
  const micBtn = document.getElementById('micBtn');
  if(micBtn) micBtn.title = t.voice;

  // suggestions
  const suggDiv = document.getElementById('suggestions');
  if(suggDiv){
    suggDiv.innerHTML = '';
    const page = document.body.dataset.page;
    let list = [];
    if(page==='case') list = t.caseSuggestions;
    else if(page==='emergency') list = t.emergencySuggestions;
    else if(page==='ward') list = t.wardSuggestions;
    else if(page==='doctor') list = t.doctorSuggestions;
    list.forEach(q=>{
      const b = document.createElement('button');
      b.innerText = q;
      b.onclick = ()=> askQuestion(q);
      suggDiv.appendChild(b);
    });
  }

  // set selector
  const sel = document.getElementById('languageSelect');
  if(sel) sel.value = currentLang;
}

function initPage(){
  currentLang = localStorage.getItem('lang') || 'mr';
  applyLang();
}

// Chat helpers
function addMessage(sender, text){
  const chat = document.getElementById('chatbox');
  if(!chat) return;
  const row = document.createElement('div');
  row.className = 'message ' + sender;
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = sender==='user' ? '🙂' : '🤖';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  row.appendChild(avatar);
  row.appendChild(bubble);
  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;

  if(sender==='bot') speakText(text);
}

function askQuestion(q){
  const input = document.getElementById('userInput');
  input.value = q;
  sendMessage();
}

async function sendMessage(){
  const input = document.getElementById('userInput');
  const text = (input?.value || '').trim();
  if(!text) return;
  addMessage('user', text);
  input.value='';

  try {
    const res = await fetch(DF_ENDPOINT, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ query: text, lang: currentLang, sessionId: 'web-'+Date.now() })
    });
    const data = await res.json();
    addMessage('bot', data.reply || '…');
  } catch(e){
    addMessage('bot', currentLang==='mr' ? '⚠️ सर्व्हरशी संपर्क होत नाही.' : '⚠️ Could not reach the server.');
  }
}

// Voice input using Web Speech API
function startVoiceInput(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ alert(currentLang==='mr'?'तुमच्या ब्राउझरमध्ये व्हॉईस सपोर्ट नाही.':'Your browser does not support voice input.'); return; }
  const rec = new SR();
  rec.lang = currentLang==='mr' ? 'mr-IN' : 'en-US';
  rec.start();
  rec.onresult = (e)=>{
    const text = e.results[0][0].transcript;
    document.getElementById('userInput').value = text;
    sendMessage();
  };
}

// Text-to-Speech
function speakText(text){
  if(!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = currentLang==='mr' ? 'mr-IN' : 'en-US';
  window.speechSynthesis.speak(u);
}
