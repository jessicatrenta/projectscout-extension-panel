// ProjectScout - Popup Script
// Minimal Clean UI Version

// Configuration
const WEBHOOK_URL = "http://localhost:5678/webhook/projectscouttaskmanager";

// Initialize
document.addEventListener("DOMContentLoaded", initializeApp);

function initializeApp() {
  initializeTheme();
  initializeSession();
  detectAndDisplayRepo();
  attachEventListeners();
  autoResizeTextarea();
}

// ============================================
// THEME MANAGEMENT
// ============================================

function initializeTheme() {
  const savedTheme = localStorage.getItem("projectscout_theme") || "light";
  setTheme(savedTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("projectscout_theme", theme);

  // Update theme toggle icons
  const sunIcon = document.querySelector(".sun-icon");
  const moonIcon = document.querySelector(".moon-icon");

  if (theme === "dark") {
    sunIcon.style.display = "block";
    moonIcon.style.display = "none";
  } else {
    sunIcon.style.display = "none";
    moonIcon.style.display = "block";
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  setTheme(newTheme);
}

// ============================================
// SESSION MANAGEMENT
// ============================================

function initializeSession() {
  let sessionId = localStorage.getItem("projectscout_session_id");
  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem("projectscout_session_id", sessionId);
  }
}

function generateSessionId() {
  return (
    "session_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
  );
}

// ============================================
// REPOSITORY DETECTION
// ============================================

function detectCurrentRepo() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url) {
        const match = tabs[0].url.match(/github\.com\/([^\/]+\/[^\/]+)/);
        resolve(match ? match[1] : null);
      } else {
        resolve(null);
      }
    });
  });
}

async function detectAndDisplayRepo() {
  const repo = await detectCurrentRepo();
  const repoElement = document.getElementById("current-repo");

  if (repo) {
    repoElement.textContent = repo;
  } else {
    repoElement.textContent = "No repository detected";
  }
}

// ============================================
// EVENT LISTENERS
// ============================================

function attachEventListeners() {
  // Theme toggle
  document
    .getElementById("theme-toggle")
    .addEventListener("click", toggleTheme);

  // Send button
  document
    .getElementById("send-button")
    .addEventListener("click", handleSendMessage);

  // Input field - Enter to send
  const inputField = document.getElementById("query-input");
  inputField.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });

  // Quick actions
  document
    .getElementById("quick-actions-header")
    .addEventListener("click", toggleQuickActions);

  document.querySelectorAll(".quick-action-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const query = btn.getAttribute("data-query");
      document.getElementById("query-input").value = query;
      handleSendMessage();
    });
  });

  // Footer buttons
  document.getElementById("clear-chat").addEventListener("click", clearChat);
  document.getElementById("export-chat").addEventListener("click", exportChat);
}

function toggleQuickActions() {
  const grid = document.getElementById("quick-actions-grid");
  const toggle = document.getElementById("quick-actions-toggle");

  grid.classList.toggle("hidden");
  toggle.classList.toggle("collapsed");
}

// ============================================
// AUTO-RESIZE TEXTAREA
// ============================================

function autoResizeTextarea() {
  const textarea = document.getElementById("query-input");

  textarea.addEventListener("input", function () {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 120) + "px";
  });
}

// ============================================
// MESSAGE HANDLING
// ============================================

async function handleSendMessage() {
  const inputField = document.getElementById("query-input");
  const query = inputField.value.trim();

  if (!query) return;

  // Clear input and reset height
  inputField.value = "";
  inputField.style.height = "auto";

  // Hide empty state
  hideEmptyState();

  // Send message
  await sendMessage(query);
}

async function sendMessage(query) {
  const currentRepo = await detectCurrentRepo();
  const sessionId =
    localStorage.getItem("projectscout_session_id") || generateSessionId();

  if (!currentRepo) {
    addMessageToUI(
      "assistant",
      "❌ **Error:** No GitHub repository detected. Please navigate to a GitHub repository page.",
    );
    return;
  }

  // Add user message
  addMessageToUI("user", query);

  // Add loading message
  const loadingMsg = addLoadingMessage();

  // Disable input
  setInputState(false);

  console.log("currenrRepo, ", currentRepo);
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: query,
        // ovveride currentRepo with a fixed one for test purpose 
        repository: 'jessicatrenta/project-scout',
        sessionId: sessionId,
      }),
    });

    // Check response
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Verify content type
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.error("Non-JSON response:", text);
      throw new Error("Invalid response format from server");
    }

    // Parse JSON
    const text = await response.text();
    console.log("=== RAW RESPONSE ===");
    console.log("Status:", response.status);
    console.log("Content-Type:", response.headers.get("content-type"));
    console.log("Response Text:", text);
    console.log("Text Length:", text.length);
    console.log("First 100 chars:", text.substring(0, 100));
    console.log("==================");

    let data;
    try {
      const parsed = JSON.parse(text);

      // Se è un array, prendi il primo elemento
      if (Array.isArray(parsed)) {
        console.log("Response is array, taking first element");
        data = parsed[0];
      } else {
        data = parsed;
      }

      console.log("Parsed data:", data);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      throw new Error("Failed to parse server response");
    }

    // Remove loading
    if (loadingMsg) {
      loadingMsg.remove();
    }

    // Extract message
    const assistantMessage =
      data.output || data.response || data.text || "No response from server";

    // Add assistant message
    addMessageToUI("assistant", assistantMessage);
  } catch (error) {
    console.error("Error:", error);

    // Remove loading
    if (loadingMsg) {
      loadingMsg.remove();
    }

    // Show error
    addMessageToUI(
      "assistant",
      `❌ **Connection Error**\n\n${error.message}\n\nPlease check that:\n- n8n workflow is active\n- Webhook URL is correct\n- Network connection is stable`,
    );
  } finally {
    // Re-enable input
    setInputState(true);
  }
}

function addLoadingMessage() {
  const chatContainer = document.getElementById("chat-container");

  const messageWrapper = document.createElement("div");
  messageWrapper.className = "message assistant loading";

  const messageContent = document.createElement("div");
  messageContent.className = "message-content";
  messageContent.textContent = "Thinking...";

  messageWrapper.appendChild(messageContent);
  chatContainer.appendChild(messageWrapper);

  // Scroll to bottom
  chatContainer.scrollTop = chatContainer.scrollHeight;

  return messageWrapper;
}

function setInputState(enabled) {
  const inputField = document.getElementById("query-input");
  const sendButton = document.getElementById("send-button");

  inputField.disabled = !enabled;
  sendButton.disabled = !enabled;
}

// ============================================
// UI MANAGEMENT
// ============================================

function hideEmptyState() {
  const emptyState = document.getElementById("empty-state");
  if (emptyState) {
    emptyState.style.display = "none";
  }
}

function addMessageToUI(role, content) {
  hideEmptyState();

  const chatContainer = document.getElementById("chat-container");

  const messageWrapper = document.createElement("div");
  messageWrapper.className = `message ${role}`;

  const messageContent = document.createElement("div");
  messageContent.className = "message-content";
  messageContent.innerHTML = formatMessage(content);

  messageWrapper.appendChild(messageContent);
  chatContainer.appendChild(messageWrapper);

  // Scroll to bottom
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// ============================================
// MESSAGE FORMATTING
// ============================================

function formatMessage(text) {
  if (!text) return "";

  // Convert \n literals to actual newlines
  text = text.replace(/\\n/g, "\n");

  // Escape HTML
  text = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers (### Title)
  text = text.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  text = text.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  text = text.replace(/^# (.+)$/gm, "<h1>$1</h1>");

  // Bold (**text**)
  text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Italic (*text*)
  text = text.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Inline code (`code`)
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Code blocks (```code```)
  text = text.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");

  // Links [text](url)
  text = text.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank">$1</a>',
  );

  // Auto-link URLs
  text = text.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank">$1</a>',
  );

  // Issue tags (#123)
  text = text.replace(/#(\d+)/g, '<span class="issue-tag">#$1</span>');

  // Status badges [OK], [ERROR], [WARNING]
  text = text.replace(/\[OK\]/g, '<span class="badge success">OK</span>');
  text = text.replace(/\[ERROR\]/g, '<span class="badge error">ERROR</span>');
  text = text.replace(
    /\[WARNING\]/g,
    '<span class="badge warning">WARNING</span>',
  );

  // Horizontal rules (---)
  text = text.replace(/^---$/gm, "<hr>");

  // Lists
  // Numbered lists (1. item)
  text = text.replace(/^\d+\.\s+(.+)$/gm, "<li>$1</li>");
  text = text.replace(/(<li>.*<\/li>\n?)+/g, "<ol>$&</ol>");

  // Bullet lists (- item or * item)
  text = text.replace(/^[-*]\s+(.+)$/gm, "<li>$1</li>");
  text = text.replace(/(<li>.*<\/li>\n?)+/g, function (match) {
    if (match.includes("<ol>")) return match;
    return "<ul>" + match + "</ul>";
  });

  // Paragraphs (double newline)
  const paragraphs = text.split("\n\n");
  text = paragraphs
    .map((p) => {
      p = p.trim();
      if (!p) return "";
      if (
        p.startsWith("<h") ||
        p.startsWith("<ul") ||
        p.startsWith("<ol") ||
        p.startsWith("<pre") ||
        p.startsWith("<hr")
      ) {
        return p;
      }
      return "<p>" + p.replace(/\n/g, "<br>") + "</p>";
    })
    .join("\n");

  return text;
}

// ============================================
// CHAT MANAGEMENT
// ============================================

function clearChat() {
  const chatContainer = document.getElementById("chat-container");
  chatContainer.innerHTML = `
    <div class="empty-state" id="empty-state">
      <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        <path d="M8 10h.01M12 10h.01M16 10h.01"/>
      </svg>
      <h3 class="empty-state-title">Welcome to ProjectScout</h3>
      <p class="empty-state-description">
        Ask me anything about this GitHub repository. I can search issues, commits, code, and more.
      </p>
    </div>
  `;

  // Reset session
  const newSessionId = generateSessionId();
  localStorage.setItem("projectscout_session_id", newSessionId);
}

function exportChat() {
  const messages = document.querySelectorAll(".message");
  let exportText = "# ProjectScout Chat Export\n\n";
  exportText += `Repository: ${
    document.getElementById("current-repo").textContent
  }\n`;
  exportText += `Date: ${new Date().toLocaleString()}\n\n`;
  exportText += "---\n\n";

  messages.forEach((msg, index) => {
    const role = msg.classList.contains("user") ? "You" : "ProjectScout";
    const content = msg.querySelector(".message-content").textContent;
    exportText += `## ${role}\n\n${content}\n\n---\n\n`;
  });

  // Download as file
  const blob = new Blob([exportText], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `projectscout-chat-${Date.now()}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
