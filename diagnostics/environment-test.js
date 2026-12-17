
(function () {
  "use strict";

  function check(name, callback) {
    try {
      var result = callback();

      return {
        name: name,
        status: result.status || (result.value ? "PASSED" : "FAILED"),
        detail: result.detail || ""
      };
    } catch (error) {
      return {
        name: name,
        status: "ERROR",
        detail: error.message || "Unknown error"
      };
    }
  }

  window.EnvironmentDiagnostic = {
    run: function () {
      var results = [];

      results.push(check("Browser User Agent", function () {
        return {
          status: navigator.userAgent ? "PASSED" : "FAILED",
          detail: navigator.userAgent || "Unavailable"
        };
      }));

      results.push(check("Browser Language", function () {
        return {
          status: navigator.language ? "PASSED" : "FAILED",
          detail: navigator.language || "Unavailable"
        };
      }));

      results.push(check("Browser Platform", function () {
        return {
          status: navigator.platform ? "PASSED" : "UNAVAILABLE",
          detail: navigator.platform || "Not exposed"
        };
      }));

      results.push(check("Screen Information", function () {
        return {
          status: screen.width > 0 && screen.height > 0
            ? "PASSED" : "FAILED",
          detail: screen.width + " x " + screen.height
        };
      }));

      results.push(check("Document State", function () {
        return {
          status: document.readyState ? "PASSED" : "FAILED",
          detail: "Document state: " + document.readyState
        };
      }));

      results.push(check("DOM API", function () {
        return {
          status: typeof document.createElement === "function"
            ? "PASSED" : "FAILED",
          detail: "Document element creation"
        };
      }));

      results.push(check("Fetch API", function () {
        return {
          status: typeof window.fetch === "function"
            ? "PASSED" : "UNAVAILABLE",
          detail: "Fetch API availability"
        };
      }));

      results.push(check("Local Storage", function () {
        var key = "__ps4_environment_test__";
        localStorage.setItem(key, "ok");
        var value = localStorage.getItem(key);
        localStorage.removeItem(key);

        return {
          status: value === "ok" ? "PASSED" : "FAILED",
          detail: "Storage write and read"
        };
      }));

      results.push(check("HTTPS Context", function () {
        var secure = window.location.protocol === "https:";

        return {
          status: secure ? "PASSED" : "INFO",
          detail: "Protocol: " + window.location.protocol
        };
      }));

      results.push(check("Secure Context API", function () {
        return {
          status: typeof window.isSecureContext === "boolean"
            ? "PASSED" : "UNAVAILABLE",
          detail: typeof window.isSecureContext === "boolean"
            ? "Secure context: " + window.isSecureContext
            : "API not exposed by browser"
        };
      }));

      results.push(check("Performance API", function () {
        return {
          status: window.performance ? "PASSED" : "UNAVAILABLE",
          detail: window.performance
            ? "Performance API available"
            : "Performance API unavailable"
        };
      }));

      results.push(check("Web Crypto API", function () {
        return {
          status: window.crypto && window.crypto.subtle
            ? "PASSED" : "UNAVAILABLE",
          detail: window.crypto && window.crypto.subtle
            ? "SubtleCrypto available"
            : "SubtleCrypto unavailable"
        };
      }));

      return results;
    }
  };
})();
