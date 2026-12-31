/* ==========================================================================
   Guide de l’IA locale — scripts du thème
   Synchronise le thème Giscus avec le schéma clair / sombre de Material.
   ========================================================================== */

(function () {
  "use strict";

  var GISCUS_ORIGIN = "https://giscus.app";
  var THEMES = {
    default: "light",
    slate: "transparent_dark"
  };
  var syncedFrames = new WeakMap();

  function currentScheme() {
    var active = document.querySelector('[data-md-component="palette"] input:checked');
    if (active) {
      return active.getAttribute("data-md-color-scheme") || "default";
    }

    if (typeof window.__md_get === "function") {
      var palette = window.__md_get("__palette");
      if (palette && palette.color && typeof palette.color === "object" && palette.color.scheme) {
        return palette.color.scheme;
      }
    }

    return document.body.getAttribute("data-md-color-scheme") || "default";
  }

  function giscusTheme() {
    return THEMES[currentScheme()] || THEMES.default;
  }

  function postTheme(frame, theme) {
    if (!frame || !frame.contentWindow) {
      return;
    }
    frame.contentWindow.postMessage(
      { giscus: { setConfig: { theme: theme } } },
      GISCUS_ORIGIN
    );
  }

  function frameTheme(frame) {
    try {
      return new URL(frame.src, window.location.href).searchParams.get("theme");
    } catch (error) {
      return null;
    }
  }

  function syncFrame(frame, force) {
    var theme = giscusTheme();
    if (!force && syncedFrames.get(frame) === theme) {
      return;
    }
    syncedFrames.set(frame, theme);
    if (frameTheme(frame) !== theme) {
      postTheme(frame, theme);
    }
  }

  function syncGiscus() {
    var theme = giscusTheme();
    var script = document.querySelector('script[src*="giscus.app/client.js"]');
    if (script) {
      // Lu par client.js au moment de son exécution (script async).
      script.setAttribute("data-theme", theme);
    }
    var frame = document.querySelector("iframe.giscus-frame");
    if (frame) {
      syncFrame(frame);
    }
  }

  function bindFrame(frame) {
    if (!frame || frame.dataset.gxThemeBound === "1") {
      return;
    }
    // Le thème initial peut être obsolète si l’iframe a été créée avant un changement.
    frame.dataset.gxThemeBound = "1";
    frame.addEventListener("load", function () {
      syncFrame(frame, true);
    });
    syncFrame(frame);
  }

  function observeFrames() {
    var existing = document.querySelector("iframe.giscus-frame");
    if (existing) {
      bindFrame(existing);
    }

    if (typeof MutationObserver === "undefined") {
      return;
    }

    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (!node || node.nodeType !== 1) {
            continue;
          }
          if (node.matches && node.matches("iframe.giscus-frame")) {
            bindFrame(node);
          } else if (node.querySelector) {
            var nested = node.querySelector("iframe.giscus-frame");
            if (nested) {
              bindFrame(nested);
            }
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    syncGiscus();

    var palette = document.querySelector('[data-md-component="palette"]');
    if (palette && palette.dataset.gxThemeBound !== "1") {
      palette.dataset.gxThemeBound = "1";
      palette.addEventListener("change", syncGiscus);
    }

    observeFrames();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

// Les vérifications restent enregistrées uniquement dans ce navigateur.
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("input[data-gx-check]").forEach(function (input) {
    var key = "guide-ia:check:" + input.dataset.gxCheck;
    try {
      input.checked = localStorage.getItem(key) === "1";
    } catch (error) {
      // Les cases restent utilisables si le stockage local est indisponible.
    }
    input.addEventListener("change", function () {
      try {
        if (input.checked) localStorage.setItem(key, "1");
        else localStorage.removeItem(key);
      } catch (error) {
        // La sélection reste utilisable pendant la lecture de la page.
      }
    });
  });
});
