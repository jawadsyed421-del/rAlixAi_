import { mountHologram } from './hologram.js';

const hero = document.querySelector('#hero');
const form = hero.querySelector('#assistant-form');
const input = hero.querySelector('#assistant-question');
const status = hero.querySelector('#assistant-status');
const answer = hero.querySelector('#assistant-answer');
const mic = hero.querySelector('#assistant-mic');
const stop = hero.querySelector('#assistant-stop');
const start = hero.querySelector('#assistant-start');
const synthesis = window.speechSynthesis;
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const welcome = 'Hi! Welcome to the rAlix website. I’m rAlix. Ask me about our studio, services, or work.';

mountHologram(hero.querySelector('.assistant__sphere'), hero);

const topics = [
  [/\b(investors?|backers?|founders?|owners?|rahil|manji|ali|hemani|funding|invest)\b/, 'rAlix AI is backed by Rahil Manji and Ali Mehdi Hemani. You can learn more about them in the About section.'],
  [/\b(price|pricing|cost|quote|budget|timeline|how long)\b/, 'We start with a 30-minute call about what you need. Once we understand the scope, we share a plan, a timeline, and a fixed price.'],
  [/\b(contact|call|book|reach|hire|start|consultation|email)\b/, 'Use Book a call or send us a brief from the Contact section. Tell us what is slow, manual, or broken so we can discuss what to build.'],
  [/\b(examples?|case stud(?:y|ies)|portfolio|projects?|past work|your work|you (?:built|done))\b/, 'Our Work section shows three examples: a support agent that answers tickets from a knowledge base, a workflow that routes leads into a CRM, and a website with built-in AI search.'],
  [/\b(process|how do you work|how does it work|how you work)\b/, 'We start with a call, map your data and tools, then build with weekly demos. After launch, we monitor the system and hand it over or keep improving it with you.'],
  [/\b(services?|offer|what (?:work )?(?:do|can|could) you (?:do|build|provide|make)|build for|help me)\b/, 'We build AI agents for support, sales, operations, and research. We also automate workflows and build websites and custom apps that can connect to the tools you already use.'],
  [/\b(agents?|chatbots?|support|rag)\b/, 'We build AI agents for support, sales, operations, and research. They can work from your own knowledge base and hand off to people when needed.'],
  [/\b(workflows?|automate|automation|integrations?|crm|leads?)\b/, 'We automate work that moves across tools, like enriching leads, scoring them, and routing them into a CRM.'],
  [/\b(websites?|web design|sites?)\b/, 'We build websites and can add features like AI search grounded in the pages on your site.'],
  [/\b(apps?|dashboards?|portals?|software)\b/, 'We build custom apps and internal tools for teams. We start by mapping the people, data, and workflows the app needs to support.'],
  [/\b(who|about|company|studio|ralix|introduce|hello|hi|hey)\b/, 'I’m rAlix, the voice assistant for rAlix AI. We’re an AI and automation studio that builds agents, workflows, websites, and apps.'],
];

let recognition;
let utterance;

function setStatus(message, state = 'ready') {
  hero.dataset.assistantState = state;
  status.textContent = message;
  stop.hidden = !utterance;
}

function clearSpeech() {
  utterance = undefined;
}

function cancelSpeech() {
  if (!utterance) return;
  clearSpeech();
  synthesis.cancel();
}

function cancelListening() {
  if (recognition) {
    const session = recognition;
    recognition = undefined;
    mic.textContent = 'Use mic';
    session.abort();
  }
}

function respond(question) {
  question = question.trim();
  if (!question) return;
  cancelListening();
  cancelSpeech();
  input.value = question;
  const normalized = question.toLowerCase();
  const topic = topics.find(([pattern]) => pattern.test(normalized));
  const reply = topic?.[1] || 'I can answer questions about rAlix AI, our services, examples, investors, and how to start a project. For other questions, use Book a call.';
  speak(reply);
}

function speak(reply, onComplete) {
  answer.textContent = reply;
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    setStatus('Answer ready');
    onComplete?.();
    return;
  }

  const speech = new SpeechSynthesisUtterance(reply.replaceAll('rAlix', 'Ralix'));
  speech.lang = 'en';
  speech.rate = .97;
  utterance = speech;
  setStatus('Answer ready');
  speech.onstart = () => {
    if (utterance === speech) setStatus('Speaking', 'speaking');
  };
  speech.onend = speech.onerror = (event) => {
    if (utterance !== speech) return;
    clearSpeech();
    setStatus(event.type === 'error' ? 'Answer ready · Voice unavailable' : 'Ready');
    onComplete?.();
  };
  synthesis.speak(speech);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  respond(input.value);
});
hero.querySelectorAll('[data-question]').forEach((button) => {
  button.addEventListener('click', () => respond(button.dataset.question));
});
start.hidden = false;
start.addEventListener('click', () => {
  cancelListening();
  cancelSpeech();
  speak(welcome);
});
stop.addEventListener('click', () => {
  cancelSpeech();
  setStatus('Voice stopped');
  input.focus();
});

if (Recognition) {
  mic.hidden = false;
  mic.addEventListener('click', () => {
    if (recognition) {
      cancelListening();
      setStatus('Ready');
      return;
    }
    cancelSpeech();
    speak(welcome + ' I’ll listen after this greeting.', listen);
  });
}

function listen() {
  const session = new Recognition();
  session.lang = 'en-US';
  recognition = session;
  mic.textContent = 'Cancel mic';
  setStatus('Opening microphone');

  function finish(message) {
    if (recognition !== session) return;
    recognition = undefined;
    mic.textContent = 'Use mic';
    setStatus(message);
  }

  session.onstart = () => {
    if (recognition === session) setStatus('Listening', 'listening');
  };
  session.onresult = (event) => {
    if (recognition !== session) return;
    const question = event.results[event.resultIndex][0].transcript.trim();
    finish('Ready');
    respond(question);
  };
  session.onerror = (event) => finish(event.error === 'not-allowed'
    ? 'Microphone access is blocked. Type your question.'
    : 'Microphone unavailable. Type your question.');
  session.onend = () => finish('No question heard. Try again or type it.');
  try {
    session.start();
  } catch {
    finish('Microphone unavailable. Type your question.');
  }
}
