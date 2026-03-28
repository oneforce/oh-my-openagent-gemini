/**
 * Keyword detector hook script for Gemini CLI.
 * Detects magic keywords (ultrawork, ralph, autopilot, etc.) in user prompts
 * and injects system reminders to activate the corresponding skill/mode.
 * 
 * Triggered by: BeforeAgent hook
 * Input: GEMINI_AGENT_PROMPT env var
 * Output: System reminder text to stdout
 * 
 * TODO: Phase 2 - Port keyword detection logic from src/hooks/keyword-detector/
 */

const prompt = process.env.GEMINI_AGENT_PROMPT || '';

const KEYWORDS = {
  'ultrawork': 'ultrawork',
  'ulw': 'ultrawork',
  'ralph': 'ralph',
  'autopilot': 'autopilot',
  '/start-work': 'prometheus',
  '/init-deep': 'init-deep',
};

const detected = [];

for (const [keyword, skill] of Object.entries(KEYWORDS)) {
  if (prompt.toLowerCase().includes(keyword.toLowerCase())) {
    detected.push({ keyword, skill });
  }
}

if (detected.length > 0) {
  const reminders = detected.map(({ keyword, skill }) =>
    `[MAGIC KEYWORD: ${keyword}] → Activate skill: ${skill}`
  );
  console.log(`<system-reminder>\n${reminders.join('\n')}\n</system-reminder>`);
}
