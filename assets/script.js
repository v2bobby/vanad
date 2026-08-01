// Nav scroll state
const nav = document.querySelector('.nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });
}

// ---- Interactive demo (homepage) ----
const DEMO = {
  "pricing": {
    query: "What did we decide about pricing in March vs. what the competitor analysis said in June?",
    text: "In March, the team set pricing at $49/mo based on cost-plus modeling (Pricing Strategy v3, Mar 14). The June competitor analysis (Competitor Deep-Dive, Jun 3) found direct competitors averaging $39/mo with comparable feature parity.",
    conflict: "CONFLICT DETECTED — pricing assumption and competitive reality diverge by roughly 26%.",
    sources: ["Pricing Strategy v3", "Competitor Deep-Dive"],
    graph: [["Pricing Strategy v3","Mar 2024"],["Competitor Deep-Dive","Jun 2024"],["Cost Model","Feb 2024"]]
  },
  "churn": {
    query: "Find all mentions of \u2018customer churn\u2019 and connect them to retention experiments.",
    text: "Churn is discussed across 6 sources between Jan and May. Two retention experiments (Onboarding Redesign, Apr; Win-back Email Series, May) were run in direct response to churn signals first raised in a January support-ticket review.",
    conflict: null,
    sources: ["Support Ticket Review", "Onboarding Redesign Notes"],
    graph: [["Support Tickets","Jan 2024"],["Onboarding Redesign","Apr 2024"],["Win-back Emails","May 2024"]]
  },
  "forecast": {
    query: "What assumptions in the Q1 forecast were contradicted later?",
    text: "The Q1 forecast assumed a 12% month-over-month growth rate. Actuals logged in the April board update came in at 7%, and the May retro attributes the gap to a slower-than-planned enterprise sales cycle.",
    conflict: "CONFLICT DETECTED — forecast growth assumption overstated actuals by 5 points.",
    sources: ["Q1 Forecast", "April Board Update"],
    graph: [["Q1 Forecast","Jan 2024"],["Board Update","Apr 2024"],["Sales Retro","May 2024"]]
  },
  "gtm": {
    query: "Summarize the evolution of our go-to-market strategy.",
    text: "GTM shifted from a broad self-serve motion (Jan) to a hybrid self-serve + sales-assisted model for Team plans (Mar), after usage data showed larger accounts converting more often through direct outreach.",
    conflict: null,
    sources: ["GTM Plan v1", "GTM Plan v2"],
    graph: [["GTM v1","Jan 2024"],["Usage Data Review","Feb 2024"],["GTM v2","Mar 2024"]]
  },
  "roadmap": {
    query: "Show me conflicts between the user research and the product roadmap.",
    text: "User research (Feb) ranked collaboration features as the top requested capability. The Q2 roadmap (Mar) prioritized the API instead, based on a smaller sample of enterprise interviews conducted the same month.",
    conflict: "CONFLICT DETECTED — roadmap priority does not match the larger research sample.",
    sources: ["User Research Report", "Q2 Roadmap"],
    graph: [["User Research","Feb 2024"],["Q2 Roadmap","Mar 2024"],["Enterprise Interviews","Mar 2024"]]
  }
};

function runDemoQuery(key) {
  const data = DEMO[key];
  if (!data) return;

  document.querySelectorAll('.preset-chip').forEach(c => c.classList.toggle('active', c.dataset.key === key));

  const input = document.getElementById('demoInput');
  const answerCard = document.getElementById('answerCard');
  const answerText = document.getElementById('answerText');
  const conflictBanner = document.getElementById('conflictBanner');
  const answerActions = document.getElementById('answerActions');
  const graphPanel = document.getElementById('graphNodes');

  if (input) input.value = data.query;
  answerCard.classList.remove('show');
  conflictBanner.classList.remove('show');
  answerActions.classList.remove('show');
  answerText.innerHTML = '<span class="cursor"></span>';

  void answerCard.offsetWidth; // reflow
  answerCard.classList.add('show');

  let i = 0;
  const full = data.text;
  clearInterval(window.__vanadTyper);
  window.__vanadTyper = setInterval(() => {
    i += 3;
    answerText.innerHTML = full.slice(0, i) + '<span class="cursor"></span>';
    if (i >= full.length) {
      clearInterval(window.__vanadTyper);
      answerText.innerHTML = full;
      if (data.conflict) {
        conflictBanner.querySelector('span').textContent = data.conflict;
        conflictBanner.classList.add('show');
      }
      const srcBtns = data.sources.map(s => `<button class="mini-btn">View source: ${s}</button>`).join('');
      answerActions.innerHTML = srcBtns + `<button class="mini-btn accent">Add to Insight Board</button>`;
      answerActions.classList.add('show');
    }
  }, 12);

  renderGraph(data.graph);
}

function renderGraph(nodes) {
  const g = document.getElementById('graphNodes');
  if (!g) return;
  const positions = [[70,90],[280,40],[280,140]];
  let svg = '';
  // connections from node 0 to 1 and 2
  svg += `<line x1="${positions[0][0]+55}" y1="${positions[0][1]}" x2="${positions[1][0]}" y2="${positions[1][1]}" stroke="#2a2a35" stroke-width="1.5"/>`;
  svg += `<line x1="${positions[0][0]+55}" y1="${positions[0][1]}" x2="${positions[2][0]}" y2="${positions[2][1]}" stroke="#2a2a35" stroke-width="1.5"/>`;
  nodes.forEach((n, idx) => {
    const [x,y] = positions[idx];
    const color = idx === 0 ? '#00d4aa' : '#6366f1';
    svg += `<g>
      <rect x="${x-55}" y="${y-16}" width="110" height="32" rx="6" fill="#1e1e26" stroke="${color}" stroke-width="1.2"/>
      <text x="${x}" y="${y-2}" text-anchor="middle" class="graph-node-label" fill="#f0f0f5" font-size="10.5" font-weight="600">${n[0]}</text>
      <text x="${x}" y="${y+11}" text-anchor="middle" class="graph-node-label" font-size="9">${n[1]}</text>
    </g>`;
  });
  g.innerHTML = svg;
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => runDemoQuery(chip.dataset.key));
  });
  if (document.getElementById('answerCard')) {
    runDemoQuery('pricing');
  }
});
