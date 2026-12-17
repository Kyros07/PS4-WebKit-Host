
(function () {
  "use strict";

  function fetchWithTimeout(url, timeout) {
    return new Promise(function (resolve, reject) {
      var finished = false;

      var timer = setTimeout(function () {
        if (!finished) {
          finished = true;
          reject(new Error("Request timeout"));
        }
      }, timeout);

      fetch(url).then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      }).then(function (content) {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          resolve(content);
        }
      }).catch(function (error) {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          reject(error);
        }
      });
    });
  }

  window.ReliabilityDiagnostic = {
    run: function () {
      var results = [];

      function add(name, status, detail) {
        results.push({
          name: name,
          status: status,
          detail: detail || ""
        });
      }

      function storageTest() {
        var key = "__ps4_reliability_test__";
        var passed = true;

        try {
          for (var i = 0; i < 5; i++) {
            localStorage.setItem(key, "test-" + i);

            if (localStorage.getItem(key) !== "test-" + i) {
              passed = false;
              break;
            }
          }

          localStorage.removeItem(key);

          add(
            "Repeated Storage Operations",
            passed ? "PASSED" : "FAILED",
            "5 write/read cycles"
          );
        } catch (error) {
          add("Repeated Storage Operations", "ERROR", error.message);
        }
      }

      function timerTest() {
        return new Promise(function (resolve) {
          var start = Date.now();

          setTimeout(function () {
            var elapsed = Date.now() - start;

            add(
              "JavaScript Timer",
              elapsed >= 0 ? "PASSED" : "FAILED",
              "Elapsed: " + elapsed + " ms"
            );

            resolve();
          }, 100);
        });
      }

      function assetTest() {
        var start = Date.now();

        return fetchWithTimeout("./README.md", 10000)
          .then(function (content) {
            add(
              "README Loading",
              content.length > 0 ? "PASSED" : "FAILED",
              "Characters: " + content.length +
                " | Time: " + (Date.now() - start) + " ms"
            );
          })
          .catch(function (error) {
            add("README Loading", "FAILED", error.message);
          });
      }

      function jsonTest() {
        var start = Date.now();

        return fetchWithTimeout(
          "./diagnostics/fetch-test.json",
          10000
        ).then(function (content) {
          var data = JSON.parse(content);

          var valid =
            data.project === "PS4-WebKit-Host" &&
            data.firmware === "14.04" &&
            data.status === "SUCCESS";

          add(
            "JSON Resource Loading",
            valid ? "PASSED" : "FAILED",
            "Time: " + (Date.now() - start) + " ms"
          );
        }).catch(function (error) {
          add("JSON Resource Loading", "FAILED", error.message);
        });
      }

      function repeatedFetchTest() {
        var count = 0;

        function next() {
          if (count >= 3) {
            add(
              "Repeated Asset Requests",
              "PASSED",
              "3 consecutive requests completed"
            );
            return Promise.resolve();
          }

          count++;

          return fetchWithTimeout("./README.md", 10000)
            .then(function (content) {
              if (!content.length) {
                throw new Error("Empty response");
              }
              return next();
            })
            .catch(function (error) {
              add(
                "Repeated Asset Requests",
                "FAILED",
                "Request " + count + ": " + error.message
              );
            });
        }

        return next();
      }

      function errorHandlingTest() {
        try {
          JSON.parse("{invalid-json}");

          add(
            "Error Handling",
            "FAILED",
            "Invalid JSON was not rejected"
          );
        } catch (error) {
          add(
            "Error Handling",
            "PASSED",
            "Invalid JSON exception handled"
          );
        }
      }

      storageTest();
      errorHandlingTest();

      return timerTest()
        .then(assetTest)
        .then(jsonTest)
        .then(repeatedFetchTest)
        .then(function () {
          return results;
        });
    }
  };
})();
