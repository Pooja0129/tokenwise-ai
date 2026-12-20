# REFLECTION — draft for the project owner to verify

These are editable drafts based on the work visible in the project and conversation. Review every first-person statement for accuracy, add details only you remember, and complete the self-ratings honestly before submission.

## 1. The hardest bug I hit this week

The first visible bug was that the browser returned a 404 for `/analyze` even though the Next.js development server was running. I initially treated the browser error as a server-startup problem, but the terminal showed the app was ready and the production build later completed. I compared the route URL with the App Router folder in VS Code and found the route directory had been created with an uppercase `Analyze` folder while the requested URL used lowercase `/analyze`. Renaming the directory to lowercase made the route match. The useful debugging lesson was to separate “the server is running” from “the requested route exists.” I checked the terminal output and the folder structure instead of repeatedly restarting the server. I also learned that the separate “port 3000 is in use” message meant an earlier server was still active; starting another process only moved it to port 3001 and did not fix a route issue. This is a draft based on the screenshots; add the exact steps and hypotheses you personally remember.

## 2. A decision I reversed mid-week

The project initially moved toward estimating API token costs: provider/model selection, token counts, caching, batch processing, and routing. That looked like a coherent product, and several screens and pricing files were built around it. When the actual assignment brief and the submission form were reviewed, the core problem was different: founders need to audit AI software subscriptions, seats, plans, and renewals. I reversed the product direction instead of trying to stretch token-cost calculations into a subscription audit. This was a significant correction because the earlier prototype did not answer the assignment’s central user question. The change also exposed a process failure: I should have extracted the rubric and deliverable checklist before implementation. AI assistance contributed to the scope error, so I am documenting it rather than pretending the first direction was intentional. The current prototype now focuses on software plan and seat fit; it still needs real user validation and production credentials.

## 3. What I would build in week 2

In week 2, I would first run five to ten interviews with founders, engineering managers, and finance/operations owners at small software companies. I would ask them to walk through the last real renewal decision and compare the app’s recommendations with their own knowledge. I would change the decision rules based on what features, privacy controls, and usage limits they actually need. Then I would complete the production setup: Supabase retention and deletion controls, transactional email delivery, shared rate limiting, and a public deployment with secrets configured only on the server. I would add a vendor-price review workflow so every displayed plan price has an owner and recheck date. Finally, I would instrument completed audits, disputed findings, and consented leads, then decide whether the product has earned expansion into more tool categories. I would not add PDF export or a benchmark feature until the audit logic and lead experience are trusted.

## 4. How I used AI tools

I used ChatGPT/Codex to inspect the project, propose implementation steps, draft code, and organize documentation. I used browser research to check vendor pricing pages and model/provider behavior. I did not treat generated savings estimates as proof that two products are equivalent; the current UI marks alternatives as candidates and asks the user to verify their workflow, privacy, limits, and contract requirements. One specific AI mistake was that the early implementation focused on API-token costs, while the actual assignment asks for AI software subscription and plan auditing. I caught that mismatch by returning to the assignment brief and checking the linked submission form. The code was then redirected. I also need to independently validate prices, database behavior, the email path, and deployment before submitting. This paragraph should be updated with the exact AI tools and your own contribution details.

## 5. Self-rating

**Not complete:** Choose an honest 1–10 score and one sentence for each category after reviewing the finished project. Do not submit placeholder or AI-selected scores.

- Discipline: [your score and reason]
- Code quality: [your score and reason]
- Design sense: [your score and reason]
- Problem solving: [your score and reason]
- Entrepreneurial thinking: [your score and reason]
