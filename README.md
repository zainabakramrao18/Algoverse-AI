# AlgoVerse AI
MATH 461 competition preview for Zainab Akram, CASPAM, BZU Multan.

Use Node 24 and run `npm ci`, `npm test`, then `npm run dev`. Build with `npm run build`. Open dist/index.html directly or serve dist on static hosting. Guest mode needs no setup. Account sync uses the Supabase project and public key in account.js. Vercel settings are Vite, repository root, dist.

## Demo and checklist
- Home and Galaxy use Three.js vectors, Euler rotations and Canvas projection. Hover, drag, shift-wheel to zoom or choose a numbered lesson via search. Home is decorative. Galaxy edges show selected conceptual relationships.
- Academy has 21 short topics and numeric quizzes. See lessons.js for the inventory. The quiz record and display name use localStorage in this browser. Guest use is open.
- Try slope fitting in Linear Regression, move the query in kNN, change k in k-Means. Other topics illustrate a single equation, not full model training.
- In Loss Landscape click the mesh to initialize, play, scrub, rotate, compare with gradient descent. Five objectives and five optimizers. SGD uses synthetic uniform gradient noise. Trajectories stop at the first step outside the mesh.
- Project Studio compares linear and nearest-neighbor regression with a mean baseline. Use simulated energy data or CSV, examine validation-selected k, test RMSE and export a text report. Exclude sensitive data and avoid leakage. Browser processing only.
- See Competition Showcase for rubric links. npm test checks gradients against centered differences, optimizer convergence on a bowl and a known line.

## Remaining work
Full syllabus and long-form derivations, additional algorithm animations and 3D scenes, Python runtime, advanced projects, tutor, research, full assessments, Google provider activation and end-to-end account testing, admin and full accessibility/performance audits are pending. Guest progress stays on the device. Do not treat check-in as authentication. No third-party imagery is shipped.

## Accounts
The migration under supabase/migrations is applied to AlgoVerse AI. Google OAuth requires the Google provider in Supabase with callback https://bazluhugdrklyrlkrkbz.supabase.co/auth/v1/callback and the production origin in Supabase URL settings. Never place OAuth secrets or service role keys in the frontend. The signed-in student profile uses Google identity and records passed lesson IDs, separate from guest progress. Self-reported quiz completion is for study only.
