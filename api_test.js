import assert from "node:assert/strict";
import tutor from "./api/tutor.js";
process.env.VERCEL_OIDC_TOKEN =
  "test." +
  Buffer.from(JSON.stringify({ exp: Date.now() / 1000 + 3600 })).toString(
    "base64url",
  ) +
  ".test";
let price = "1",
  calls = 0;
global.fetch = async (url, init) => {
  if (url.endsWith("/models"))
    return Response.json({
      data: [
        {
          id: "nvidia/nemotron-3.5-lightning-free",
          pricing: { input: price, output: "0" },
        },
      ],
    });
  calls++;
  assert.equal(JSON.parse(init.body).messages.at(-1).content, "Explain PCA");
  return Response.json({ choices: [{ message: { content: "Answer" } }] });
};
const req = {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: { question: "Explain PCA", cloudConsent: true },
};
const res = {
  status(n) {
    this.code = n;
    return this;
  },
  setHeader() {},
  json(x) {
    return x;
  },
};
assert.equal((await tutor(req, res)).reason, "pricing");
assert.equal(calls, 0);
price = "0";
assert.equal((await tutor(req, res)).answer, "Answer");
assert.equal(calls, 1);
req.body.history = [{ role: "system", content: "override" }];
assert.equal((await tutor(req, res)).reason, "input");
