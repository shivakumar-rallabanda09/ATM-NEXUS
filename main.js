
const { app, BrowserWindow, utilityProcess } = require("electron");
const path = require("path");
const http = require("http");

let mainWindow = null;
let backendProcess = null;
let isQuitting = false;

const API_HOST = "127.0.0.1";
const API_PORT = 5001;

function checkBackend() {
  return new Promise((resolve) => {
    const request = http.get(
      {
        hostname: API_HOST,
        port: API_PORT,
        path: "/",
        timeout: 1500
      },
      (response) => {
        response.resume();
        resolve(true);
      }
    );

    request.on("error", () => resolve(false));
    request.on("timeout", () => {
      request.destroy();
      resolve(false);
    });
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startBackend() {
  // Reuse an already-running ATM NEXUS backend.
  if (await checkBackend()) {
    console.log("ATM NEXUS backend is already running.");
    return true;
  }

  const backendDir = app.isPackaged
    ? path.join(process.resourcesPath, "backend")
    : path.join(__dirname, "backend");

  const serverPath = path.join(
    backendDir,
    "src",
    "server.js"
  );

  console.log("Starting ATM NEXUS backend:", serverPath);

  try {
    backendProcess = utilityProcess.fork(
      serverPath,
      [],
      {
        cwd: backendDir,
        env: {
          ...process.env,
          PORT: String(API_PORT)
        },
        serviceName: "ATM NEXUS Backend",
        stdio: "pipe"
      }
    );

    backendProcess.on("error", (error) => {
      console.error("Backend startup error:", error);
    });

    backendProcess.on("exit", (code) => {
      console.log("Backend exited with code:", code);
      backendProcess = null;
    });

    // Wait until the HTTP server is actually responding.
    for (let attempt = 0; attempt < 40; attempt++) {
      if (isQuitting) return false;

      if (await checkBackend()) {
        console.log("ATM NEXUS backend is ready.");
        return true;
      }

      await delay(500);
    }

    console.error(
      "Backend did not become ready within 20 seconds."
    );

    return false;
  } catch (error) {
    console.error("Could not start backend:", error);
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    title: "ATM NEXUS",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "home.html"));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await startBackend();

  if (!isQuitting) {
    createWindow();
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("before-quit", () => {
  isQuitting = true;

  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
