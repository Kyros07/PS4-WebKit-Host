
(function () {
  "use strict";

  function result(name, status, detail) {
    return {
      name: name,
      status: status,
      detail: detail || ""
    };
  }

  function runCheck(name, callback) {
    try {
      var output = callback();

      return result(
        name,
        output.status,
        output.detail
      );
    } catch (error) {
      return result(
        name,
        "ERROR",
        error && error.message
          ? error.message
          : "Unknown error"
      );
    }
  }

  window.WebKitDiagnostic = {
    run: function () {
      var results = [];

      // 1. Promise API
      results.push(runCheck("Promise", function () {
        if (typeof Promise === "undefined" ||
            typeof Promise.resolve !== "function") {
          return {
            status: "UNAVAILABLE",
            detail: "Promise API unavailable"
          };
        }

        var value = Promise.resolve("PS4-WebKit");

        return {
          status: value && typeof value.then === "function"
            ? "PASSED"
            : "FAILED",
          detail: "Promise.resolve returned a thenable"
        };
      }));

      // 2. TypedArray
      results.push(runCheck("TypedArray", function () {
        if (typeof Uint8Array === "undefined") {
          return {
            status: "UNAVAILABLE",
            detail: "Uint8Array unavailable"
          };
        }

        var data = new Uint8Array(3);
        data[0] = 14;
        data[1] = 4;
        data[2] = 20;

        var passed =
          data.length === 3 &&
          data[0] === 14 &&
          data[1] === 4 &&
          data[2] === 20;

        return {
          status: passed ? "PASSED" : "FAILED",
          detail: "TypedArray write/read operation"
        };
      }));

      // 3. JSON
      results.push(runCheck("JSON", function () {
        var original = {
          project: "PS4-WebKit-Host",
          firmware: "14.04",
          passed: true
        };

        var parsed = JSON.parse(JSON.stringify(original));

        var passed =
          parsed.project === original.project &&
          parsed.firmware === original.firmware &&
          parsed.passed === true;

        return {
          status: passed ? "PASSED" : "FAILED",
          detail: "JSON serialization and parsing"
        };
      }));

      // 4. Fetch API
      results.push(runCheck("Fetch API", function () {
        var available = typeof window.fetch === "function";

        return {
          status: available ? "SUPPORTED" : "UNAVAILABLE",
          detail: available
            ? "Fetch function available; network tested separately"
            : "Fetch API unavailable"
        };
      }));

      // 5. WebCrypto
      results.push(runCheck("WebCrypto", function () {
        var available = !!(
          window.crypto &&
          window.crypto.subtle &&
          typeof window.crypto.subtle.digest === "function"
        );

        return {
          status: available ? "SUPPORTED" : "UNAVAILABLE",
          detail: available
            ? "SubtleCrypto digest API available"
            : "SubtleCrypto digest unavailable"
        };
      }));

      // 6. Web Workers
      results.push(runCheck("Web Workers", function () {
        var available = typeof window.Worker === "function";

        return {
          status: available ? "SUPPORTED" : "UNAVAILABLE",
          detail: available
            ? "Worker constructor available"
            : "Worker API unavailable"
        };
      }));

      // 7. WebSocket
      results.push(runCheck("WebSocket", function () {
        var available = typeof window.WebSocket === "function";

        return {
          status: available ? "SUPPORTED" : "UNAVAILABLE",
          detail: available
            ? "WebSocket constructor available"
            : "WebSocket unavailable"
        };
      }));

      // 8. Local Storage
      results.push(runCheck("Local Storage", function () {
        if (!window.localStorage) {
          return {
            status: "UNAVAILABLE",
            detail: "Local Storage unavailable"
          };
        }

        var key = "__ps4_webkit_feature_v11__";
        var passed = false;

        try {
          localStorage.setItem(key, "14.04");

          passed = localStorage.getItem(key) === "14.04";
        } finally {
          localStorage.removeItem(key);
        }

        return {
          status: passed ? "PASSED" : "FAILED",
          detail: "Storage write/read/remove operation"
        };
      }));

      // 9. WebAssembly
      results.push(runCheck("WebAssembly", function () {
        var available = typeof window.WebAssembly !== "undefined";

        return {
          status: available ? "SUPPORTED" : "UNAVAILABLE",
          detail: available
            ? "WebAssembly API available"
            : "WebAssembly unavailable"
        };
      }));

      // 10. WebGL
      results.push(runCheck("WebGL", function () {
        var canvas = document.createElement("canvas");
        var context = canvas.getContext("webgl");

        if (!context) {
          return {
            status: "UNAVAILABLE",
            detail: "WebGL context unavailable"
          };
        }

        var version = context.getParameter(
          context.VERSION
        );

        return {
          status: version ? "PASSED" : "FAILED",
          detail: version || "WebGL version unavailable"
        };
      }));

      // 11. IndexedDB
      results.push(runCheck("IndexedDB", function () {
        var available = !!(
          window.indexedDB &&
          typeof window.indexedDB.open === "function"
        );

        return {
          status: available ? "SUPPORTED" : "UNAVAILABLE",
          detail: available
            ? "IndexedDB open API available"
            : "IndexedDB unavailable"
        };
      }));

      return results;
    }
  };
})();
