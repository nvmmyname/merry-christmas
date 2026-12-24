/**
 * SaklinCodes Gifts — Main Experience Controller (Clean Minimal Luxury UI)
 * Drives the 5-Scene cinematic Christmas experience:
 *   Scene 1: Grand Christmas Tree & Spiral Lighting + North Star
 *   Scene 2: Cozy Snowy Log Cabin
 *   Scene 3: Photorealistic Midnight Santa Claus Flight (Drone Pan + Live Snow)
 *   Scene 4: Wrapped Gifts Close-Up & Midnight Fireworks
 *   Scene 5: Grand Finale & Personalized Frosted-Glass Wish Card
 */

(function () {
  "use strict";

  var cfg = window.CHRISTMAS_CONFIG;
  var themes = window.CHRISTMAS_THEMES || {};
  var themeKeys = Object.keys(themes);

  function $(id) {
    return document.getElementById(id);
  }

  var els = {
    sceneContainer: $("scene-container"),
    introOverlay: $("intro-overlay"),
    introRecipient: $("intro-recipient"),
    unwrapBtn: $("unwrap-btn"),
    caption: $("cinema-caption"),
    captionText: $("cinema-caption-text"),
    cutFade: $("scene-cut-fade"),
    sceneIndicator: $("scene-indicator"),
    sceneIndicatorText: $("scene-indicator-text"),
    firstGiftPrompt: $("first-gift-prompt"),
    btnOpenFirstGift: $("btn-open-first-gift"),
    btnBackToScene: $("btn-back-to-scene"),
    btnOpenSecondGift: $("btn-open-second-gift"),
    secondGiftWrap: $("second-gift-wrap"),
    secondGiftTitle: $("second-gift-title"),
    polaroidGallery: $("polaroid-gallery"),
    btnBackFirstGift: $("btn-back-first-gift"),
    wishWrap: $("wish-card-wrap"),
    wishYear: $("wish-year"),
    wishHeadline: $("wish-headline"),
    wishRecipient: $("wish-recipient"),
    wishMessage: $("wish-message"),
    wishSubnote: $("wish-subnote"),
    wishSender: $("wish-sender"),
    photoFrame: $("wish-photo-frame"),
    photoImg: $("wish-photo-img"),
    photoCaption: $("wish-photo-caption"),
    controlBar: $("control-bar"),
    brandBadge: $("brand-badge"),
    brandBadgeText: $("brand-badge-text"),
    btnReplay: $("btn-replay"),
    btnAudio: $("btn-audio"),
    iconSoundOn: $("icon-sound-on"),
    iconSoundOff: $("icon-sound-off"),
    audioLabel: $("audio-label"),
    btnTheme: $("btn-theme"),
    themeLabel: $("theme-label"),
    btnCardToggle: $("btn-card-toggle"),
    fallback: $("webgl-fallback"),
  };

  var captionTimer = null;
  var cardVisible = false;

  // -----------------------------------------------------------------------
  // Bind Personalization Text & Optional Photo Frame
  // -----------------------------------------------------------------------
  function applyConfigToDOM() {
    document.title = cfg.headline + " — " + cfg.recipientName + " | " + cfg.brandName;
    if (els.introRecipient) els.introRecipient.textContent = "For " + cfg.recipientName;
    if (els.wishYear) els.wishYear.textContent = cfg.year;
    if (els.wishHeadline) els.wishHeadline.textContent = cfg.headline;
    if (els.wishRecipient) els.wishRecipient.textContent = cfg.recipientName;
    if (els.wishMessage) els.wishMessage.textContent = cfg.message;
    if (els.wishSubnote) els.wishSubnote.textContent = cfg.subNote;
    if (els.wishSender) els.wishSender.textContent = cfg.senderName;
    if (els.brandBadgeText) els.brandBadgeText.textContent = cfg.brandName;

    if (cfg.photoUrl && els.photoFrame && els.photoImg) {
      els.photoImg.src = cfg.photoUrl;
      if (els.photoCaption) els.photoCaption.textContent = cfg.photoCaption || "";
      els.photoFrame.classList.remove("hidden");
    } else if (els.photoFrame) {
      els.photoFrame.classList.add("hidden");
    }

    // Populate 2nd Gift staggered Polaroid gallery
    if (els.secondGiftTitle && cfg.secondGiftTitle) {
      els.secondGiftTitle.textContent = cfg.secondGiftTitle;
    }
    if (els.polaroidGallery && Array.isArray(cfg.secondGiftItems)) {
      var tilts = ["-4.2deg", "1.2deg", "3.8deg"];
      els.polaroidGallery.innerHTML = "";
      cfg.secondGiftItems.forEach(function (item, idx) {
        var card = document.createElement("figure");
        card.className = "polaroid-card";
        card.style.setProperty("--tilt", tilts[idx % tilts.length]);
        card.style.setProperty("--delay", (idx * 0.16) + "s");

        var wrap = document.createElement("div");
        wrap.className = "polaroid-img-wrap";
        var img = document.createElement("img");
        img.src = item.image;
        img.alt = item.note || "Holiday wish";
        img.loading = "lazy";
        wrap.appendChild(img);

        var cap = document.createElement("figcaption");
        cap.className = "polaroid-note";
        cap.textContent = item.note || "";

        card.appendChild(wrap);
        card.appendChild(cap);
        els.polaroidGallery.appendChild(card);
      });
    }

    if (!cfg.features.showWatermark && els.brandBadge) {
      els.brandBadge.classList.add("hidden");
    }

    var activeTheme = themes[cfg.themePreset];
    if (activeTheme && els.themeLabel) {
      els.themeLabel.textContent = activeTheme.label.split(" ")[0];
    }
  }

  function showCaption() {
    // Story captions disabled for clean, unobstructed cinema visuals
  }

  function setWishCardVisible(show) {
    cardVisible = Boolean(show);
    if (!els.wishWrap) return;
    if (cardVisible) {
      els.wishWrap.classList.add("visible");
      els.wishWrap.setAttribute("aria-hidden", "false");
      if (els.btnCardToggle) els.btnCardToggle.classList.add("active");
    } else {
      els.wishWrap.classList.remove("visible");
      els.wishWrap.setAttribute("aria-hidden", "true");
      if (els.btnCardToggle) els.btnCardToggle.classList.remove("active");
    }
  }

  function triggerCutShutter() {
    if (!els.cutFade) return;
    els.cutFade.classList.add("active");
    setTimeout(function () {
      els.cutFade.classList.remove("active");
    }, 380);
  }

  function setSceneBadge() {
    // Scene badge pill disabled for clean, unobstructed cinema visuals
  }

  function setFirstGiftPromptVisible(show) {
    if (!els.firstGiftPrompt) return;
    els.firstGiftPrompt.classList.toggle("hidden", !show);
  }

  function setSecondGiftVisible(show) {
    if (!els.secondGiftWrap) return;
    if (show) {
      els.secondGiftWrap.classList.add("visible");
      els.secondGiftWrap.setAttribute("aria-hidden", "false");
    } else {
      els.secondGiftWrap.classList.remove("visible");
      els.secondGiftWrap.setAttribute("aria-hidden", "true");
    }
  }

  function openFirstGift() {
    setFirstGiftPromptVisible(false);
    setSecondGiftVisible(false);
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.remove("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.hideFullView === "function") {
      window.ChristmasScene.hideFullView();
    }
    setSceneBadge("First Gift · Merry Christmas");
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.playStarFlourish();
    }
    setWishCardVisible(true);
  }

  function openSecondGift() {
    setWishCardVisible(false);
    setFirstGiftPromptVisible(false);
    setSceneBadge("Second Gift · Little Wishes");
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.playTreeChime();
    }
    setSecondGiftVisible(true);
  }

  function backToFirstGift() {
    setSecondGiftVisible(false);
    setSceneBadge("First Gift · Merry Christmas");
    setWishCardVisible(true);
  }

  function backToFirstGiftPrompt() {
    setWishCardVisible(false);
    setSecondGiftVisible(false);
    setSceneBadge("Scene 6 · First Gift");
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.add("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.showFullView === "function") {
      window.ChristmasScene.showFullView();
    }
    setFirstGiftPromptVisible(true);
  }

  // -----------------------------------------------------------------------
  // 5-Scene Cinematic Storyboard Cues
  // -----------------------------------------------------------------------
  function handleTimelineCue(cue) {
    if (cue === "scene1_tree") {
      setSceneBadge("Scene 1 · Growing the Tree");
      showCaption("Watch the Christmas magic come to life…", 4200);
    } else if (cue === "tree_lights_on") {
      showCaption("Let the lights awaken the winter night", 2600);
      if (window.ChristmasAudio) window.ChristmasAudio.playTreeChime();
    } else if (cue === "star_ignite") {
      if (window.ChristmasAudio) window.ChristmasAudio.playStarFlourish();
    } else if (cue === "scene2_full_tree") {
      setSceneBadge("Scene 2 · The Christmas Tree");
      showCaption("Behold the magic glowing bright", 2800);
    } else if (cue === "scene3_santa") {
      if (cfg.features.showSanta) {
        setSceneBadge("Scene 3 · Here Comes Santa!");
        showCaption("Look up… Santa is landing outside the house!", 5400);
        if (window.ChristmasAudio) window.ChristmasAudio.playSleighBells();
      }
    } else if (cue === "santa_landed") {
      showCaption("Santa has arrived at the cozy cabin!", 2200);
    } else if (cue === "scene4_door_delivery") {
      setSceneBadge("Scene 4 · Gifts at the Door");
      showCaption("Leaving gifts right at your doorstep…", 3400);
    } else if (cue === "gifts_placed_chime") {
      if (window.ChristmasAudio) window.ChristmasAudio.playStarFlourish();
      showCaption("Special Christmas wishes delivered with love!", 2600);
    } else if (cue === "scene5_door_open") {
      setSceneBadge("Scene 5 · A Magical Surprise");
      showCaption("Someone opens the door to Christmas joy…", 4200);
      if (window.ChristmasAudio) window.ChristmasAudio.playSleighBells();
    } else if (cue === "fireworks_start") {
      showCaption("Farewell, Santa! Merry Christmas!", 2800);
    } else if (cue === "scene5_wish") {
      if (els.caption) els.caption.classList.remove("show");
      setSceneBadge("Scene 6 · First Gift");
      setWishCardVisible(false);
      setFirstGiftPromptVisible(true);
    }
  }

  // -----------------------------------------------------------------------
  // Launch / Replay Experience
  // -----------------------------------------------------------------------
  function beginExperience() {
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.resetMelody();
    }
    if (els.introOverlay) els.introOverlay.classList.add("fade-out");
    setWishCardVisible(false);
    setFirstGiftPromptVisible(false);
    setSecondGiftVisible(false);
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.remove("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.hideFullView === "function") {
      window.ChristmasScene.hideFullView();
    }
    if (els.controlBar) els.controlBar.classList.remove("hidden");
    if (els.brandBadge && cfg.features.showWatermark) {
      els.brandBadge.classList.remove("hidden");
    }
    if (window.ChristmasScene) {
      window.ChristmasScene.startExperience();
    }
  }

  function replayExperience() {
    if (captionTimer) clearTimeout(captionTimer);
    if (els.caption) els.caption.classList.remove("show");
    if (els.cutFade) els.cutFade.classList.remove("active");
    setSceneBadge("");
    setWishCardVisible(false);
    setFirstGiftPromptVisible(false);
    setSecondGiftVisible(false);
    if (els.firstGiftPrompt) els.firstGiftPrompt.classList.remove("full-view-mode");
    if (window.ChristmasScene && typeof window.ChristmasScene.hideFullView === "function") {
      window.ChristmasScene.hideFullView();
    }
    if (window.ChristmasAudio) {
      window.ChristmasAudio.unlock();
      window.ChristmasAudio.resetMelody();
    }
    if (window.ChristmasScene) {
      window.ChristmasScene.replay();
    }
  }

  function syncAudioUI(isMuted) {
    if (!els.btnAudio) return;
    els.btnAudio.setAttribute("aria-pressed", String(!isMuted));
    if (els.iconSoundOn) els.iconSoundOn.classList.toggle("hidden", isMuted);
    if (els.iconSoundOff) els.iconSoundOff.classList.toggle("hidden", !isMuted);
    if (els.audioLabel) els.audioLabel.textContent = isMuted ? "Muted" : "Sound";
  }

  function bindEvents() {
    if (els.unwrapBtn) els.unwrapBtn.addEventListener("click", beginExperience);
    if (els.btnOpenFirstGift) els.btnOpenFirstGift.addEventListener("click", openFirstGift);
    if (els.btnBackToScene) els.btnBackToScene.addEventListener("click", backToFirstGiftPrompt);
    if (els.btnOpenSecondGift) els.btnOpenSecondGift.addEventListener("click", openSecondGift);
    if (els.btnBackFirstGift) els.btnBackFirstGift.addEventListener("click", backToFirstGift);
    if (els.btnReplay) els.btnReplay.addEventListener("click", replayExperience);
    if (els.btnAudio) {
      els.btnAudio.addEventListener("click", function () {
        if (!window.ChristmasAudio) return;
        window.ChristmasAudio.unlock();
        syncAudioUI(window.ChristmasAudio.toggleMute());
      });
    }
    if (els.btnTheme) {
      els.btnTheme.addEventListener("click", function () {
        if (!themeKeys.length) return;
        var nextIdx = (themeKeys.indexOf(cfg.themePreset) + 1) % themeKeys.length;
        var nextKey = themeKeys[nextIdx];
        if (window.ChristmasScene) window.ChristmasScene.applyTheme(nextKey);
        var label = themes[nextKey] ? themes[nextKey].label.split(" ")[0] : "Theme";
        if (els.themeLabel) els.themeLabel.textContent = label;
      });
    }
    if (els.btnCardToggle) {
      els.btnCardToggle.addEventListener("click", function () {
        setWishCardVisible(!cardVisible);
      });
    }

    // Minimal keyboard shortcuts
    window.addEventListener("keydown", function (ev) {
      var k = ev.key.toLowerCase();
      if (k === "r") replayExperience();
      else if (k === "m" && window.ChristmasAudio) syncAudioUI(window.ChristmasAudio.toggleMute());
      else if (k === "c") setWishCardVisible(!cardVisible);
      else if (k === "h") document.body.classList.toggle("ui-hidden");
    });
  }

  function bootScene(attempt) {
    if (!window.THREE) {
      if ((attempt || 0) < 40) {
        setTimeout(function () {
          bootScene((attempt || 0) + 1);
        }, 120);
        return;
      }
      if (els.fallback) els.fallback.classList.remove("hidden");
      return;
    }

    try {
      window.ChristmasAudio.init(cfg);
      window.ChristmasScene.init(els.sceneContainer, cfg, handleTimelineCue);
      // Start immediately — no initial "Open Gift" intro curtain!
      beginExperience();
    } catch (err) {
      console.error("Christmas scene initialization failed:", err);
      if (els.fallback) els.fallback.classList.remove("hidden");
    }
  }

  // Browser autoplay policy: unlock Web Audio smoothly on very first gesture anywhere!
  function unlockAudioOnce() {
    if (window.ChristmasAudio) window.ChristmasAudio.unlock();
    window.removeEventListener("pointerdown", unlockAudioOnce);
    window.removeEventListener("keydown", unlockAudioOnce);
  }
  window.addEventListener("pointerdown", unlockAudioOnce, { once: true, passive: true });
  window.addEventListener("keydown", unlockAudioOnce, { once: true, passive: true });

  document.addEventListener("DOMContentLoaded", function () {
    applyConfigToDOM();
    bindEvents();
    bootScene(0);
  });
})();
