# AlgoVerse AI — MATH 461
Zainab Akram · BS Mathematics VII · CASPAM, BZU Multan

## Local development
Node 24, Python 3, npm ci, npm run dev. Run npm test for numerical and content checks. Build with npm run build. Serve dist over HTTP, including its assets directory. Run CHROME=/path/to/chromium python3 browser_test.py after installing Playwright for Python and building. The test starts a loopback server with a fresh guest profile. Hosting uses Vite at repository root and the Vercel production alias https://algoverse-ai-sable.vercel.app/.

## Architecture
The original home, Galaxy and hash URLs remain intact. course.js renders the reading and assessment views from lessons, book, cases and workshop. models.js supplies deterministic computations. studio.js projects geometry and replays states. arena.js supplies the local data inspector and comparison experiments. The Python frame loads Pyodide from jsDelivr on demand. Reference library fragments use external packages in a separate local environment. No server executes student code.

## Accounts
account.js contains the Supabase endpoint and publishable key only. Both migrations in supabase/migrations have been applied. OAuth callback https://bazluhugdrklyrlkrkbz.supabase.co/auth/v1/callback. Never commit private tokens or the Google client secret. Separate local keys isolate guest work and each account. Signed-in users append study activity to study_events and quiz passes to lesson_progress. The latest 1,000 remote events load on sign-in and manual sync. Notes and report snapshots remain in event history. This is a self-study record, not an independently proctored grade. Clear local site data on a shared machine after signing out.

## Presentation
Open #show as a guest. Compare a fitted line with #learn/8/3. Drag a customer center in #learn/15/3 and restart. Switch embeddings in #learn/17/3. Compare decision thresholds at #learn/9/5. Compare held-out scores via #arena and export the energy experiment in #project. See INVENTORY.md for tested scope and gaps.

## Universal ML Training Lab

Open #train. Pyodide 0.27.7 loads in a dedicated browser worker on demand. On Vercel the build mirrors the pinned, SHA-256 checked runtime to /numerics/ and falls back to jsDelivr if unavailable. The optional Titanic sample fetches public Seaborn data. No endpoint receives uploaded training records. Exports can contain private data. Closing the lab stops its worker. Table extraction uses tab session storage. AI viva follow-ups send the displayed course prompt only when requested.

For independent tabular observations use UTF-8 CSV or plain values in sheet1 of XLSX. Dates are not interpreted. Pairwise algorithms have smaller row limits. Use a chronological or grouped evaluation elsewhere for dependent observations. Training fits encoders and imputers in each fold and refits the selected pipeline on development rows only. Macro F1 uses equal weight per class. Bootstrap intervals hold the fitted model fixed. Reusing test results for tuning invalidates the final estimate.

Downloaded pickle files are for trusted local use only in Python 3.12 with scikit-learn 1.6.1. The dictionary includes pipeline, features and version. Provide rows as 2D object arrays with the listed feature order, categories as strings and missing cells as numpy.nan. MDS, hierarchical clustering and DBSCAN describe fitted observations and cannot assign new inputs directly.

Run python lab/test_engine.py with numpy, scipy and scikit-learn installed. Run python lab_browser_test.py with Playwright, a Chromium executable via CHROME and a built dist directory. Browser training requires the runtime assets or access to jsDelivr.
