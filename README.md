# rAlix AI

Website for **rAlix AI**, an AI & automation studio with investors Rahil Manji and Ali Mehdi Hemani.
We build agents, workflows, websites and apps.

## Highlights
- **rAlix voice assistant:** visitors can ask about the studio and its work using the microphone, typed questions, or suggested topics. Answers use the site’s information and play through browser speech synthesis when available.
- Sections: Ask (brief prompt), Services, Process, Work, Lab (morphing particle cloud), Investors, Contact.
- Motion via GSAP ScrollTrigger: split-text reveals, tilt cards, magnetic buttons, custom cursor, marquee.
- Plain HTML/CSS/JS with no build step. Libraries load from CDNs.

## Run locally
```bash
node serve.mjs
```
Then open http://localhost:5173. Any static server works, but the page must be served over http (not opened as a file)
because it uses ES modules.

## Structure
```
index.html        page markup
css/style.css     styles
js/main.js        page behaviour + config (contact email, photos)
js/assistant.js   hero questions, speech and animation states
js/particles.js   particle engine (image → 3D point cloud)
assets/           founder photos + cut-out masks (see assets/README.md)
serve.mjs         tiny local static server
```

## To do
- Set the real contact address: `CONTACT_EMAIL` at the top of `js/main.js`.
- Replace the "Selected builds" cards with real case studies.
