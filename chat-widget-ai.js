/*!
 * Filing Experts India chat widget, design v2 (menu answers + AI for typed questions)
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
    avatar: "/fei-bot.png", // robot picture, upload fei-bot.png next to index.html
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
  var color = (script && script.dataset.color) || "#0f2a4d";

  var css = [
    ".fei-chat,.fei-chat *{box-sizing:border-box}",
    ".fei-chat{--navy:" + color + ";--navy2:#0b4a5a;--teal:#0b6b5c;--gold:#c9982a;--ink:#14213a;--muted:#6b7686;--line:#e3e8ef;--bg:#f5f7fa;position:fixed;right:20px;bottom:100px;z-index:2147483000;font-family:'DM Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.5;color:var(--ink)}",
    ".fei-chat button,.fei-chat a{font:inherit}",
    ".fei-chat :focus-visible{outline:3px solid #f2b84b;outline-offset:2px}",

    /* launcher */
    ".fei-launch{position:relative;display:flex;align-items:center;gap:12px;border:0;cursor:pointer;color:#fff;background:linear-gradient(135deg,var(--navy),var(--navy2));padding:8px 22px 8px 8px;border-radius:999px;box-shadow:0 10px 30px rgba(15,42,77,.35);font-weight:600;transition:transform .15s,box-shadow .15s}",
    ".fei-launch:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(15,42,77,.42)}",
    ".fei-launch-badge{position:relative;width:42px;height:42px;border-radius:50%;background:var(--gold);color:var(--navy);display:grid;place-items:center;flex:none}",
    ".fei-launch-badge svg{width:22px;height:22px}",
    ".fei-launch-badge::after{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid var(--gold);animation:fei-pulse 2.4s ease-out infinite}",
    "@keyframes fei-pulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.6);opacity:0}}",
    ".fei-launch-text{display:flex;flex-direction:column;text-align:left;line-height:1.2}",
    ".fei-launch-text small{font-weight:400;font-size:12px;opacity:.8}",
    ".fei-launch-badge img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#fff}",
    ".fei-chat.is-open .fei-launch-badge img{display:none}",
    ".fei-launch .fei-ico-close{display:none}",
    ".fei-chat.is-open .fei-launch{padding:8px}",
    ".fei-chat.is-open .fei-launch-text{display:none}",
    ".fei-chat.is-open .fei-launch .fei-ico-chat{display:none}",
    ".fei-chat.is-open .fei-launch .fei-ico-close{display:block}",
    ".fei-chat.is-open .fei-launch-badge::after{display:none}",

    /* panel */
    ".fei-panel{position:absolute;right:0;bottom:68px;width:380px;max-width:calc(100vw - 24px);height:580px;max-height:calc(100vh - 120px);background:var(--bg);border-radius:20px;box-shadow:0 24px 70px rgba(15,42,77,.32);display:none;flex-direction:column;overflow:hidden;border:1px solid rgba(15,42,77,.08)}",
    ".fei-chat.is-open .fei-panel{display:flex;animation:fei-in .22s ease-out}",
    "@keyframes fei-in{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}",

    /* header */
    ".fei-head{background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;padding:16px 16px 17px 18px;display:flex;align-items:center;gap:12px;position:relative}",
    ".fei-head::after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,var(--gold),#e6c36a,var(--gold))}",
    ".fei-avatar{width:44px;height:44px;border-radius:50%;background:var(--gold);color:var(--navy);display:grid;place-items:center;font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:15px;flex:none}",
    ".fei-avatar{position:relative;overflow:hidden}",
    ".fei-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}",
    ".fei-head-text{flex:1;min-width:0}",
    ".fei-head-text strong{display:block;font-family:'Playfair Display',Georgia,serif;font-size:17px;font-weight:700;line-height:1.2}",
    ".fei-head-text span{display:flex;align-items:center;gap:6px;font-size:12.5px;opacity:.9}",
    ".fei-head-text span::before{content:'';width:8px;height:8px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 3px rgba(61,220,132,.25)}",
    ".fei-close{background:rgba(255,255,255,.12);border:0;color:#fff;width:32px;height:32px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}",
    ".fei-close:hover{background:rgba(255,255,255,.25)}",

    /* greeting bubble */
    ".fei-teaser{position:absolute;right:0;bottom:68px;display:none;align-items:flex-start;gap:2px;background:#fff;border:1px solid var(--line);border-radius:16px;border-bottom-right-radius:4px;box-shadow:0 10px 30px rgba(15,42,77,.2);padding:3px 6px 3px 3px;width:max-content;max-width:250px}",
    ".fei-teaser.show{display:flex;animation:fei-in .22s ease-out}",
    ".fei-chat.is-open .fei-teaser{display:none}",
    ".fei-teaser-open{border:0;background:transparent;text-align:left;padding:9px 6px 9px 12px;font-weight:600;color:var(--navy);cursor:pointer;line-height:1.35}",
    ".fei-teaser-x{border:0;background:transparent;color:var(--muted);font-size:18px;line-height:1;cursor:pointer;padding:6px 7px;border-radius:50%}",
    ".fei-teaser-x:hover{background:var(--bg)}",

    /* messages */
    ".fei-log{flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}",
    ".fei-msg{max-width:86%;padding:11px 14px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14.5px}",
    ".fei-msg.bot{align-self:flex-start;background:#fff;border:1px solid var(--line);border-bottom-left-radius:4px;box-shadow:0 1px 2px rgba(15,42,77,.05)}",
    ".fei-msg.user{align-self:flex-end;background:linear-gradient(135deg,var(--navy),var(--navy2));color:#fff;border-bottom-right-radius:4px}",

    /* buttons */
    ".fei-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}",
    ".fei-btn{display:inline-flex;align-items:center;text-decoration:none;background:#fff;border:1.5px solid var(--teal);color:var(--teal);border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:600;cursor:pointer;transition:all .15s}",
    ".fei-btn:hover{background:var(--teal);color:#fff;transform:translateY(-1px)}",
    ".fei-btn.primary{background:var(--gold);border-color:var(--gold);color:var(--navy)}",
    ".fei-btn.primary:hover{background:#b8871f;border-color:#b8871f;color:#fff}",

    /* typing dots */
    ".fei-typing{align-self:flex-start;display:flex;gap:4px;padding:13px 15px;background:#fff;border:1px solid var(--line);border-radius:16px;border-bottom-left-radius:4px}",
    ".fei-typing i{width:6px;height:6px;border-radius:50%;background:#8a94a3;animation:fei-b 1s infinite ease-in-out}",
    ".fei-typing i:nth-child(2){animation-delay:.15s}.fei-typing i:nth-child(3){animation-delay:.3s}",
    "@keyframes fei-b{0%,80%,100%{opacity:.3}40%{opacity:1}}",

    /* input */
    ".fei-form{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#fff;border-top:1px solid var(--line)}",
    ".fei-input{flex:1;min-width:0;border:1.5px solid var(--line);border-radius:999px;padding:11px 16px;font:inherit;background:var(--bg);color:var(--ink)}",
    ".fei-input:focus{border-color:var(--teal);background:#fff}",
    ".fei-send{width:42px;height:42px;flex:none;border:0;border-radius:50%;background:var(--gold);color:var(--navy);display:grid;place-items:center;cursor:pointer;transition:background .15s}",
    ".fei-send:hover{background:#b8871f;color:#fff}",
    ".fei-send svg{width:18px;height:18px}",
    ".fei-note{font-size:11.5px;color:var(--muted);text-align:center;padding:0 14px 10px;background:#fff}",

    /* mobile + reduced motion */
    "@media (max-width:480px){.fei-chat{right:12px;bottom:90px}.fei-chat.is-open{right:0;bottom:0}.fei-chat.is-open .fei-launch{display:none}.fei-panel{position:fixed;inset:0;width:100%;max-width:none;height:100%;max-height:none;border-radius:0;border:0}}",
    "@media (prefers-reduced-motion:reduce){.fei-chat *,.fei-chat *::after{animation:none!important}}"
  ].join("");

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.className = "fei-chat";
  root.innerHTML =
    '<div class="fei-panel" id="fei-panel" role="dialog" aria-label="Chat with ' + CONFIG.firm + '">' +
    '<div class="fei-head"><div class="fei-avatar" aria-hidden="true">FEI<img src="' + CONFIG.avatar + '" alt=""></div>' +
    '<div class="fei-head-text"><strong>' + CONFIG.firm + '</strong><span>Online &middot; Replies instantly</span></div>' +
    '<button type="button" class="fei-close" aria-label="Close chat">&times;</button></div>' +
    '<div class="fei-log" role="log" aria-live="polite"></div>' +
    '<form class="fei-form"><input class="fei-input" type="text" placeholder="Ask about GST, ITR, company..." aria-label="Your message" maxlength="200" autocomplete="off">' +
    '<button type="submit" class="fei-send" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg></button></form>' +
    '<div class="fei-note">Please don\'t share PAN, Aadhaar or bank details here.</div>' +
    '</div>' +
    '<div class="fei-teaser" role="status"><button type="button" class="fei-teaser-open">Hi! Need help with your filings?</button>' +
    '<button type="button" class="fei-teaser-x" aria-label="Dismiss">&times;</button></div>' +
    '<button type="button" class="fei-launch" aria-expanded="false" aria-controls="fei-panel">' +
    '<span class="fei-launch-badge">' +
    '<svg class="fei-ico-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>' +
    '<svg class="fei-ico-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
    '<img src="' + CONFIG.avatar + '" alt="">' +
    '</span>' +
    '<span class="fei-launch-text">Ask our experts<small>Tax &amp; compliance help</small></span></button>';
  document.body.appendChild(root);

  var launch = root.querySelector(".fei-launch");
  var closeBtn = root.querySelector(".fei-close");
  var log = root.querySelector(".fei-log");
  var form = root.querySelector(".fei-form");
  var input = root.querySelector(".fei-input");

  // If the robot picture is missing, quietly fall back to the initials and chat icon.
  Array.prototype.forEach.call(root.querySelectorAll("img"), function (img) {
    img.addEventListener("error", function () { img.remove(); });
  });

  // Greeting bubble: shows once per visit after a few seconds, until dismissed or chat is opened.
  var teaser = root.querySelector(".fei-teaser");
  var TEASER_KEY = "fei-teaser-seen";
  function hideTeaser() {
    teaser.classList.remove("show");
    try { sessionStorage.setItem(TEASER_KEY, "1"); } catch (e) {}
  }
  var teaserSeen = false;
  try { teaserSeen = !!sessionStorage.getItem(TEASER_KEY); } catch (e) {}
  if (!teaserSeen) {
    setTimeout(function () {
      if (!root.classList.contains("is-open")) teaser.classList.add("show");
    }, 4000);
    setTimeout(hideTeaser, 20000);
  }
  teaser.querySelector(".fei-teaser-x").addEventListener("click", hideTeaser);
  teaser.querySelector(".fei-teaser-open").addEventListener("click", function () { open(); });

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
    hideTeaser();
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
