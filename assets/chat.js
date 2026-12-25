/* Ellerbee website chat assistant. Talks to the portal's chat service. No cookies; the conversation is kept only in this browser tab. */
(function () {
  if (window.__ellerbeeChat) return; window.__ellerbeeChat = true;
  var API = "https://portal.ellerbeeeventrentals.com/api/dash?a=webchat", KEY = "ee_chat_v1", PHONE = "919-692-6125";
  var msgs = []; try { msgs = JSON.parse(sessionStorage.getItem(KEY) || "[]").slice(-24); } catch (e) {}
  var css = document.createElement("style");
  css.textContent = ".eec-b{position:fixed;right:18px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:10px;background:#3E3D2E;color:#FBF9F5;border:0;border-radius:999px;padding:13px 20px;font:600 15px/1 'Hanken Grotesk',system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 22px rgba(43,42,34,.3)}.eec-b:hover{background:#68664E}.eec-b svg{width:20px;height:20px}"
    + ".eec-p{position:fixed;right:18px;bottom:18px;z-index:9999;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 36px));background:#FBF9F5;border:1px solid #D9D3C3;border-radius:16px;box-shadow:0 14px 48px rgba(43,42,34,.3);display:none;flex-direction:column;overflow:hidden;font:400 15px/1.5 'Hanken Grotesk',system-ui,sans-serif;color:#2B2A22}.eec-p.o{display:flex}"
    + ".eec-h{background:#3E3D2E;color:#FBF9F5;padding:14px 16px;display:flex;align-items:center;justify-content:space-between}.eec-h b{font-size:16px}.eec-h small{display:block;opacity:.8;font-size:12px}.eec-x{background:none;border:0;color:#FBF9F5;font-size:26px;line-height:1;cursor:pointer;padding:0 4px}"
    + ".eec-m{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}.eec-r{max-width:86%;padding:10px 13px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}.eec-r.a{background:#EFE9DC;align-self:flex-start;border-bottom-left-radius:4px}.eec-r.u{background:#68664E;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}.eec-r a{color:inherit;text-decoration:underline}"
    + ".eec-c{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 10px}.eec-c button{background:#fff;border:1px solid #CBCDB4;border-radius:999px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer;color:#3E3D2E}.eec-c button:hover{background:#EFE9DC}"
    + ".eec-f{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #D9D3C3;background:#fff}.eec-f textarea{flex:1;resize:none;border:1px solid #D9D3C3;border-radius:10px;padding:9px 11px;font:inherit;max-height:90px;min-height:40px}.eec-f textarea:focus{outline:2px solid #68664E}.eec-f button{background:#3E3D2E;color:#fff;border:0;border-radius:10px;padding:0 16px;font:600 14px inherit;cursor:pointer}.eec-f button:disabled{opacity:.5}"
    + ".eec-n{font-size:11.5px;color:#6b6a5a;padding:0 14px 8px;text-align:center}.eec-t{align-self:flex-start;color:#6b6a5a;font-size:13px;padding:2px 6px}";
  document.head.appendChild(css);
  var btn = document.createElement("button"); btn.className = "eec-b"; btn.setAttribute("aria-label", "Open chat"); btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>Chat &amp; get a quote';
  var pan = document.createElement("div"); pan.className = "eec-p"; pan.setAttribute("role", "dialog"); pan.setAttribute("aria-label", "Ellerbee chat assistant");
  pan.innerHTML = '<div class="eec-h"><div><b>Ellerbee Event Rentals</b><small>AI assistant. Ask us anything or build a quote.</small></div><button class="eec-x" aria-label="Close chat">&times;</button></div><div class="eec-m" aria-live="polite"></div><div class="eec-c"></div><div class="eec-n">AI assistant. Prices are estimates; our team confirms availability. Or call/text <a href="tel:+19196926125">' + PHONE + '</a>.</div><form class="eec-f"><textarea rows="1" maxlength="800" placeholder="Type your message..." aria-label="Message"></textarea><input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0" aria-hidden="true"><button type="submit">Send</button></form>';
  document.body.appendChild(btn); document.body.appendChild(pan);
  var box = pan.querySelector(".eec-m"), chips = pan.querySelector(".eec-c"), form = pan.querySelector("form"), ta = form.querySelector("textarea"), send = form.querySelector("button"), hp = form.querySelector("input"), busy = false;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(\b\d{3}-\d{3}-\d{4}\b)/g, '<a href="tel:+1$1">$1</a>').replace(/(info@ellerbeeeventrentals\.com)/g, '<a href="mailto:$1">$1</a>'); }
  function add(role, text) { var d = document.createElement("div"); d.className = "eec-r " + (role === "user" ? "u" : "a"); d.innerHTML = fmt(text); box.appendChild(d); box.scrollTop = box.scrollHeight; return d; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-24))); } catch (e) {} }
  function setChips() { chips.innerHTML = ""; if (msgs.length > 1) return; ["Get a quote", "What do you rent?", "How does delivery work?", "How do I reserve a date?"].forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = function () { ask(t); }; chips.appendChild(b); }); }
  function open() { pan.classList.add("o"); btn.style.display = "none"; if (!msgs.length) { var g = "Hi! I'm Ellerbee's AI assistant. I can answer questions about our rentals and help you build a quote for your event. What kind of event are you planning?"; msgs.push({ role: "assistant", content: g }); save(); } if (!box.children.length) msgs.forEach(function (m) { add(m.role, m.content); }); setChips(); ta.focus(); }
  function close() { pan.classList.remove("o"); btn.style.display = "flex"; }
  btn.onclick = open; pan.querySelector(".eec-x").onclick = close;
  function ask(text) {
    text = String(text || "").trim(); if (!text || busy) return; busy = true; send.disabled = true; chips.innerHTML = "";
    msgs.push({ role: "user", content: text }); add("user", text); save(); ta.value = "";
    var t = document.createElement("div"); t.className = "eec-t"; t.textContent = "Typing..."; box.appendChild(t); box.scrollTop = box.scrollHeight;
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 55000);
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ messages: msgs.slice(-24), website: hp.value }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { var r = (j && j.reply) || "Sorry, something went wrong. Please call or text us at " + PHONE + "."; msgs.push({ role: "assistant", content: r }); save(); t.remove(); add("assistant", r); if (j && j.saved && window.gtag) { try { window.gtag("event", "chat_quote_request"); } catch (e) {} } })
      .catch(function () { t.remove(); add("assistant", "Sorry, I couldn't connect. Please call or text us at " + PHONE + "."); })
      .then(function () { clearTimeout(to); busy = false; send.disabled = false; ta.focus(); });
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(ta.value); });
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
  if (msgs.length > 1 && sessionStorage.getItem(KEY + "_open") === "1") open();
  btn.addEventListener("click", function () { try { sessionStorage.setItem(KEY + "_open", "1"); } catch (e) {} }); pan.querySelector(".eec-x").addEventListener("click", function () { try { sessionStorage.removeItem(KEY + "_open"); } catch (e) {} });
})();
