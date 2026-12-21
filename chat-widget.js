/*!
 * Filing Experts India chat widget
 * Add before </body>:
 *   <script src="/chat-widget.js" defer></script>
 *
 * Optional settings on the script tag:
 *   data-color="#0F5C4D"      main brand colour
 *   data-endpoint="/.netlify/functions/chat"
 */
(function () {
  "use strict";
  if (window.__feiChatLoaded) return;
  window.__feiChatLoaded = true;

  var script = document.currentScript;
  var color = (script && script.dataset.color) || "#0F5C4D";
  var endpoint = (script && script.dataset.endpoint) || "/.netlify/functions/chat";
  var STORE_KEY = "fei-chat-v1";

  var WELCOME =
    "Hi, I'm the Filing Experts India assistant. Ask me about GST, income tax returns, company registration or labour law compliance, and I can pass your details to our team.";
  var SUGGESTIONS = [
    "I need to file my ITR",
    "GST registration help",
    "Register a company",
    "Talk to the team",
  ];

  var css =
    ".fei-chat,.fei-chat *{box-sizing:border-box}" +
    ".fei-chat{--fei-c:" + color + ";--fei-ink:#1b2321;--fei-paper:#fbfaf6;--fei-line:#dcdad2;" +
    "position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.45;color:var(--fei-ink)}" +
    ".fei-chat button{font:inherit;cursor:pointer}" +
    ".fei-chat :focus-visible{outline:3px solid #f2b84b;outline-offset:2px}" +
    ".fei-launch{display:flex;align-items:center;gap:10px;background:var(--fei-c);color:#fff;border:0;border-radius:999px;padding:13px 20px 13px 16px;font-weight:600;box-shadow:0 6px 24px rgba(15,40,34,.28)}" +
    ".fei-launch svg{width:22px;height:22px;flex:none}" +
    ".fei-panel{position:absolute;right:0;bottom:66px;width:376px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:var(--fei-paper);border:1px solid var(--fei-line);border-radius:14px;box-shadow:0 18px 50px rgba(15,40,34,.25);display:none;flex-direction:column;overflow:hidden}" +
    ".fei-chat.is-open .fei-panel{display:flex;animation:fei-in .18s ease-out}" +
    ".fei-chat.is-open .fei-launch .fei-launch-label{display:none}" +
    "@keyframes fei-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}" +
    ".fei-head{background:var(--fei-c);color:#fff;padding:14px 16px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}" +
    ".fei-head strong{display:block;font-size:16px}" +
    ".fei-head span{font-size:13px;opacity:.85}" +
    ".fei-close{background:transparent;border:0;color:#fff;font-size:24px;line-height:1;padding:2px 6px;border-radius:6px}" +
    ".fei-close:hover{background:rgba(255,255,255,.15)}" +
    ".fei-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}" +
    ".fei-msg{max-width:86%;padding:10px 13px;border-radius:12px;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}" +
    ".fei-msg.bot{align-self:flex-start;background:#fff;border:1px solid var(--fei-line);border-bottom-left-radius:3px}" +
    ".fei-msg.user{align-self:flex-end;background:var(--fei-c);color:#fff;border-bottom-right-radius:3px}" +
    ".fei-msg.err{align-self:flex-start;background:#fdf0ee;border:1px solid #e9b8b0;color:#7a2418}" +
    ".fei-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}" +
    ".fei-chip{background:#fff;border:1px solid var(--fei-c);color:var(--fei-c);border-radius:999px;padding:6px 12px;font-size:14px}" +
    ".fei-chip:hover{background:var(--fei-c);color:#fff}" +
    ".fei-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid var(--fei-line);border-radius:12px;border-bottom-left-radius:3px}" +
    ".fei-typing i{width:6px;height:6px;border-radius:50%;background:#8a9490;animation:fei-b 1s infinite ease-in-out}" +
    ".fei-typing i:nth-child(2){animation-delay:.15s}.fei-typing i:nth-child(3){animation-delay:.3s}" +
    "@keyframes fei-b{0%,80%,100%{opacity:.3}40%{opacity:1}}" +
    ".fei-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--fei-line);background:#fff}" +
    ".fei-input{flex:1;resize:none;border:1px solid var(--fei-line);border-radius:10px;padding:9px 11px;font:inherit;max-height:96px;background:var(--fei-paper);color:var(--fei-ink)}" +
    ".fei-send{background:var(--fei-c);color:#fff;border:0;border-radius:10px;padding:0 16px;font-weight:600}" +
    ".fei-send:disabled{opacity:.5;cursor:not-allowed}" +
    ".fei-note{font-size:12px;color:#5d6764;padding:0 14px 10px;background:#fff}" +
    "@media (max-width:480px){.fei-chat{right:12px;bottom:12px}.fei-chat.is-open{right:0;bottom:0}" +
    ".fei-chat.is-open .fei-launch{display:none}" +
    ".fei-panel{position:fixed;inset:0;width:100%;max-width:none;height:100%;max-height:none;border-radius:0;border:0}}" +
    "@media (prefers-reduced-motion:reduce){.fei-chat *{animation:none!important}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.className = "fei-chat";
  root.innerHTML =
    '<div class="fei-panel" id="fei-panel" role="dialog" aria-label="Chat with Filing Experts India">' +
    '<div class="fei-head"><div><strong>Filing Experts India</strong><span>Ask us about tax and compliance</span></div>' +
    '<button type="button" class="fei-close" aria-label="Close chat">&times;</button></div>' +
    '<div class="fei-log" role="log" aria-live="polite"></div>' +
    '<form class="fei-form"><textarea class="fei-input" rows="1" placeholder="Type your question" aria-label="Your message" maxlength="1500"></textarea>' +
    '<button type="submit" class="fei-send">Send</button></form>' +
    '<div class="fei-note">Please don\'t share PAN, Aadhaar or bank details here.</div>' +
    "</div>" +
    '<button type="button" class="fei-launch" aria-expanded="false" aria-controls="fei-panel">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>' +
    '<span class="fei-launch-label">Chat with us</span></button>';
  document.body.appendChild(root);

  var launch = root.querySelector(".fei-launch");
  var closeBtn = root.querySelector(".fei-close");
  var log = root.querySelector(".fei-log");
  var form = root.querySelector(".fei-form");
  var input = root.querySelector(".fei-input");
  var sendBtn = root.querySelector(".fei-send");

  var history = [];
  var busy = false;

  // Restore this tab's conversation (sessionStorage can be blocked, so guard it).
  try {
    var saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(saved)) history = saved;
  } catch (e) {}

  function persist() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-20)));
    } catch (e) {}
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function addMsg(text, kind) {
    var el = document.createElement("div");
    el.className = "fei-msg " + kind;
    el.textContent = text;
    log.appendChild(el);
    scrollDown();
    return el;
  }

  function showSuggestions() {
    var wrap = document.createElement("div");
    wrap.className = "fei-chips";
    SUGGESTIONS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fei-chip";
      b.textContent = s;
      b.addEventListener("click", function () {
        wrap.remove();
        send(s);
      });
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
  }

  function renderInitial() {
    addMsg(WELCOME, "bot");
    if (!history.length) {
      showSuggestions();
    } else {
      history.forEach(function (m) {
        addMsg(m.content, m.role === "user" ? "user" : "bot");
      });
    }
  }

  function setBusy(v) {
    busy = v;
    sendBtn.disabled = v;
  }

  function typing(on) {
    var existing = log.querySelector(".fei-typing");
    if (existing) existing.remove();
    if (on) {
      var t = document.createElement("div");
      t.className = "fei-typing";
      t.setAttribute("aria-label", "Assistant is typing");
      t.innerHTML = "<i></i><i></i><i></i>";
      log.appendChild(t);
      scrollDown();
    }
  }

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    var chips = log.querySelector(".fei-chips");
    if (chips) chips.remove();

    addMsg(text, "user");
    history.push({ role: "user", content: text });
    persist();
    input.value = "";
    autosize();
    setBusy(true);
    typing(true);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.error || "Request failed");
          return data;
        });
      })
      .then(function (data) {
        typing(false);
        history.push({ role: "assistant", content: data.reply });
        persist();
        addMsg(data.reply, "bot");
      })
      .catch(function (err) {
        typing(false);
        // Drop the unanswered user turn so a retry doesn't send two in a row.
        history.pop();
        persist();
        addMsg(
          (err && err.message) || "Something went wrong. Please try again in a moment.",
          "err"
        );
      })
      .then(function () {
        setBusy(false);
        input.focus();
      });
  }

  function autosize() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 96) + "px";
  }

  function open() {
    root.classList.add("is-open");
    launch.setAttribute("aria-expanded", "true");
    input.focus();
  }

  function close() {
    root.classList.remove("is-open");
    launch.setAttribute("aria-expanded", "false");
    launch.focus();
  }

  launch.addEventListener("click", function () {
    root.classList.contains("is-open") ? close() : open();
  });
  closeBtn.addEventListener("click", close);
  root.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("is-open")) close();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    send(input.value);
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input.value);
    }
  });
  input.addEventListener("input", autosize);

  renderInitial();
})();
