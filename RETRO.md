# RETRO — owner review required

This is a draft based on the project history visible in this workspace. Confirm every first-person statement, add the missing real example, and choose the self-ratings yourself before submission. Do not submit the bracketed items.

## 1. The hardest bug I hit, and how I found it

**Draft — verify the details:** The clearest bug in the early setup was that the browser returned a 404 for `/analyze` even though the development server was running and a build had completed. At first, it was easy to treat the problem as a server-startup failure. I checked the terminal output and saw the server had started, so restarting it would not explain why this one route failed. I then compared the browser path with the Next.js App Router directory name and found that the route folder's uppercase spelling did not match the lowercase path on the case-sensitive deployment environment. Changing the folder to the lowercase route name resolved the mismatch. The lesson was to inspect the exact route path and filesystem spelling before changing server settings. The assignment also showed a larger product-level failure: code can compile and a deployment can be green while the app still misses the brief. I should verify both the technical path and the user's requested workflow. **Owner: confirm the exact folder change and say what you suspected/tried if this recollection is incomplete.**

## 2. A decision I reversed

**Draft:** I initially followed an earlier interpretation that pulled the product toward AI-software subscription auditing: seats, plans, and renewals. Once I checked the provided Credex PDF directly, I saw that this assignment is for an LLM API Cost Optimizer. I changed the scope back to request volume, input/output tokens, model pricing, and workload savings. That reversal also meant removing subscription-audit language from the public story and docs rather than trying to connect two unrelated products. I learned that the assignment's exact PDF and deliverables must be the source of truth before I choose an architecture or design a landing page. A prior implementation can look polished and still be the wrong answer. In this current pass I kept the math deterministic, treated the LLM only as an optional intake helper, and began adding task-tier filtering and ordered savings levers. The reversal cost time, but it made the product more coherent with the problem the brief actually describes.

## 3. How the intake prompt evolved

**Not complete:** I do not have a verified record of a real workload description that broke an earlier intake prompt, or of a prompt fix tested with a workload owner. Do not invent one. After the real API intake is configured, record one actual description that produced a bad or incomplete extraction, explain the schema/prompt change, and paste a redacted version here. If no such failure occurs, run a deliberate test case and label it as a test, not a customer conversation.

## 4. How I used AI coding tools

**Draft — verify tool names and your own contribution:** I used ChatGPT/Codex to inspect the code, compare the app with the assignment, propose implementation changes, and edit code and documentation. I used provider documentation and benchmark pages to link the model catalogue to public evidence. I did not trust generated text for price math, quality fit, or API credentials: the cost engine remains deterministic, model output is validated against a local schema, and the UI labels inferred values so the user can review them. One mistake I did not trust was the earlier assumption that the project was a subscription audit. I reopened the actual PDF, checked the project title and required features, and found the mismatch. I then redirected the work to the LLM workload calculator. The optional intake must still be tested with a real OpenAI key, because the current checks validate its JSON shape but do not prove that the live provider returns a useful result. **Owner: add the exact AI tools used, one concrete code suggestion you accepted/rejected, and your personal contribution.**

## 5. Self-rating — owner must complete

Choose an honest score from 1 to 10 and one sentence of evidence for each. Do not submit these placeholders.

- Discipline: [score] — [reason]
- Code quality: [score] — [reason]
- Design sense: [score] — [reason]
- Problem-solving: [score] — [reason]
- Product thinking: [score] — [reason]
