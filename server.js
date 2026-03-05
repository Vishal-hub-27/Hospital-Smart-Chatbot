// Node/Express backend for Smart Hospital Assistant
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuid } = require('uuid');

let useDialogflow = false;
let dialogflow, sessionClient, PROJECT_ID;

// Try to init Dialogflow if key exists
const keyPath = path.join(__dirname, 'dialogflow-key.json');
if (fs.existsSync(keyPath)) {
  try{
    dialogflow = require('@google-cloud/dialogflow');
    const key = require('./dialogflow-key.json');
    PROJECT_ID = key.project_id;
    sessionClient = new dialogflow.SessionsClient({
      credentials: { private_key: key.private_key, client_email: key.client_email }
    });
    useDialogflow = true;
    console.log('✅ Dialogflow enabled for project:', PROJECT_ID);
  }catch(err){
    console.warn('⚠️ Dialogflow key found but failed to init. Falling back to local intents.', err.message);
  }
} else {
  console.log('ℹ️ No dialogflow-key.json found. Using local intents.');
}

// Load local intents (fallback)
const intents = JSON.parse(fs.readFileSync(path.join(__dirname,'intents','hospital-intents.json'), 'utf-8'));

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_,res)=> res.json({ok:true}));

app.post('/dialogflow', async (req,res)=>{
  const { query, lang='mr', sessionId } = req.body || {};
  const sid = sessionId || uuid();

  // Use Dialogflow if available
  if(useDialogflow){
    try{
      const sessionPath = sessionClient.projectAgentSessionPath(PROJECT_ID, sid);
      const request = {
        session: sessionPath,
        queryInput: { text: { text: query, languageCode: lang==='mr' ? 'mr' : 'en' } }
      };
      const [response] = await sessionClient.detectIntent(request);
      const result = response.queryResult;
      return res.json({ reply: result.fulfillmentText || '(no reply)' });
    }catch(e){
      console.error('Dialogflow error:', e.message);
      // fall through to local intents
    }
  }

  // Local intents fuzzy match
  const q = (query||'').toLowerCase();
  let best = null, bestScore = 0;

  for(const intent of intents.intents){
    for(const tp of intent.trainingPhrases){
      const phrase = (tp.text||'').toLowerCase();
      if(!phrase) continue;
      // simple score: contains or Jaccard-ish
      let score = 0;
      if(q.includes(phrase)) score = phrase.length;
      else {
        const qa = new Set(q.split(/\W+/).filter(Boolean));
        const pa = new Set(phrase.split(/\W+/).filter(Boolean));
        const inter = new Set([...qa].filter(x=>pa.has(x))).size;
        const union = new Set([...qa, ...pa]).size || 1;
        score = inter/union;
      }
      if(score > bestScore){
        bestScore = score;
        best = intent;
      }
    }
  }

  let reply = intents.defaultResponses[lang] || intents.defaultResponses['en'];
  if(best && best.responses && best.responses[lang]){
    reply = best.responses[lang];
  }
  return res.json({ reply });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`🚀 Server running at http://localhost:${PORT}`));
