/**
 * NEXO Sports — Lightweight Firestore Crowd Voting Bridge (Zero External SDK)
 * Uses Firebase Firestore REST API (`documents:commit` atomic increments + GET).
 * Gracefully falls back to local browser voting until Firestore is enabled on `nexo-sports-web`.
 */
(function () {
  const PROJECT_ID = "nexo-sports-web";
  const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
  const COLLECTION = "nexo_polls";

  let status = "local"; // "live" | "local" | "offline"
  let totals = {}; // { [docId]: { [fieldKey]: number } }
  let onUpdateCb = null;

  function isHttp() {
    try {
      return window.location && (window.location.protocol === "http:" || window.location.protocol === "https:");
    } catch (e) {
      return false;
    }
  }

  function sanitizeField(key) {
    return String(key || "").replace(/[^a-zA-Z0-9_]/g, "_");
  }

  function parseDocFields(doc) {
    const out = {};
    const fields = (doc && doc.fields) || {};
    Object.keys(fields).forEach((k) => {
      const f = fields[k];
      if (f && f.integerValue !== undefined) out[k] = Number(f.integerValue) || 0;
      else if (f && f.doubleValue !== undefined) out[k] = Number(f.doubleValue) || 0;
    });
    return out;
  }

  function docIdFromName(name) {
    if (!name) return "";
    const parts = name.split("/");
    return parts[parts.length - 1] || "";
  }

  function fetchTotals() {
    if (!isHttp() || typeof fetch !== "function") {
      status = "local";
      if (onUpdateCb) onUpdateCb(totals, status);
      return Promise.resolve(false);
    }

    return fetch(`${BASE_URL}/${COLLECTION}?pageSize=50`, { cache: "no-store" })
      .then((res) => {
        if (res.status === 404 || res.status === 403) {
          status = "local";
          if (onUpdateCb) onUpdateCb(totals, status);
          return false;
        }
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        if (!data || typeof data !== "object") return false;
        const next = {};
        (data.documents || []).forEach((doc) => {
          const id = docIdFromName(doc.name);
          if (id) next[id] = parseDocFields(doc);
        });
        totals = next;
        status = "live";
        if (onUpdateCb) onUpdateCb(totals, status);
        return true;
      })
      .catch(() => {
        if (status !== "live") status = "local";
        if (onUpdateCb) onUpdateCb(totals, status);
        return false;
      });
  }

  function applyDelta(docId, deltas) {
    // deltas: { fieldKey: +1 or -1 }
    const safeDoc = sanitizeField(docId);
    if (!totals[safeDoc]) totals[safeDoc] = {};
    Object.keys(deltas).forEach((k) => {
      const sk = sanitizeField(k);
      totals[safeDoc][sk] = Math.max(0, (totals[safeDoc][sk] || 0) + deltas[k]);
    });
    if (onUpdateCb) onUpdateCb(totals, status);

    if (!isHttp() || typeof fetch !== "function") {
      return Promise.resolve(false);
    }

    const fieldTransforms = Object.keys(deltas)
      .filter((k) => deltas[k] !== 0)
      .map((k) => ({
        fieldPath: sanitizeField(k),
        increment: { integerValue: String(deltas[k]) }
      }));

    if (!fieldTransforms.length) return Promise.resolve(true);

    const body = {
      writes: [
        {
          transform: {
            document: `projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}/${safeDoc}`,
            fieldTransforms: fieldTransforms
          }
        }
      ]
    };

    return fetch(`${BASE_URL}:commit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
      .then((res) => {
        if (res.ok) {
          status = "live";
          if (onUpdateCb) onUpdateCb(totals, status);
          return true;
        }
        status = "local";
        if (onUpdateCb) onUpdateCb(totals, status);
        return false;
      })
      .catch(() => {
        return false;
      });
  }

  function getCount(docId, fieldKey) {
    const safeDoc = sanitizeField(docId);
    const sk = sanitizeField(fieldKey);
    return (totals[safeDoc] && totals[safeDoc][sk]) || 0;
  }

  window.nexoVotesCloud = {
    init: function (cb) {
      onUpdateCb = cb;
      fetchTotals();
      if (isHttp()) {
        setInterval(fetchTotals, 15000);
      }
    },
    refresh: fetchTotals,
    applyDelta: applyDelta,
    getCount: getCount,
    getStatus: function () {
      return status;
    }
  };
})();
