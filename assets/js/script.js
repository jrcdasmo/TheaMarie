/*
Manual test checklist:
1) Open index.html and confirm cards render with no hardcoded HTML cards.
2) Change Category (All / Origins / Feb 14) and verify results update.
3) Type in Search and verify filtering checks title + fact text.
4) Toggle Dark mode, refresh page, and verify theme persists.
5) Toggle Favorite on multiple cards, refresh page, and verify favorites persist.
6) Click Copy and paste elsewhere to confirm fact text is copied.
7) Shrink/expand viewport to confirm 1-column mobile, then 2-3 columns on larger widths.
8) Open browser console and confirm there are no runtime errors.
*/

$(function () {
  var storageKeys = {
    theme: "valentineTheme",
    favorites: "valentineFavoriteIds"
  };

  var facts = [
    {
      id: "origins-1",
      topic: "origins",
      title: "More than one St. Valentine",
      text: "Early Christian records mention multiple martyrs named Valentine. Historians are not fully certain which story became the core of the holiday tradition.",
      sourceUrl: "https://www.britannica.com/topic/Valentines-Day"
    },
    {
      id: "origins-2",
      topic: "origins",
      title: "A martyr remembered by the Church",
      text: "The Roman Catholic calendar historically kept a feast day for St. Valentine. The liturgical observance predates modern romantic customs.",
      sourceUrl: "https://www.catholic.org/saints/saint.php?saint_id=159"
    },
    {
      id: "origins-3",
      topic: "origins",
      title: "Legend of secret marriages",
      text: "One popular story says Valentine secretly married couples despite imperial pressure. This is a later tradition and not confirmed by contemporary records.",
      sourceUrl: "https://www.history.com/topics/valentines-day/history-of-valentines-day-2"
    },
    {
      id: "origins-4",
      topic: "origins",
      title: "The prison letter tradition",
      text: "Another legend says Valentine signed a note 'from your Valentine' before execution. Scholars treat this as a pious story, not a verified historical document.",
      sourceUrl: "https://www.britannica.com/biography/Saint-Valentine"
    },
    {
      id: "origins-5",
      topic: "origins",
      title: "Medieval poetry boosted romance links",
      text: "By the late Middle Ages, writers such as Chaucer associated St. Valentine with courtly love. That literary connection helped shape later customs.",
      sourceUrl: "https://en.wikipedia.org/wiki/Valentine%27s_Day"
    },
    {
      id: "origins-6",
      topic: "origins",
      title: "Mass exchange cards came much later",
      text: "Commercial Valentine cards expanded strongly in the 18th and 19th centuries, far after the saint traditions began. The holiday evolved from religious memory into popular culture.",
      sourceUrl: "https://www.history.com/topics/valentines-day/valentines-day-traditions"
    },
    {
      id: "feb14-1",
      topic: "feb14",
      title: "Feast day assignment",
      text: "February 14 was assigned in church calendars as the feast of St. Valentine. The date likely came from liturgical scheduling, not a single proven biographical event.",
      sourceUrl: "https://www.britannica.com/topic/Valentines-Day"
    },
    {
      id: "feb14-2",
      topic: "feb14",
      title: "Lupercalia connection is debated",
      text: "Some accounts link Valentine&apos;s Day to replacing the Roman Lupercalia festival in mid-February. Historians disagree on how direct that connection really was.",
      sourceUrl: "https://www.history.com/topics/valentines-day/history-of-valentines-day-2"
    },
    {
      id: "feb14-3",
      topic: "feb14",
      title: "Seasonal timing helped symbolism",
      text: "In parts of medieval Europe, people believed birds began pairing in mid-February. This seasonal idea reinforced romance themes around February 14.",
      sourceUrl: "https://www.britannica.com/topic/Valentines-Day"
    },
    {
      id: "feb14-4",
      topic: "feb14",
      title: "Calendar continuity kept the date",
      text: "Even as customs changed, the observance stayed fixed on February 14 in many regions. Cultural repetition turned the date into a durable social marker.",
      sourceUrl: "https://en.wikipedia.org/wiki/Valentine%27s_Day"
    },
    {
      id: "feb14-5",
      topic: "feb14",
      title: "Print culture locked in awareness",
      text: "Newspapers, greeting card publishers, and advertisers repeatedly promoted February 14, strengthening public expectation of the exact date.",
      sourceUrl: "https://www.history.com/topics/valentines-day/valentines-day-traditions"
    },
    {
      id: "feb14-6",
      topic: "feb14",
      title: "Global spread with local variation",
      text: "Many countries keep February 14 for Valentine customs, though practices differ widely. The date became global faster than any single origin story.",
      sourceUrl: "https://www.britannica.com/topic/Valentines-Day"
    }
  ];

  var favoriteIds = loadFavorites();

  initializeTheme();
  bindEvents();
  renderFacts();

  function bindEvents() {
    $("#categoryFilter, #searchInput").on("input change", renderFacts);

    $("#themeToggle").on("click", function () {
      var current = getCurrentTheme();
      var next = current === "dark" ? "light" : "dark";
      setTheme(next);
      localStorage.setItem(storageKeys.theme, next);
    });

    $("#factsGrid").on("click", ".favorite-btn", function () {
      var factId = $(this).closest(".fact-card").data("id");
      if (!factId) {
        return;
      }

      if (favoriteIds.indexOf(factId) >= 0) {
        favoriteIds = favoriteIds.filter(function (id) {
          return id !== factId;
        });
      } else {
        favoriteIds.push(factId);
      }

      localStorage.setItem(storageKeys.favorites, JSON.stringify(favoriteIds));
      renderFacts();
    });

    $("#factsGrid").on("click", ".copy-btn", function () {
      var $button = $(this);
      var factId = $button.closest(".fact-card").data("id");
      var fact = facts.find(function (item) {
        return item.id === factId;
      });

      if (!fact) {
        return;
      }

      var copyText = fact.title + ": " + fact.text;
      copyToClipboard(copyText).then(function () {
        var originalText = $button.text();
        $button.text("Copied");
        setTimeout(function () {
          $button.text(originalText);
        }, 900);
      });
    });
  }

  function renderFacts() {
    var category = $("#categoryFilter").val();
    var query = ($("#searchInput").val() || "").trim().toLowerCase();

    var filtered = facts.filter(function (fact) {
      var categoryMatch = category === "all" || fact.topic === category;
      var searchable = (fact.title + " " + fact.text).toLowerCase();
      var queryMatch = query.length === 0 || searchable.indexOf(query) >= 0;
      return categoryMatch && queryMatch;
    });

    var html = filtered
      .map(function (fact) {
        var isFavorite = favoriteIds.indexOf(fact.id) >= 0;
        var topicLabel = fact.topic === "origins" ? "Origins" : "Feb 14";
        return (
          '<article class="fact-card" data-id="' +
          escapeHtml(fact.id) +
          '">' +
          '<div class="card-top">' +
          '<span class="topic-chip">' +
          topicLabel +
          "</span>" +
          "</div>" +
          "<h3>" +
          escapeHtml(fact.title) +
          "</h3>" +
          "<p>" +
          escapeHtml(fact.text) +
          "</p>" +
          '<div class="card-actions">' +
          '<button type="button" class="copy-btn" aria-label="Copy fact text for ' +
          escapeHtml(fact.title) +
          '">Copy</button>' +
          '<button type="button" class="favorite-btn ' +
          (isFavorite ? "is-favorite" : "") +
          '" aria-pressed="' +
          (isFavorite ? "true" : "false") +
          '" aria-label="Toggle favorite for ' +
          escapeHtml(fact.title) +
          '">' +
          (isFavorite ? "Favorite ★" : "Favorite ☆") +
          "</button>" +
          "</div>" +
          '<a class="source-link" href="' +
          escapeHtml(fact.sourceUrl) +
          '" target="_blank" rel="noopener noreferrer">Source</a>' +
          "</article>"
        );
      })
      .join("");

    $("#factsGrid").html(html);
    $("#emptyState").prop("hidden", filtered.length !== 0);
  }

  function initializeTheme() {
    var savedTheme = localStorage.getItem(storageKeys.theme);
    var preferredDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var initialTheme = savedTheme || (preferredDark ? "dark" : "light");
    setTheme(initialTheme);
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var isDark = theme === "dark";
    $("#themeToggle")
      .attr("aria-pressed", isDark ? "true" : "false")
      .text(isDark ? "Light mode" : "Dark mode");
  }

  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function loadFavorites() {
    var raw = localStorage.getItem(storageKeys.favorites);
    if (!raw) {
      return [];
    }

    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }

    return fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    return new Promise(function (resolve, reject) {
      var $temp = $("<textarea>", {
        value: text,
        "aria-hidden": "true"
      }).css({
        position: "absolute",
        left: "-9999px",
        top: "0"
      });

      $("body").append($temp);
      $temp.trigger("focus").trigger("select");

      try {
        var copied = document.execCommand("copy");
        $temp.remove();
        if (copied) {
          resolve();
        } else {
          reject(new Error("Copy command failed."));
        }
      } catch (err) {
        $temp.remove();
        reject(err);
      }
    });
  }
});
