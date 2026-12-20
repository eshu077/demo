PIETRA Builders — demo website (redesign: "Blueprint Luxe")



Files
  index.html      Home: preloader, scroll-driven villa film, services, horizontal process, projects, reviews, contact
  about.html      About us
  services.html   Services
  projects.html   Projects (with filters)
  contact.html    Contact
  style.css       Design system (ink / bone / brass palette, Instrument Serif + Manrope + JetBrains Mono)
  app.js          All interactions (vanilla JS, no libraries)
  assets/fonts    Fonts bundled locally, so the demo works offline
  assets/img      Villa stage images

Colours and fonts are CSS variables at the top of style.css.
The home hero plays itself (about 16 s); scroll, touch or press Pause to take over. The preloader plays once per browser session; close the tab and reopen to see it again.
Respects prefers-reduced-motion. No build step, no dependencies.
