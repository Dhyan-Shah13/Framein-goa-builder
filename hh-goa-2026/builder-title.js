// HH Goa 2026 - Builder Class System

const BUILDER_CLASSES = [
  "AI ALCHEMIST",
  "TERMINAL WIZARD",
  "GENESIS BUILDER",
  "WAVEFORM WIZARD",
  "CREATIVE CODER",
  "FULL-STACK BUILDER",
  "SYSTEMS ARCHITECT",
  "API ALCHEMIST",
  "PIXEL ARCHITECT",
  "INFRA ARCHITECT",
  "SHIELD BREAKER",
  "CHAIN COMPILER",
  "VISION FORGER"
];

const ROLE_MAPPINGS = [
  { keywords: ["ai", "ml", "model", "learning", "data science", "llm", "neural", "gpt", "rag"], class: "AI ALCHEMIST" },
  { keywords: ["frontend", "ui", "ux", "client", "pixel", "css", "react"], class: "PIXEL ARCHITECT" },
  { keywords: ["backend", "api", "server", "database", "sql", "node", "python", "go"], class: "API ALCHEMIST" },
  { keywords: ["designer", "graphics", "illustrator", "figma", "product design", "interface"], class: "CREATIVE CODER" },
  { keywords: ["full stack", "fullstack", "full-stack", "generalist", "web dev"], class: "FULL-STACK BUILDER" },
  { keywords: ["robotics", "robot", "motion", "hardware", "embedded", "arduino"], class: "WAVEFORM WIZARD" },
  { keywords: ["devops", "cloud", "infra", "sre", "aws", "docker", "kubernetes", "systems"], class: "SYSTEMS ARCHITECT" },
  { keywords: ["security", "cyber", "pentest", "hacker", "crypto-security", "sec"], class: "SHIELD BREAKER" },
  { keywords: ["web3", "blockchain", "solidity", "rust", "smart contract", "crypto", "evm"], class: "CHAIN COMPILER" },
  { keywords: ["terminal", "cli", "shell", "bash", "linux"], class: "TERMINAL WIZARD" },
  { keywords: ["founder", "pm", "lead", "ceo", "cto", "genesis"], class: "GENESIS BUILDER" }
];

function generateBuilderClass(roleText) {
  if (!roleText || typeof roleText !== "string") {
    return "GENESIS BUILDER";
  }

  const normalized = roleText.toLowerCase().trim();

  for (const mapping of ROLE_MAPPINGS) {
    for (const keyword of mapping.keywords) {
      if (normalized.includes(keyword)) {
        return mapping.class;
      }
    }
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  return BUILDER_CLASSES[hash % BUILDER_CLASSES.length];
}

window.BUILDER_CLASSES = BUILDER_CLASSES;
window.generateBuilderClass = generateBuilderClass;
window.generateBuilderTitle = generateBuilderClass;
