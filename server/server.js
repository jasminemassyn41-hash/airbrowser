
import express from "express";
import { Browserbase } from "@browserbasehq/sdk";
import { chromium } from "playwright-core";

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");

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
  try {
    const session = await bb.sessions.create({
      region: "ap-southeast-1"
    });

    const browser = await chromium.connectOverCDP(
      session.connectUrl
    );

    const page = browser.contexts()[0].pages()[0];

    let url = req.body.url || "https://www.google.com";

if (!/^https?:\/\//i.test(url)) {
  url = "https://" + url;
}

const parsedUrl = new URL(url);

if (!["http:", "https:"].includes(parsedUrl.protocol)) {
  throw new Error("Invalid website address");
}

await page.goto(parsedUrl.href);

    const debug = await bb.sessions.debug(session.id);

    res.json({
      status: "success",
      sessionId: session.id,
      liveViewUrl: debug.debuggerFullscreenUrl
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      status: "error",
      message: "Could not start browser session"
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("AirBrowser server started");
});
