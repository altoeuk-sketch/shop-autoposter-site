(function () {
  var statusEl = document.getElementById("licence-status");
  var resultEl = document.getElementById("licence-result");
  var keyEl = document.getElementById("licence-key");
  var copyBtn = document.getElementById("copy-key");
  var downloadBtn = document.getElementById("download-app");
  var timeoutEl = document.getElementById("licence-timeout");
  var missingEl = document.getElementById("licence-missing");

  var params = new URLSearchParams(window.location.search);
  var txn = params.get("txn") || "";
  var started = Date.now();
  var limitMs = 3 * 60 * 1000;
  var timer = null;
  var licenceKey = "";

  function show(el) {
    if (el) el.hidden = false;
  }

  function hide(el) {
    if (el) el.hidden = true;
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function safeDownloadUrl(value) {
    if (!value || typeof value !== "string") return "";
    try {
      var url = new URL(value);
      if (url.protocol === "https:") return url.href;
    } catch (err) {
      return "";
    }
    return "";
  }

  function showLicence(data) {
    stop();
    licenceKey = String(data.licenceKey || "");
    keyEl.textContent = licenceKey;
    var downloadUrl = safeDownloadUrl(data.downloadUrl);
    if (downloadUrl) {
      downloadBtn.href = downloadUrl;
      show(downloadBtn);
    } else {
      hide(downloadBtn);
    }
    hide(statusEl);
    hide(timeoutEl);
    show(resultEl);
  }

  function showTimeout() {
    stop();
    hide(statusEl);
    hide(resultEl);
    show(timeoutEl);
  }

  function poll() {
    if (Date.now() - started >= limitMs) {
      showTimeout();
      return;
    }
    fetch(
      "https://shop-app-autoposter-licence.onrender.com/v1/checkout/licence?transactionId=" +
        encodeURIComponent(txn),
      { method: "GET", cache: "no-store" }
    )
      .then(function (response) {
        if (!response.ok) return null;
        return response.json();
      })
      .then(function (data) {
        if (!data || data.ok !== true || !data.licenceKey) return;
        showLicence(data);
      })
      .catch(function () {
        return null;
      });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!licenceKey || !navigator.clipboard) return;
      navigator.clipboard.writeText(licenceKey).then(function () {
        copyBtn.textContent = "Copied";
      }).catch(function () {
        copyBtn.textContent = "Copy";
      });
    });
  }

  if (!/^txn_[a-zA-Z0-9]+$/.test(txn)) {
    hide(statusEl);
    show(missingEl);
    return;
  }

  show(statusEl);
  poll();
  timer = setInterval(poll, 3000);
})();
