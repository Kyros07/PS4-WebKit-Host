
(function () {
  "use strict";

  function check(name, test) {
    try {
      return {
        name: name,
        status: test() ? "SUPPORTED" : "UNAVAILABLE"
      };
    } catch (error) {
      return {
        name: name,
        status: "ERROR",
        detail: error.message
      };
    }
  }

  window.WebKitDiagnostic = {
    run: function () {
      return [
        check("Promise", function () {
          return typeof Promise !== "undefined";
        }),
        check("TypedArray", function () {
          return typeof Uint8Array !== "undefined";
        }),
        check("JSON", function () {
          return typeof JSON !== "undefined";
        }),
        check("Fetch", function () {
          return typeof fetch === "function";
        }),
        check("WebCrypto", function () {
          return !!(window.crypto && window.crypto.subtle);
        }),
        check("Web Workers", function () {
          return typeof Worker !== "undefined";
        }),
        check("WebSocket", function () {
          return typeof WebSocket !== "undefined";
        }),
        check("Local Storage", function () {
          return typeof localStorage !== "undefined";
        }),
        check("WebAssembly", function () {
          return typeof WebAssembly !== "undefined";
        }),
        check("WebGL", function () {
          var canvas = document.createElement("canvas");
          return !!canvas.getContext("webgl");
        }),
        check("IndexedDB", function () {
          return typeof indexedDB !== "undefined";
        })
      ];
    }
  };
})();
