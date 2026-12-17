
(function (window) {
  "use strict";

  function runModule(name, moduleObject) {
    try {
      if (!moduleObject || typeof moduleObject.run !== "function") {
        throw new Error("Modul tidak tersedia.");
      }

      return moduleObject.run();
    } catch (error) {
      return [{
        name: name,
        status: "ERROR",
        detail: error.message
      }];
    }
  }

  function summarize(results) {
    var summary = {
      total: results.length,
      passed: 0,
      supported: 0,
      unavailable: 0,
      failed: 0,
      errors: 0,
      info: 0
    };

    results.forEach(function (item) {
      switch (item.status) {
        case "PASSED":
          summary.passed++;
          break;

        case "SUPPORTED":
          summary.supported++;
          break;

        case "UNAVAILABLE":
          summary.unavailable++;
          break;

        case "FAILED":
          summary.failed++;
          break;

        case "ERROR":
          summary.errors++;
          break;

        case "INFO":
          summary.info++;
          break;
      }
    });

    return summary;
  }

  function run() {
    var report = {
      project: "PS4-WebKit-Host",
      reportVersion: "1.2",
      targetFirmware: "14.04",
      generatedAt: new Date().toISOString(),

      browser: {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screen: screen.width + "x" + screen.height
      },

      modules: {},
      results: [],
      summary: null
    };

    report.modules.webkit = runModule(
      "WebKit Diagnostic",
      window.WebKitDiagnostic
    );

    report.modules.runtime = runModule(
      "Runtime Diagnostic",
      window.RuntimeDiagnostic
    );

    report.modules.environment = runModule(
      "Environment Diagnostic",
      window.EnvironmentDiagnostic
    );

    var reliability = runModule(
      "Reliability Diagnostic",
      window.ReliabilityDiagnostic
    );

    return Promise.resolve(reliability).then(function (results) {
      report.modules.reliability = results;

      report.results = []
        .concat(report.modules.webkit)
        .concat(report.modules.runtime)
        .concat(report.modules.environment)
        .concat(report.modules.reliability);

      report.summary = summarize(report.results);

      return report;
    });
  }

  window.CompatibilityReport = {
    run: run
  };

})(window);
