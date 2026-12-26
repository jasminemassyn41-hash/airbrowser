
import express from "express";
import { Browserbase } from "@browserbasehq/sdk";
import { chromium } from "playwright-core";

const app = express();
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
    const session = await bb.sessions.create({
      projectId: process.env.BROWSERBASE_PROJECT_ID
    });

    browser = await chromium.connectOverCDP(session.connectUrl);

    const page = browser.contexts()[0].pages()[0];

    await page.goto("https://www.google.com");

    res.json({
      status: "success",
      sessionId: session.id,
      title: await page.title(),
      url: page.url()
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
