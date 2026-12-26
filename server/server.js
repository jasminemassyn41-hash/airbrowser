
import express from "express";
import { Browserbase } from "@browserbasehq/sdk";
import { chromium } from "playwright-core";

const app = express();

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

const bb = new Browserbase({
  apiKey: process.env.BROWSERBASE_API_KEY
});

app.get("/", (req, res) => {
  res.send("AirBrowser server is running!");
});

app.post("/session", async (req, res) => {
  let browser;

  try {
    let url = req.body.url || "https://www.google.com";

    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }

    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid website address");
    }

    const session = await bb.sessions.create({
      region: "ap-southeast-1"
    });

    browser = await chromium.connectOverCDP(session.connectUrl);

    const page = browser.contexts()[0].pages()[0];

    await page.goto(parsed.href, {
      waitUntil: "domcontentloaded"
    });

    const debug = await bb.sessions.debug(session.id);

    res.json({
      status: "success",
      sessionId: session.id,
      liveViewUrl: debug.debuggerUrl
    });

  } catch (error) {
    console.error("AirBrowser error:", error);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("AirBrowser server started");
});
