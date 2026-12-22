/* Skill.up Quiz Realtime — Supabase JS v2
 * Isi SUPABASE_URL dan SUPABASE_ANON_KEY setelah membuat project Supabase.
 * Jangan pernah menaruh service_role / secret key di browser.
 */
(() => {
  "use strict";

  const SUPABASE_URL = "https://pmzgxjobovhwuqzmusbb.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_kLDrx9_SG1wlvyu8PQWMag_ilOmTswk";
  const CONFIG = window.SKILLUP_SUPABASE_CONFIG || {};
  const URL = String(CONFIG.SUPABASE_URL || SUPABASE_URL).trim();
  const ANON_KEY = String(CONFIG.SUPABASE_ANON_KEY || SUPABASE_ANON_KEY).trim();
  const CONFIGURED = Boolean(URL && ANON_KEY);
  const SDK_AVAILABLE = Boolean(window.supabase && typeof window.supabase.createClient === "function");
  const READY = CONFIGURED && SDK_AVAILABLE;
  const ROOM_PREFIX = { higher: "HI", sail: "SA", chicken: "CK", diamond: "DM" };
  const COLOR_SET = ["#DC2626", "#059669", "#EA580C", "#7C3AED", "#DB2777", "#0D9488", "#2563EB", "#CA8A04"];
  const listeners = new Map();
  const session = {
    role: null, client: null, room: null, players: [], answers: [],
    roomChannel: null, hostChannel: null, player: null, playerToken: null, hostToken: null,
    frame: null, frameRole: null, status: CONFIGURED ? (READY ? "connecting" : "offline") : "offline",
    phaseTimer: null, phaseKey: "", heartbeatTimer: null, retryTimer: null, pollTimer: null,
    refreshBusy: false, refreshPending: false, serverOffsetMs: 0,
    localFallback: !CONFIGURED, lastError: ""
  };

  function emit(event, data) {
    (listeners.get(event) || []).forEach(fn => { try { fn(data); } catch (error) { console.error("Skill.up realtime listener", error); } });
    window.dispatchEvent(new CustomEvent("skillup:realtime:" + event, { detail: data }));
  }
  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event)?.delete(fn);
  }
  function setStatus(status, message) {
    session.status = status;
    if (message) session.lastError = message;
    emit("connection", { status, message: message || "" });
    updateConnectionLabels();
    sendFrameConnection(status);
  }
  function sendFrameConnection(status) {
    if (!session.frame || !session.frame.contentWindow) return;
    try { session.frame.contentWindow.postMessage({ type: "skillup:connection", status }, "*"); } catch (_) { /* iframe may be navigating */ }
  }
  function updateConnectionLabels() {
    const labels = document.querySelectorAll("#quizConnectionStatus, [data-skillup-connection]");
    const text = session.status === "online" ? "Online" : session.status === "offline" ? "Offline" : "Menghubungkan";
    labels.forEach(el => {
      el.textContent = text;
      el.dataset.connection = session.status;
      el.classList.toggle("is-online", session.status === "online");
      el.classList.toggle("is-offline", session.status === "offline");
      el.classList.toggle("is-connecting", session.status === "connecting");
    });
  }
  function randomToken() {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  }
  function randomPin(mode) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    return (ROOM_PREFIX[mode] || "QU") + Array.from(bytes, b => chars[b % chars.length]).join("");
  }
  function colorFor(index) { return COLOR_SET[index % COLOR_SET.length]; }
  function safeJson(value, fallback) {
    try { return JSON.parse(JSON.stringify(value ?? fallback)); } catch (_) { return fallback; }
  }
  function rpcError(error) {
    const message = error?.message || error?.details || "Permintaan Supabase gagal.";
    session.lastError = message;
    throw new Error(message);
  }
  function normalizeQuestions(questions, optionCount) {
    const list = Array.isArray(questions) ? questions : [];
    const clean = list.map((q, index) => {
      const prompt = String(q?.prompt ?? q?.q ?? "").trim();
      const options = (Array.isArray(q?.options) ? q.options : Array.isArray(q?.opts) ? q.opts : [])
        .slice(0, optionCount).map(value => String(value));
      const rawAnswer = Number(q?.correctIndex ?? q?.ans ?? -1);
      // Keep parity with the existing game prototypes: when a selected option count hides
      // the original key, the prototype falls back to option 1 (index 0).
      const answer = Number.isInteger(rawAnswer) && rawAnswer >= 0 && rawAnswer < options.length ? rawAnswer : 0;
      if (!prompt || options.length < 2) {
        throw new Error("Format soal nomor " + (index + 1) + " tidak lengkap. Pastikan soal dan minimal dua opsi jawaban tersedia.");
      }
      return { q: prompt, opts: options, ans: answer };
    });
    if (!clean.length) throw new Error("Belum ada soal untuk room ini.");
    if (clean.length > 100) throw new Error("Maksimal 100 soal per room realtime.");
    return clean;
  }
  function avatarFromStorage() {
    try {
      const value = JSON.parse(localStorage.getItem("skillup_player_avatar_v1") || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (_) { return {}; }
  }
  function tokenKey(role, pin) { return "skillup_quiz_" + role + "_session_" + String(pin || "").toUpperCase(); }
  function saveSessionToken(role, pin, token) {
    try { localStorage.setItem(tokenKey(role, pin), token); } catch (_) { /* Storage may be disabled. */ }
  }
  function readSessionToken(role, pin) {
    try { return localStorage.getItem(tokenKey(role, pin)); } catch (_) { return null; }
  }
  function makeClient() {
    if (!CONFIGURED) throw new Error("SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi. Mode lokal masih aktif.");
    if (!SDK_AVAILABLE) throw new Error("Supabase JS gagal dimuat dari jsDelivr. Periksa koneksi internet atau pemblokir CDN.");
    if (!session.client) {
      session.client = window.supabase.createClient(URL, ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        realtime: { params: { eventsPerSecond: 40 } },
        global: { headers: { "x-skillup-client": "skillup-quiz-v2" } }
      });
    }
    return session.client;
  }
  async function rpc(name, args) {
    const { data, error } = await makeClient().rpc(name, args);
    if (error) rpcError(error);
    return data;
  }
  function roomTopic() {
    return (session.room && session.room.room_channel_key)
      ? "skillup:room:" + session.room.id + ":" + session.room.room_channel_key
      : "";
  }
  function hostTopic() {
    return (session.room && session.room.host_channel_key)
      ? "skillup:host:" + session.room.id + ":" + session.room.host_channel_key
      : "";
  }
  function closeChannels() {
    clearTimeout(session.phaseTimer);
    session.phaseTimer = null;
    clearInterval(session.heartbeatTimer);
    session.heartbeatTimer = null;
    clearTimeout(session.retryTimer);
    session.retryTimer = null;
    clearInterval(session.pollTimer);
    session.pollTimer = null;
    const client = session.client;
    if (client) {
      if (session.roomChannel) client.removeChannel(session.roomChannel).catch(() => {});
      if (session.hostChannel) client.removeChannel(session.hostChannel).catch(() => {});
    }
    session.roomChannel = null;
    session.hostChannel = null;
    session.phaseKey = "";
  }
  function waitForSubscription(channel, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; reject(new Error("Koneksi Realtime timeout. Periksa koneksi dan pengaturan Realtime.")); }
      }, timeoutMs);
      channel.subscribe((status, error) => {
        if (status === "SUBSCRIBED") {
          clearInterval(session.pollTimer);
          session.pollTimer = null;
          setStatus("online");
          if (!settled) { settled = true; clearTimeout(timer); resolve(channel); }
          else refreshState();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.warn("Skill.up Realtime error:", status, error);
          setStatus("offline", error?.message || "Channel Realtime terputus.");
          if (!session.pollTimer && session.room && session.role) {
            session.pollTimer = setInterval(() => { refreshState().catch(() => {}); }, 2000);
          }
          if (!settled) { settled = true; clearTimeout(timer); reject(error || new Error("Channel Realtime tidak dapat diakses.")); }
          else if (session.roomChannel === channel || session.hostChannel === channel) scheduleReconnect();
        } else if (status === "CLOSED") {
          if (session.roomChannel === channel || session.hostChannel === channel) {
            setStatus("offline", "Channel Realtime terputus.");
            if (settled) scheduleReconnect();
          }
        } else if (status === "JOINING") {
          setStatus("connecting");
        }
      });
    });
  }
  function subscribeRoomPresence(role) {
    const client = makeClient();
    const channel = client.channel(roomTopic(), {
      config: { private: true, presence: { key: role === "host" ? "host:" + session.room.id : "player:" + session.player.id } }
    });
    channel.on("broadcast", { event: "room_changed" }, () => refreshState());
    channel.on("broadcast", { event: "player_changed" }, () => refreshState());
    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      emit("presence", state);
    });
    return channel;
  }
  async function subscribeHost() {
    closeChannels();
    setStatus("connecting");
    session.roomChannel = subscribeRoomPresence("host");
    session.hostChannel = makeClient().channel(hostTopic(), { config: { private: true } });
    session.hostChannel.on("broadcast", { event: "answer_received" }, () => refreshState());
    session.hostChannel.on("broadcast", { event: "player_changed" }, () => refreshState());
    session.hostChannel.on("broadcast", { event: "room_changed" }, () => refreshState());
    await Promise.all([waitForSubscription(session.roomChannel), waitForSubscription(session.hostChannel)]);
    await session.roomChannel.track({ role: "host", room_id: session.room.id, seen_at: new Date().toISOString() });
    setStatus("online");
    await refreshState();
  }
  async function subscribePlayer() {
    closeChannels();
    setStatus("connecting");
    session.roomChannel = subscribeRoomPresence("player");
    await waitForSubscription(session.roomChannel);
    await session.roomChannel.track({ role: "player", player_id: session.player.id, seen_at: new Date().toISOString() });
    setStatus("online");
    await refreshState();
    session.heartbeatTimer = setInterval(() => {
      rpc("skillup_player_heartbeat", { p_room_id: session.room.id, p_player_id: session.player.id, p_player_token: session.playerToken })
        .catch(error => { setStatus("offline", error.message); scheduleReconnect(); });
    }, 25000);
  }
  function normalizePlayers(rawPlayers, role) {
    const ownId = session.player?.id;
    const list = (rawPlayers || []).map((p, i) => ({
      id: role === "player" && p.id === ownId ? "you" : String(p.id),
      realId: String(p.id), name: String(p.name || p.player_name || "Pemain"),
      avatar_json: safeJson(p.avatar_json, {}), score: Number(p.score || 0),
      streak: Number(p.streak || 0), progress_value: Number(p.progress_value || 0),
      is_bot: Boolean(p.is_bot), color: colorFor(i), init: String(p.name || p.player_name || "P").slice(0,1).toUpperCase()
    }));
    // On player phones, the local player is first because each prototype reads players[0] for its HUD.
    if (role === "player") list.sort((a, b) => (a.realId === ownId ? -1 : b.realId === ownId ? 1 : 0));
    return list;
  }
  function currentSnapshot() {
    if (!session.room) return null;
    return {
      room: session.room, players: session.players, answers: session.answers,
      role: session.role, player: session.player,
      questions: session.role === "host" ? (session.room.questions_json || []) : undefined,
      connection: session.status, serverOffsetMs: session.serverOffsetMs
    };
  }
  function sendToFrame(payload) {
    if (!session.frame || !session.frame.contentWindow) return;
    try { session.frame.contentWindow.postMessage({ type: "skillup:realtime", payload }, "*"); } catch (_) { /* iframe not ready */ }
  }
  function publishSnapshot(snapshot) {
    emit("state", snapshot);
    sendToFrame(snapshot);
  }
  function scheduleReconnect() {
    if (!session.room || !session.role || session.retryTimer) return;
    session.retryTimer = setTimeout(async () => {
      session.retryTimer = null;
      if (!session.room || !session.role) return;
      setStatus("connecting");
      try {
        if (session.role === "host") await subscribeHost();
        else await subscribePlayer();
      } catch (error) {
        setStatus("offline", error.message);
        scheduleReconnect();
      }
    }, 3000);
  }
  async function refreshState() {
    if (!session.room || !session.role) return;
    if (session.refreshBusy) { session.refreshPending = true; return; }
    session.refreshBusy = true;
    clearTimeout(session.retryTimer);
    session.retryTimer = null;
    try {
      let snapshot;
      if (session.role === "host") {
        const raw = await rpc("skillup_host_get_state", { p_room_id: session.room.id, p_host_token: session.hostToken });
        session.serverOffsetMs = Date.parse(raw.server_now || "") - Date.now();
        if (!Number.isFinite(session.serverOffsetMs)) session.serverOffsetMs = 0;
        session.room = { ...raw.room, room_channel_key: raw.room_channel_key, host_channel_key: raw.host_channel_key };
        session.players = normalizePlayers(raw.players, "host");
        session.answers = raw.answers || [];
        snapshot = {
          role: "host", room: session.room, players: session.players, answers: session.answers,
          questions: session.room.questions_json || [],
          connection: session.status, serverOffsetMs: session.serverOffsetMs
        };
      } else {
        const raw = await rpc("skillup_player_get_state", { p_room_id: session.room.id, p_player_id: session.player.id, p_player_token: session.playerToken });
        session.serverOffsetMs = Date.parse(raw.server_now || "") - Date.now();
        if (!Number.isFinite(session.serverOffsetMs)) session.serverOffsetMs = 0;
        session.room = { ...session.room, ...raw.room };
        session.player = { ...session.player, ...raw.player };
        session.players = normalizePlayers(raw.players, "player");
        let reveal = null;
        if (raw.room.status === "reveal" || raw.room.status === "finished") {
          reveal = await rpc("skillup_player_get_reveal", { p_room_id: session.room.id, p_player_id: session.player.id, p_player_token: session.playerToken });
          session.players = normalizePlayers(reveal.players || raw.players, "player");
        }
        snapshot = {
          role: "player", room: session.room, players: session.players,
          player: session.player, question: raw.question, my_answer: raw.my_answer, reveal,
          question_count: raw.room.question_count, connection: session.status, serverOffsetMs: session.serverOffsetMs
        };
      }
      publishSnapshot(snapshot);
      if (session.role === "host") scheduleHostPhase(snapshot);
    } catch (error) {
      setStatus("offline", error.message);
      emit("error", error);
      scheduleReconnect();
    } finally {
      session.refreshBusy = false;
      if (session.refreshPending) {
        session.refreshPending = false;
        setTimeout(() => refreshState(), 80);
      }
    }
  }
  function serverTimeMs(iso) {
    const n = Date.parse(iso || "");
    return Number.isFinite(n) ? n : Date.now();
  }
  function scheduleHostPhase(snapshot) {
    clearTimeout(session.phaseTimer);
    session.phaseTimer = null;
    const room = snapshot?.room;
    if (!room || session.role !== "host") return;
    const phaseKey = [room.status, room.current_q_idx, room.phase_started_at, room.question_started_at].join(":");
    if (phaseKey === session.phaseKey) return;
    session.phaseKey = phaseKey;
    if (room.status === "reading") {
      const due = serverTimeMs(room.phase_started_at) + 5000;
      session.phaseTimer = setTimeout(async () => {
        try { await rpc("skillup_host_start_answering", { p_room_id: room.id, p_host_token: session.hostToken }); await refreshState(); }
        catch (error) {
          if (/belum selesai/i.test(error.message)) { session.phaseKey = ""; scheduleHostPhase(snapshot); }
          else { session.phaseKey = ""; setStatus("offline", error.message); scheduleReconnect(); }
        }
      }, Math.max(100, due - (Date.now() + session.serverOffsetMs) + 150));
    } else if (room.status === "answering") {
      const due = serverTimeMs(room.question_started_at) + 15000;
      session.phaseTimer = setTimeout(async () => {
        try { await rpc("skillup_host_reveal_question", { p_room_id: room.id, p_host_token: session.hostToken }); await refreshState(); }
        catch (error) { setStatus("offline", error.message); }
      }, Math.max(100, due - (Date.now() + session.serverOffsetMs) + 150));
      const humanCount = session.players.filter(p => !p.is_bot).length;
      const humanAnswered = (snapshot.answers || []).filter(a => session.players.some(p => p.realId === a.player_id && !p.is_bot)).length;
      if (humanCount > 0 && humanAnswered >= humanCount) {
        clearTimeout(session.phaseTimer);
        session.phaseTimer = setTimeout(async () => {
          try { await rpc("skillup_host_reveal_question", { p_room_id: room.id, p_host_token: session.hostToken }); await refreshState(); }
          catch (error) { setStatus("offline", error.message); }
        }, 300);
      }
    }
  }
  async function createRoom(options) {
    if (!CONFIGURED) throw new Error("Supabase belum diisi; gunakan simulasi lokal atau isi URL dan anon key.");
    const config = options || {};
    const maxPlayers = Math.max(1, Math.min(30, Number(config.maxPlayers) || 30));
    const optionCount = Math.max(2, Math.min(8, Number(config.optionCount) || 4));
    const questions = normalizeQuestions(config.questions, optionCount);
    const hostToken = randomToken();
    const hostName = String(config.hostName || "Guru / Host").trim();
    const common = {
      p_mode: config.mode,
      p_host_name: hostName,
      p_room_name: String(config.roomName || "Room Skill.up").trim(),
      p_category: String(config.category || "Umum").trim(),
      p_option_count: optionCount,
      p_timer_sec: 15,
      p_finish_target: Number(config.finishTarget) || 18,
      p_max_players: maxPlayers,
      p_use_bots: Boolean(config.useBots),
      p_bot_count: config.useBots ? Math.max(0, Math.min(maxPlayers, Number(config.botCount) || 0)) : 0,
      p_questions_json: questions,
      p_host_token: hostToken
    };
    let data;
    let lastError;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        data = await rpc("skillup_create_quiz_room", { ...common, p_pin_code: randomPin(config.mode) });
        break;
      } catch (error) {
        lastError = error;
        if (!/PIN bentrok/i.test(error.message)) throw error;
      }
    }
    if (!data) throw lastError || new Error("Tidak dapat membuat PIN room.");
    closeChannels();
    session.role = "host";
    session.room = { ...data.room, room_channel_key: data.room_channel_key, host_channel_key: data.host_channel_key };
    session.hostToken = hostToken;
    session.player = null;
    session.players = [];
    session.answers = [];
    saveSessionToken("host", session.room.pin_code, hostToken);
    try { await subscribeHost(); }
    catch (error) {
      setStatus("offline", error.message);
      await refreshState();
      scheduleReconnect();
    }
    return currentSnapshot();
  }
  async function joinRoom(pin, playerName) {
    if (!CONFIGURED) throw new Error("Supabase belum diisi. Mode lokal tetap tersedia.");
    const normalizedPin = String(pin || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(normalizedPin)) throw new Error("PIN room harus tepat 6 karakter.");
    const name = String(playerName || "").trim().slice(0, 40);
    if (!name) throw new Error("Nama pemain harus diisi.");
    let token = readSessionToken("player", normalizedPin);
    if (!token) token = randomToken();
    const data = await rpc("skillup_join_quiz_room", {
      p_pin_code: normalizedPin, p_player_name: name,
      p_avatar_json: avatarFromStorage(), p_player_token: token
    });
    closeChannels();
    session.role = "player";
    session.room = { ...data.room, room_channel_key: data.room_channel_key };
    session.player = data.player;
    session.playerToken = token;
    session.hostToken = null;
    session.players = [];
    session.answers = [];
    saveSessionToken("player", normalizedPin, token);
    try { await subscribePlayer(); }
    catch (error) {
      setStatus("offline", error.message);
      await refreshState();
      scheduleReconnect();
    }
    return currentSnapshot();
  }
  async function startRoom() {
    if (session.role !== "host" || !session.room || !session.hostToken) throw new Error("Hanya Host room yang dapat memulai permainan.");
    await rpc("skillup_host_start_room", { p_room_id: session.room.id, p_host_token: session.hostToken });
    await refreshState();
  }
  async function nextQuestion() {
    if (session.role !== "host" || !session.room || !session.hostToken) throw new Error("Aksi ini hanya tersedia untuk Host.");
    await rpc("skillup_host_next_question", { p_room_id: session.room.id, p_host_token: session.hostToken });
    await refreshState();
  }
  async function submitAnswer(optionIndex) {
    if (session.role !== "player" || !session.room || !session.player) throw new Error("Sesi pemain tidak aktif.");
    const qIdx = Number(session.room.current_q_idx) || 0;
    const result = await rpc("skillup_submit_answer", {
      p_room_id: session.room.id, p_player_id: session.player.id,
      p_player_token: session.playerToken, p_q_idx: qIdx, p_option_index: Number(optionIndex)
    });
    emit("answer", result);
    await refreshState();
    return result;
  }
  function attachGameFrame(iframe, role) {
    session.frame = iframe || null;
    session.frameRole = role || null;
    if (!iframe) return;
    iframe.addEventListener("load", () => {
      sendFrameConnection(session.status);
      if (session.room && session.role) refreshState();
      else {
        const snapshot = currentSnapshot();
        if (snapshot) sendToFrame(snapshot);
      }
    });
    const snapshot = currentSnapshot();
    if (snapshot) setTimeout(() => sendToFrame(snapshot), 80);
  }
  function handleFrameMessage(event) {
    if (!session.frame || event.source !== session.frame.contentWindow || !event.data || event.data.type !== "skillup:game-command") return;
    const command = event.data.command || {};
    if (command.type === "answer" && session.role === "player") {
      submitAnswer(command.optionIndex).catch(async error => { emit("error", error); await refreshState(); });
    } else if (command.type === "next" && session.role === "host") {
      nextQuestion().catch(error => emit("error", error));
    }
  }
  window.addEventListener("message", handleFrameMessage);

  function iframeBridgeScript(role) {
    return `<script>
(function(){
  "use strict";
  var ROLE = ${JSON.stringify(role)};
  var current = null;
  var selected = false;
  var ticker = null;
  var overlay = null;
  var connectionEl = null;
  var COLORS = ${JSON.stringify(COLOR_SET)};
  var CARD_COLORS = ["#DC2626","#2563EB","#EAB308","#059669","#7C3AED","#EA580C","#0D9488","#DB2777"];
  function send(command){ try{ window.parent.postMessage({type:"skillup:game-command",command:command},"*"); }catch(e){} }
  function localNow(){ return Date.now() + Number(current && current.serverOffsetMs || 0); }
  function clearLocalTimers(){
    if(typeof state === "undefined") return;
    ["timerId","readTimerId","revealTimerId","autoNextId"].forEach(function(k){
      if(state[k]){ clearInterval(state[k]); clearTimeout(state[k]); state[k]=null; }
    });
  }
  function ensureStyles(){
    if(document.getElementById("skillupRealtimeBridgeStyles")) return;
    var style=document.createElement("style"); style.id="skillupRealtimeBridgeStyles";
    style.textContent=".su-rt-connection{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:1px solid rgba(255,255,255,.35);border-radius:99px;color:#fff;background:#0f172a;font:700 10px/1.2 system-ui,sans-serif;white-space:nowrap;z-index:300}.su-rt-connection[data-state=online]{color:#bbf7d0}.su-rt-connection[data-state=offline]{color:#fecaca}.su-rt-phase{position:fixed;inset:0;z-index:180;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,23,42,.9);font-family:system-ui,sans-serif}.su-rt-phase-card{width:min(900px,100%);max-height:94%;overflow:auto;padding:clamp(18px,4vw,34px);border:3px solid #111;border-radius:24px;background:#fff;color:#111;box-shadow:8px 8px 0 #111;text-align:center}.su-rt-phase-title{font-size:12px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#475569}.su-rt-phase-question{margin:14px auto 20px;font-size:clamp(22px,4vw,40px);font-weight:900;line-height:1.15;overflow-wrap:anywhere}.su-rt-phase-count{font-size:clamp(42px,8vw,72px);font-weight:900;line-height:1;color:#1d4ed8}.su-rt-phase-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:left}.su-rt-phase-option{display:flex;align-items:center;gap:12px;min-height:72px;padding:13px;border:2px solid #111;border-radius:14px;font-size:clamp(15px,2vw,21px);font-weight:800;overflow-wrap:anywhere}.su-rt-phase-option b{display:grid;place-items:center;flex:0 0 36px;height:36px;border-radius:50%;background:#111;color:#fff}.su-rt-phase-wait{margin:18px 0 0;font-size:clamp(15px,2vw,20px);font-weight:800;color:#334155}.su-rt-answer-locked{opacity:.55!important;filter:saturate(.6)}.su-rt-answer-picked{outline:5px solid #111!important;outline-offset:-7px}.su-rt-player-notice{position:fixed;left:50%;bottom:20px;z-index:190;transform:translateX(-50%);max-width:calc(100vw - 24px);padding:10px 16px;border:2px solid #111;border-radius:12px;background:#fff;color:#111;font:800 13px/1.4 system-ui,sans-serif;box-shadow:3px 3px 0 #111}.su-rt-phase-options .su-rt-phase-option:nth-child(3){color:#FFFFFF!important;background:#EAB308!important;border-color:#111!important}.su-rt-phase-options .su-rt-phase-option:nth-child(3) *{color:#FFFFFF!important;fill:#FFFFFF!important;stroke:#FFFFFF!important}.su-rt-phase-options .su-rt-phase-option:nth-child(3) b{background:rgba(0,0,0,.25)!important;color:#FFFFFF!important;border:1px solid rgba(255,255,255,.8)!important}.p-card[data-pcard='2'],.p-card[data-pcard='2'] *,.host-opt-chip:nth-child(3),.host-opt-chip:nth-child(3) *{color:#FFFFFF!important;fill:#FFFFFF!important;stroke:#FFFFFF!important}.p-card[data-pcard='2'],.host-opt-chip:nth-child(3){background:#EAB308!important}";
    document.head.appendChild(style);
    var hud=document.querySelector(".hud-right") || document.querySelector(".hud-bar");
    if(hud){ connectionEl=document.createElement("span");connectionEl.className="su-rt-connection";connectionEl.textContent="Menghubungkan";connectionEl.dataset.state="connecting";hud.appendChild(connectionEl); }
    overlay=document.createElement("div");overlay.className="su-rt-phase";overlay.id="skillupRealtimePhase";overlay.style.display="none";
    var card=document.createElement("div");card.className="su-rt-phase-card";
    var title=document.createElement("div");title.className="su-rt-phase-title";title.id="suRtPhaseTitle";
    var question=document.createElement("div");question.className="su-rt-phase-question";question.id="suRtPhaseQuestion";
    var count=document.createElement("div");count.className="su-rt-phase-count";count.id="suRtPhaseCount";
    var options=document.createElement("div");options.className="su-rt-phase-options";options.id="suRtPhaseOptions";
    var wait=document.createElement("div");wait.className="su-rt-phase-wait";wait.id="suRtPhaseWait";
    card.append(title,question,count,options,wait);overlay.appendChild(card);document.body.appendChild(overlay);
  }
  function avatarMap(players){
    var map=Object.create(null);
    (players||[]).forEach(function(p){
      var key=String(p.name||"");
      if(!map[key])map[key]=[];
      map[key].push(p.avatar_json||{});
    });
    window.__SKILLUP_REMOTE_AVATARS__=map;
  }
  function drawAvatars(players){
    if(!window.__SKILLUP_AVATAR__ || typeof window.__SKILLUP_AVATAR__.renderSVG!=="function") return;
    var map=window.__SKILLUP_REMOTE_AVATARS__||{};
    var fallback=typeof window.__SKILLUP_AVATAR__.load==="function"?window.__SKILLUP_AVATAR__.load():{};
    function svgFor(name,rank,size,used){
      var key=String(name||"");var list=map[key];var slot=used[key]||0;used[key]=slot+1;
      var cfg=Array.isArray(list)?(list[Math.min(slot,list.length-1)]||fallback||{}):(list||fallback||{});
      if(!cfg.skin || !window.__SKILLUP_AVATAR__.skins || !window.__SKILLUP_AVATAR__.skins[cfg.skin]) cfg=fallback||{};
      var expression=rank===1?"champion":rank===2?"happy":rank===3?"hyped":(cfg.expression||"focus");
      return window.__SKILLUP_AVATAR__.renderSVG(cfg,expression,size);
    }
    var used=Object.create(null);
    document.querySelectorAll("#podiumStage .pod-col").forEach(function(col,index){
      var el=col.querySelector(".pod-avatar");if(!el||el.dataset.skillupAvatarReady==="1")return;
      var name=(col.querySelector(".pod-name")||{}).textContent||"";
      var rank=parseInt((col.querySelector(".pod-step")||{}).textContent,10)||index+1;
      el.style.cssText="background:transparent;border:0;box-shadow:none;width:"+(rank===1?78:66)+"px;height:"+(rank===1?78:66)+"px;";
      el.dataset.skillupAvatarReady="1";el.innerHTML=svgFor(name,rank,rank===1?78:66,used);
    });
    document.querySelectorAll(".pod-ug-row").forEach(function(row,index){
      var el=row.querySelector(".pod-ug-avatar");if(!el||el.dataset.skillupAvatarReady==="1")return;
      var nameEl=row.querySelector(".pod-ug-left span:last-child");var name=nameEl?nameEl.textContent:"";
      el.style.cssText="background:transparent;border:0;width:34px;height:34px;";
      el.dataset.skillupAvatarReady="1";el.innerHTML=svgFor(name,index+4,34,used);
    });
    var towerUsed=Object.create(null);
    document.querySelectorAll(".tower-lane").forEach(function(lane,index){
      var el=lane.querySelector(".player-avatar");if(!el||el.dataset.skillupAvatarReady==="1")return;
      var name=(lane.querySelector(".tower-name")||{}).textContent||"";
      el.style.cssText="background:transparent;border:0;box-shadow:none;width:48px;height:48px;";
      el.dataset.skillupAvatarReady="1";el.innerHTML=svgFor(name,index+1,48,towerUsed);
    });
  }
  function modePlayers(players,room,reveal){
    var mode=room.mode||"higher";
    return (players||[]).map(function(p,index){
      var progress=Math.max(0,Number(p.progress_value||0));
      var color=p.color||COLORS[index%COLORS.length];
      var item={id:p.id,name:p.name,init:p.init||String(p.name||"P").slice(0,1).toUpperCase(),color:color,streak:Number(p.streak||0),score:Number(p.score||0)};
      if(mode==="higher"){
        item.blocks=Array.from({length:Math.min(progress,60)},function(_,i){return{h:1,w:82,isNew:false,color:color,tier:"Realtime"};});
      }else if(mode==="sail"){
        item.sail=COLORS[(index+2)%COLORS.length];item.dist=progress;item.lastGain=0;item.laneY=9+(((index*37)%29)/28)*82;item.bobDelay=((index*.27)%2.4).toFixed(2);
      }else if(mode==="chicken"){
        var birdTiers=typeof BIRD_TIERS!=="undefined"&&Array.isArray(BIRD_TIERS)?BIRD_TIERS:[];
        item.chickens=progress;item.points=Number(p.score||0);item.birds=Array.from({length:Math.min(progress,5)},function(_,i){return birdTiers.length?birdTiers[i%birdTiers.length]:{id:"chick",label:"Ayam",pts:100,color:"#FACC15"};});
        item.lastStatus=reveal&&p.last_answer_correct?"got":"";item.lastBird=item.birds[item.birds.length-1]||null;
      }else{
        var oreTiers=typeof ORE_TIERS!=="undefined"?Object.values(ORE_TIERS):[];
        item.items=Array.from({length:Math.min(progress,6)},function(_,i){return oreTiers.length?oreTiers[i%oreTiers.length]:{id:"ore",label:"Mineral",pts:100,color:"#67E8F9"};});
        item.points=Number(p.score||0);item.lastStatus="";item.lastOre=item.items[item.items.length-1]||null;
      }
      return item;
    });
  }
  function setOverlay(snapshot,seconds){
    ensureStyles();
    var room=snapshot.room||{};var status=room.status;var idx=Number(room.current_q_idx||0);
    var q=ROLE==="host"?(snapshot.questions||[])[idx]:snapshot.question;
    if(!q && ROLE==="player" && snapshot.question) q=snapshot.question;
    var isReading=status==="reading";
    overlay.style.display=isReading?"flex":"none";
    if(!isReading)return;
    document.getElementById("suRtPhaseTitle").textContent=ROLE==="host"?"BACA SOAL · SOAL "+(idx+1):"FASE BACA SOAL";
    document.getElementById("suRtPhaseQuestion").textContent=ROLE==="host"?(q&&q.q||"Soal sedang disiapkan"):"Perhatikan soal pada layar Host.";
    document.getElementById("suRtPhaseCount").textContent=String(seconds);
    var optionsEl=document.getElementById("suRtPhaseOptions");optionsEl.innerHTML="";
    if(ROLE==="host" && q && Array.isArray(q.opts)){
      q.opts.forEach(function(option,i){
        var row=document.createElement("div");row.className="su-rt-phase-option";row.style.background=CARD_COLORS[i%CARD_COLORS.length];row.style.color="#fff";
        var n=document.createElement("b");n.textContent=String(i+1);var text=document.createElement("span");text.textContent=String(option);
        if(i===2){row.style.background="#EAB308";row.style.color="#FFFFFF";n.style.color="#FFFFFF";n.style.background="rgba(0,0,0,.25)";}
        row.append(n,text);optionsEl.appendChild(row);
      });
    }
    document.getElementById("suRtPhaseWait").textContent=ROLE==="host"?"Pemain bersiap menjawab setelah hitung mundur selesai.":"Kartu jawaban akan aktif setelah fase baca selesai.";
  }
  function feedback(reveal){
    if(ROLE!=="player" || !reveal)return;
    var box=document.getElementById("playerFeedback");if(!box)return;
    var title=document.getElementById("fbTitle");var desc=document.getElementById("fbDesc");
    if(title)title.textContent=reveal.answered?(reveal.is_correct?"JAWABAN BENAR":"JAWABAN BELUM TEPAT"):"WAKTU HABIS";
    if(desc)desc.textContent=reveal.answered?("Poin diperoleh: "+Number(reveal.points_awarded||0)):"Kamu belum mengirim jawaban pada soal ini.";
    box.className="p-feedback "+(reveal.is_correct?"is-good":"is-bad");box.classList.remove("hidden");
  }
  function applySnapshot(snapshot){
    if(!snapshot || typeof state==="undefined" || typeof QUESTIONS==="undefined")return;
    current=snapshot;var room=snapshot.room||{};var idx=Math.max(0,Number(room.current_q_idx||0));
    clearLocalTimers();
    var rawQuestions;
    if(ROLE==="host") rawQuestions=(snapshot.questions||[]).map(function(q){return{q:String(q.q||""),opts:Array.isArray(q.opts)?q.opts.slice():[],ans:Number(q.ans||0)};});
    else{
      var q=snapshot.question||{q:"Menunggu soal...",opts:["Opsi 1","Opsi 2"],ans:0};
      var total=Math.max(1,Number(snapshot.question_count||1));
      var optTotal=Math.max(2,Number(room.option_count||4));
      var fallbackOpts=Array.from({length:optTotal},function(_,i){return"Opsi "+(i+1);});
      rawQuestions=Array.from({length:total},function(){return{q:"Soal belum aktif",opts:fallbackOpts.slice(),ans:0};});
      rawQuestions[idx]={q:String(q.q||""),opts:(Array.isArray(q.opts)&&q.opts.length>=2)?q.opts.slice():fallbackOpts.slice(),ans:0};
      if(snapshot.reveal)rawQuestions[idx].ans=Number(snapshot.reveal.correct_index||0);
    }
    if(rawQuestions.length)QUESTIONS.splice(0,QUESTIONS.length,...rawQuestions);
    state.qIdx=idx;state.optCount=Math.max(2,Number(room.option_count||4));
    state.role=ROLE;state.timer=15;state.reading=room.status==="reading";
    state.reveal=room.status==="reveal"||room.status==="finished";
    state.answered=ROLE==="player"?(Boolean(snapshot.my_answer)||Boolean(snapshot.reveal&&snapshot.reveal.answered)):state.reveal;
    if(room.mode==="chicken" && typeof BIRD_TIERS!=="undefined" && typeof buildBirdTiers==="function")BIRD_TIERS=buildBirdTiers(rawQuestions.length);
    var players=modePlayers(snapshot.players||[],room,state.reveal);
    if(ROLE==="player"){
      players.sort(function(a,b){return a.id==="you"?-1:b.id==="you"?1:0;});
      if(players[0])players[0].id="you";
    }
    state.players=players;
    avatarMap(snapshot.players||[]);
    if(typeof renderAll==="function"){try{renderAll(false);}catch(e){try{renderAll();}catch(ignore){}}}
    drawAvatars(snapshot.players||[]);
    if(connectionEl){var con=snapshot.connection||"connecting";connectionEl.textContent=con==="online"?"Online":con==="offline"?"Offline":"Menghubungkan";connectionEl.dataset.state=con;}
    var gate=document.getElementById("fsGate");
    if(gate && snapshot.role===ROLE){
      // A live phase must not be hidden behind the prototype's local fullscreen gate.
      // The HUD fullscreen control remains available after the gate is dismissed.
      if(room.status!=="lobby") gate.classList.add("hidden");
      else if(!gate.classList.contains("hidden")){
        var gateNotice=gate.querySelector(".fs-sub");if(gateNotice && ROLE==="player")gateNotice.textContent="Terhubung ke room. Layar akan menampilkan fase quiz saat Host memulai.";
      }
    }
    if(state.reveal)feedback(snapshot.reveal);
    if(room.status==="finished"){
      overlay.style.display="none";
      if(!window.__SKILLUP_RT_VICTORY_SHOWN__ && typeof showVictory==="function"){
        window.__SKILLUP_RT_VICTORY_SHOWN__=true;
        try{showVictory();}catch(e){console.error(e);}
      }
      setTimeout(function(){drawAvatars(snapshot.players||[]);},80);
    }else window.__SKILLUP_RT_VICTORY_SHOWN__=false;
    updatePhaseUI();
  }
  function updatePhaseUI(){
    if(!current || typeof state==="undefined")return;
    var room=current.room||{};var status=room.status;var offset=Number(current.serverOffsetMs||0);
    if(status==="reading"){
      var start=Date.parse(room.phase_started_at||"");var remaining=Math.max(0,Math.ceil((start+5000-(Date.now()+offset))/1000));
      setOverlay(current,remaining||1);
      state.reading=true;state.answered=false;state.timer=15;
    }else{
      overlay.style.display="none";
      state.reading=false;
      if(status==="answering"){
        var began=Date.parse(room.question_started_at||"");var left=Math.max(0,Math.ceil((began+15000-(Date.now()+offset))/1000));
        state.timer=left;
      }else state.timer=0;
      if(typeof updateTimerUI==="function")updateTimerUI();
    }
    document.querySelectorAll(".p-card[data-pcard]").forEach(function(card){
      var locked=ROLE!=="player"||status!=="answering"||state.answered;
      card.disabled=locked;card.classList.toggle("su-rt-answer-locked",locked);
      if(state.answered && current.my_answer && Number(card.dataset.pcard)===Number(current.my_answer.option_index))card.classList.add("su-rt-answer-picked");
    });
  }
  function tick(){
    if(!current)return;
    if(current.room && current.room.status==="reading"){
      var start=Date.parse(current.room.phase_started_at||"");var remaining=Math.max(0,Math.ceil((start+5000-localNow())/1000));
      var count=document.getElementById("suRtPhaseCount");if(count)count.textContent=String(remaining);
    }else if(current.room && current.room.status==="answering"){
      var began=Date.parse(current.room.question_started_at||"");var left=Math.max(0,Math.ceil((began+15000-localNow())/1000));
      state.timer=left;if(typeof updateTimerUI==="function")updateTimerUI();
    }
  }
  ensureStyles();
  document.addEventListener("click",function(event){
    var target=event.target;
    var card=target && target.closest ? target.closest(".p-card[data-pcard]") : null;
    if(card){
      if(ROLE!=="player")return;
      event.preventDefault();event.stopImmediatePropagation();
      if(!current || !current.room || current.room.status!=="answering" || selected || state.answered)return;
      selected=true;state.answered=true;
      document.querySelectorAll(".p-card").forEach(function(el){el.disabled=true;el.classList.add("su-rt-answer-locked");});
      card.classList.add("su-rt-answer-picked");
      send({type:"answer",optionIndex:Number(card.dataset.pcard)});
      var note=document.createElement("div");note.className="su-rt-player-notice";note.textContent="Jawaban terkirim. Menunggu hasil dari Host.";document.body.appendChild(note);setTimeout(function(){note.remove();},1700);
      return;
    }
    var nextButton=target && target.closest ? target.closest("#hostNextBtn,#fbNextBtn") : null;
    if(ROLE==="host" && nextButton){
      event.preventDefault();event.stopImmediatePropagation();send({type:"next"});return;
    }
    var gateTarget=target && target.closest ? target.closest("#fsEnterBtn,#fsSkipBtn,#fsGate") : null;
    if(gateTarget){
      event.preventDefault();event.stopImmediatePropagation();
      if(gateTarget.id!=="fsSkipBtn" && document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(function(){});
      var gate=document.getElementById("fsGate");if(gate)gate.classList.add("hidden");
    }
  },true);
  window.addEventListener("message",function(event){
    if(event.source!==window.parent || !event.data)return;
    if(event.data.type==="skillup:connection"){
      var status=event.data.status||"connecting";
      if(connectionEl){connectionEl.textContent=status==="online"?"Online":status==="offline"?"Offline":"Menghubungkan";connectionEl.dataset.state=status;}
      return;
    }
    if(event.data.type!=="skillup:realtime")return;
    selected=false;applySnapshot(event.data.payload);
  });
  if(typeof window.gsap!=="undefined"){
    try{window.gsap.set(".fs-card",{transformOrigin:"50% 50%"});}catch(e){}
  }
  var podiumRoot=document.getElementById("victoryOverlay")||document.body;
  new MutationObserver(function(){if(current)drawAvatars(current.players||[]);}).observe(podiumRoot,{childList:true,subtree:true});
  ticker=setInterval(tick,200);
})();
</script>`;
  }

  const api = {
    enabled: CONFIGURED,
    mode: CONFIGURED ? "supabase" : "local",
    get status() { return session.status; },
    get role() { return session.role; },
    get session() { return currentSnapshot(); },
    on,
    randomPin,
    createRoom,
    joinRoom,
    startRoom,
    nextQuestion,
    submitAnswer,
    attachGameFrame,
    iframeBridgeScript,
    refresh: refreshState,
    disconnect: closeChannels
  };
  window.SkillupRealtime = api;
  updateConnectionLabels();
  if (!CONFIGURED) {
    console.info("Skill.up Realtime: konfigurasi Supabase belum diisi; aplikasi menggunakan simulasi lokal.");
  } else if (!SDK_AVAILABLE) {
    console.error("Skill.up Realtime: Supabase JS tidak tersedia; multiplayer tidak akan dialihkan ke simulasi lokal.");
  }
})();
