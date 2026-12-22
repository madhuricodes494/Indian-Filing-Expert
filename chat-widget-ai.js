/*!
 * Filing Experts India chat widget (menu answers + AI for typed questions)
 * Add before </body>:
 *   <script src="/chat-widget.js" defer></script>
 *
 * Optional: data-color="#0F5C4D" on the script tag changes the brand colour.
 */
(function () {
  "use strict";
  if (window.__feiChatLoaded) return;
  window.__feiChatLoaded = true;

  // ------------------------------------------------------------------
  // EDIT THIS BLOCK: contact details and answers.
  // ------------------------------------------------------------------
  var CONFIG = {
    firm: "Filing Experts India",
    whatsapp: "918381065550", // country code + number, digits only (TODO: confirm this number has WhatsApp)
    phoneDisplay: "+91 8381065550",
    location: "Karve Nagar, Pune",
    email: "", // TODO: add email, or leave empty to hide
    hours: "", // TODO: e.g. "Mon-Sat, 10am to 7pm", or leave empty to hide
  };

  var TOPICS = [
    {
      id: "itr",
      label: "Income tax return (ITR)",
      keywords: ["itr", "income tax", "tax return", "form 16", "refund", "salary"],
      text:
        "An income tax return is filed every year by individuals and businesses whose income is above the exemption limit. It is also often needed for loans, visas and refunds.\n\nUsually needed: PAN, Aadhaar, bank statements, Form 16 or other income details, and investment proofs.\n\nOur team chooses the right ITR form and files it for you. Deadlines and fees depend on your case, so the team will confirm them.",
    },
    {
      id: "gst",
      label: "GST registration and returns",
      keywords: ["gst", "gstin", "gst return", "gstr", "invoice"],
      text:
        "Whether you need GST registration depends on your turnover, whether you sell goods or services, and your state. Registered businesses also file GST returns regularly.\n\nOur tax team handles registration, return filing and advisory. Tell us about your business and the team will confirm what applies to you.",
    },
    {
      id: "company",
      label: "Company or LLP registration",
      keywords: ["company", "llp", "private limited", "pvt", "register", "registration", "startup", "partnership", "opc", "msme"],
      text:
        "Common options are Private Limited company, LLP, One Person Company and partnership. They differ in liability, compliance load and how easily you can raise funds.\n\nOur team helps you pick the right structure, handles the registration, and supports the filings that follow. Startups can also get scale-up advice from our startup consultant.",
    },
    {
      id: "labour",
      label: "Labour law and payroll",
      keywords: ["labour", "labor", "payroll", "pf", "epf", "esi", "provident", "professional tax", "employee"],
      text:
        "If you have employees, you may need to handle PF, ESI, professional tax and payroll compliance, with regular filings.\n\nOur labour law and payroll advisor helps you set this up and keep the filings on time.",
    },
    {
      id: "fees",
      label: "Fees and pricing",
      keywords: ["fee", "fees", "price", "pricing", "cost", "charge", "charges", "quote", "how much"],
      text:
        "Fees depend on the service and your situation. Share your details and the team will send you a clear quote.",
    },
    {
      id: "contact",
      label: "Contact and location",
      keywords: ["contact", "phone", "call", "number", "address", "location", "where", "office", "email", "hours", "timing"],
      text: null, // built from CONFIG below
    },
  ];

  // ------------------------------------------------------------------
  var script = document.currentScript;
  var color = (script && script.dataset.color) || "#0F5C4D";

  var css =
    ".fei-chat,.fei-chat *{box-sizing:border-box}" +
    ".fei-chat{--fei-c:" + color + ";--fei-ink:#1b2321;--fei-paper:#fbfaf6;--fei-line:#dcdad2;" +
    "position:fixed;right:20px;bottom:100px;z-index:2147483000;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.45;color:var(--fei-ink)}" +
    ".fei-chat button,.fei-chat a{font:inherit}" +
    ".fei-chat button{cursor:pointer}" +
    ".fei-chat :focus-visible{outline:3px solid #f2b84b;outline-offset:2px}" +
    ".fei-launch{display:flex;align-items:center;gap:10px;background:var(--fei-c);color:#fff;border:0;border-radius:999px;padding:13px 20px 13px 16px;font-weight:600;box-shadow:0 6px 24px rgba(15,40,34,.28)}" +
    ".fei-launch svg{width:22px;height:22px;flex:none}" +
    ".fei-panel{position:absolute;right:0;bottom:66px;width:376px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:var(--fei-paper);border:1px solid var(--fei-line);border-radius:14px;box-shadow:0 18px 50px rgba(15,40,34,.25);display:none;flex-direction:column;overflow:hidden}" +
    ".fei-chat.is-open .fei-panel{display:flex;animation:fei-in .18s ease-out}" +
    ".fei-chat.is-open .fei-launch-label{display:none}" +
    "@keyframes fei-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}" +
    ".fei-head{background:var(--fei-c);color:#fff;padding:14px 16px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}" +
    ".fei-head strong{display:block;font-size:16px}" +
    ".fei-head span{font-size:13px;opacity:.85}" +
    ".fei-close{background:transparent;border:0;color:#fff;font-size:24px;line-height:1;padding:2px 6px;border-radius:6px}" +
    ".fei-close:hover{background:rgba(255,255,255,.15)}" +
    ".fei-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}" +
    ".fei-msg{max-width:88%;padding:10px 13px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere}" +
    ".fei-msg.bot{align-self:flex-start;background:#fff;border:1px solid var(--fei-line);border-bottom-left-radius:3px}" +
    ".fei-msg.user{align-self:flex-end;background:var(--fei-c);color:#fff;border-bottom-right-radius:3px}" +
    ".fei-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid var(--fei-line);border-radius:12px;border-bottom-left-radius:3px}" +
    ".fei-typing i{width:6px;height:6px;border-radius:50%;background:#8a9490;animation:fei-b 1s infinite ease-in-out}" +
    ".fei-typing i:nth-child(2){animation-delay:.15s}.fei-typing i:nth-child(3){animation-delay:.3s}" +
    "@keyframes fei-b{0%,80%,100%{opacity:.3}40%{opacity:1}}" +
    ".fei-btns{display:flex;flex-wrap:wrap;gap:8px}" +
    ".fei-btn{display:inline-block;text-decoration:none;background:#fff;border:1px solid var(--fei-c);color:var(--fei-c);border-radius:999px;padding:7px 13px;font-size:14px}" +
    ".fei-btn:hover{background:var(--fei-c);color:#fff}" +
    ".fei-btn.primary{background:var(--fei-c);color:#fff}" +
    ".fei-btn.primary:hover{filter:brightness(1.12)}" +
    ".fei-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--fei-line);background:#fff}" +
    ".fei-input{flex:1;border:1px solid var(--fei-line);border-radius:10px;padding:9px 11px;font:inherit;background:var(--fei-paper);color:var(--fei-ink);min-width:0}" +
    ".fei-send{background:var(--fei-c);color:#fff;border:0;border-radius:10px;padding:0 16px;font-weight:600}" +
    ".fei-note{font-size:12px;color:#5d6764;padding:0 14px 10px;background:#fff}" +
    "@media (max-width:480px){.fei-chat{right:12px;bottom:90px}.fei-chat.is-open{right:0;bottom:0}" +
    ".fei-chat.is-open .fei-launch{display:none}" +
    ".fei-panel{position:fixed;inset:0;width:100%;max-width:none;height:100%;max-height:none;border-radius:0;border:0}}" +
    "@media (prefers-reduced-motion:reduce){.fei-chat *{animation:none!important}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.className = "fei-chat";
  root.innerHTML =
    '<div class="fei-panel" id="fei-panel" role="dialog" aria-label="Chat with ' + CONFIG.firm + '">' +
    '<div class="fei-head"><div><strong>' + CONFIG.firm + "</strong><span>Tax and compliance help</span></div>" +
    '<button type="button" class="fei-close" aria-label="Close chat">&times;</button></div>' +
    '<div class="fei-log" role="log" aria-live="polite"></div>' +
    '<form class="fei-form"><input class="fei-input" type="text" placeholder="Type your question" aria-label="Your message" maxlength="200" autocomplete="off">' +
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

  // ---------- conversation state ----------
  var lead = null; // when set, we're collecting name and phone: { step, name, phone, service }
  var lastService = "";

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function addMsg(text, kind) {
    var el = document.createElement("div");
    el.className = "fei-msg " + kind;
    el.textContent = text;
    log.appendChild(el);
    scrollDown();
  }

  // buttons: [{label, onClick} or {label, href, primary}]
  function addButtons(buttons) {
    var wrap = document.createElement("div");
    wrap.className = "fei-btns";
    buttons.forEach(function (b) {
      var el;
      if (b.href) {
        el = document.createElement("a");
        el.href = b.href;
        el.target = "_blank";
        el.rel = "noopener";
      } else {
        el = document.createElement("button");
        el.type = "button";
        el.addEventListener("click", function () {
          wrap.remove();
          if (b.echo !== false) addMsg(b.label, "user");
          b.onClick();
        });
      }
      el.className = "fei-btn" + (b.primary ? " primary" : "");
      el.textContent = b.label;
      wrap.appendChild(el);
    });
    log.appendChild(wrap);
    scrollDown();
  }

  function waLink(text) {
    return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text);
  }

  function menuButtons() {
    var btns = TOPICS.map(function (t) {
      return { label: t.label, onClick: function () { showTopic(t); } };
    });
    btns.push({ label: "Talk to the team", primary: true, onClick: startLead });
    return btns;
  }

  function showMenu(intro) {
    lead = null;
    addMsg(intro || "What would you like help with?", "bot");
    addButtons(menuButtons());
  }

  function contactText() {
    var lines = [CONFIG.firm, CONFIG.location, "Phone: " + CONFIG.phoneDisplay];
    if (CONFIG.email) lines.push("Email: " + CONFIG.email);
    if (CONFIG.hours) lines.push("Hours: " + CONFIG.hours);
    return lines.join("\n");
  }

  function showTopic(t) {
    lead = null;
    lastService = t.label;
    addMsg(t.text || contactText(), "bot");
    var btns = [
      { label: "Talk to the team", primary: true, onClick: startLead },
      { label: "Back to menu", onClick: function () { showMenu(); } },
    ];
    if (t.id === "contact") {
      btns.unshift({ label: "Open WhatsApp", href: waLink("Hi, I found you through your website."), primary: true });
      btns[1] = { label: "Talk to the team", onClick: startLead };
    }
    addButtons(btns);
  }

  // ---------- lead capture, hands off to WhatsApp ----------
  function startLead() {
    lead = { step: "name", name: "", phone: "", service: lastService || "General enquiry" };
    addMsg("Sure. What's your name?", "bot");
    input.focus();
  }

  function handleLead(text) {
    if (lead.step === "name") {
      lead.name = text.slice(0, 60);
      lead.step = "phone";
      addMsg("Thanks, " + lead.name + ". What's your phone number?", "bot");
      return;
    }
    if (lead.step === "phone") {
      var digits = text.replace(/[^\d+]/g, "");
      if (digits.replace(/\D/g, "").length < 10) {
        addMsg("That doesn't look like a full phone number. Please enter 10 digits.", "bot");
        return;
      }
      lead.phone = digits;
      lead.step = "done";
      var message =
        "Hi, I'm " + lead.name + " (" + lead.phone + "). I'd like help with: " + lead.service + ". (Sent from your website chat)";
      addMsg("Thanks. Tap below to send your details to our team on WhatsApp. They'll reply with next steps.", "bot");
      addButtons([
        { label: "Send on WhatsApp", href: waLink(message), primary: true },
        { label: "Call us instead", href: "tel:" + CONFIG.phoneDisplay.replace(/[^\d+]/g, "") },
        { label: "Back to menu", onClick: function () { showMenu(); } },
      ]);
      lead = null;
    }
  }

  // ---------- free typing: match keywords, else hand off ----------
  function matchTopic(text) {
    var q = " " + text.toLowerCase().replace(/[^a-z0-9 ]/g, " ") + " ";
    var best = null;
    var bestScore = 0;
    TOPICS.forEach(function (t) {
      var score = 0;
      t.keywords.forEach(function (k) {
        if (q.indexOf(" " + k + " ") !== -1 || (k.length > 3 && q.indexOf(k) !== -1)) score++;
      });
      if (score > bestScore) {
        best = t;
        bestScore = score;
      }
    });
    return best;
  }

  var ENDPOINT = (script && script.dataset.endpoint) || "/.netlify/functions/chat";
  var aiHistory = [];
  var busy = false;

  function typing(on) {
    var old = log.querySelector(".fei-typing");
    if (old) old.remove();
    if (on) {
      var t = document.createElement("div");
      t.className = "fei-typing";
      t.setAttribute("aria-label", "Assistant is typing");
      t.innerHTML = "<i></i><i></i><i></i>";
      log.appendChild(t);
      scrollDown();
    }
  }

  function fallback(text) {
    // AI unavailable (quota, network, config): use the built-in keyword answers.
    var t = matchTopic(text);
    if (t) {
      showTopic(t);
      return;
    }
    addMsg("Sorry, I can't answer that right now. Our team can help directly, or you can pick a topic.", "bot");
    addButtons(menuButtons());
  }

  function askAI(text) {
    busy = true;
    var olds = log.querySelectorAll(".fei-btns");
    for (var i = 0; i < olds.length; i++) olds[i].remove();
    aiHistory.push({ role: "user", content: text });
    typing(true);

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: aiHistory.slice(-12) }),
    })
      .then(function (res) {
        return res.json().then(function (d) {
          if (!res.ok || !d.reply) throw new Error("ai_failed");
          return d;
        });
      })
      .then(function (d) {
        typing(false);
        aiHistory.push({ role: "assistant", content: d.reply });
        addMsg(d.reply, "bot");
        addButtons([
          { label: "Talk to the team", primary: true, onClick: startLead },
          { label: "Back to menu", onClick: function () { showMenu(); } },
        ]);
      })
      .catch(function () {
        typing(false);
        aiHistory.pop();
        fallback(text);
      })
      .then(function () {
        busy = false;
        input.focus();
      });
  }

  function handleText(text) {
    if (/^(hi|hello|hey|namaste|hii+)\b/i.test(text)) {
      showMenu("Hello! What would you like help with?");
      return;
    }
    askAI(text);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy) return;
    input.value = "";
    addMsg(text, "user");
    if (lead) handleLead(text);
    else handleText(text);
  });

  // ---------- open / close ----------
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

  showMenu("Hi, I'm the " + CONFIG.firm + " assistant. What would you like help with?");
})();
