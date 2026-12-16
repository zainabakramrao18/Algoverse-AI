import assert from "node:assert/strict";
import tutor from "./api/tutor.js";
const req = {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: { question: "Test" },
};
const res = {
  setHeader() {},
  status(n) {
    this.code = n;
    return this;
  },
  json(x) {
    return x;
  },
};
await tutor(req, res);
assert.equal(res.code, 400);
req.body.cloudConsent = true;
req.body.history = [];
await tutor(req, res);
assert.equal(res.code, 400);
delete req.body.history;
req.headers["sec-fetch-site"] = "cross-site";
await tutor(req, res);
assert.equal(res.code, 403);
