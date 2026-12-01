(function() {
    let currentLang = "en";
    let currentVoiceGender = "female";
    let activeRate = 1.0;
    let isPlaying = false;
    let isPaused = false;
    let isScrubbing = false;

    const audioPlayer = new Audio();
    audioPlayer.preload = "metadata";

    const VOICE_OPTIONS = {
        en: [
            { value: "female", label: "Neerja — Indian English (Female Natural Voice)" },
            { value: "male", label: "Prabhat — Indian English (Male Natural Voice)" }
        ],
        hi: [
            { value: "female", label: "Swara (स्वरा) — Hindi (Female Natural Voice)" },
            { value: "male", label: "Madhur (मधुर) — Hindi (Male Natural Voice)" }
        ]
    };

    function getArticleSlug() {
        const pathParts = (window.location.pathname || "").split("/").filter(Boolean);
        const fileName = pathParts[pathParts.length - 1] || "";
        return fileName.replace(/\.html$/i, "");
    }

    function getAudioFilePath() {
        const slug = getArticleSlug();
        if (!slug) return "";
        return slug + "-" + currentLang + "-" + currentVoiceGender + ".mp3";
    }

    function getActiveVoiceLabel() {
        const list = VOICE_OPTIONS[currentLang] || VOICE_OPTIONS.en;
        for (let i = 0; i < list.length; i++) {
            if (list[i].value === currentVoiceGender) {
                return list[i].label;
            }
        }
        return list[0].label;
    }

    function formatTime(seconds) {
        if (!isFinite(seconds) || seconds < 0) return "00:00";
        const totalSecs = Math.floor(seconds);
        const mins = Math.floor(totalSecs / 60);
        const secs = totalSecs % 60;
        const mStr = mins < 10 ? "0" + mins : String(mins);
        const sStr = secs < 10 ? "0" + secs : String(secs);
        return mStr + ":" + sStr;
    }

    function applyPlaybackRate() {
        const speedEl = document.getElementById("blogSpeedSelect");
        const parsed = speedEl ? parseFloat(speedEl.value) : 1.0;
        activeRate = !isNaN(parsed) && parsed > 0 ? parsed : 1.0;
        if ("preservesPitch" in audioPlayer) {
            audioPlayer.preservesPitch = true;
        } else if ("mozPreservesPitch" in audioPlayer) {
            audioPlayer.mozPreservesPitch = true;
        } else if ("webkitPreservesPitch" in audioPlayer) {
            audioPlayer.webkitPreservesPitch = true;
        }
        audioPlayer.defaultPlaybackRate = activeRate;
        audioPlayer.playbackRate = activeRate;
    }

    function announceToReader(msg) {
        const srNode = document.getElementById("blogSrStatus");
        if (!srNode) return;
        srNode.textContent = "";
        setTimeout(function() {
            srNode.textContent = msg;
        }, 40);
    }

    function updateStatusDisplay(text) {
        const statusEl = document.getElementById("blogAudioStatus");
        if (statusEl) {
            statusEl.textContent = text;
        }
    }

    function updateSeekUI() {
        const slider = document.getElementById("blogSeekSlider");
        const counter = document.getElementById("blogTimeCounter");
        const seekLabel = document.getElementById("blogSeekLabel");
        const curSec = audioPlayer.currentTime || 0;
        const durSec = isFinite(audioPlayer.duration) && audioPlayer.duration > 0 ? audioPlayer.duration : 0;
        const curFormatted = formatTime(curSec);
        const durFormatted = formatTime(durSec);
        const pct = durSec > 0 ? Math.min(100, Math.round((curSec / durSec) * 100)) : 0;

        if (seekLabel) {
            seekLabel.textContent = currentLang === "hi"
                ? "ऑडियो प्रोग्रेस और टाइमलाइन स्लाइडर (Audio Timeline Slider)"
                : "Audio Progress & Timeline Slider";
        }

        if (counter) {
            counter.textContent = curFormatted + " / " + durFormatted + " (" + pct + "%)";
        }

        if (slider) {
            const maxVal = durSec > 0 ? Math.floor(durSec) : 100;
            const curVal = durSec > 0 ? Math.min(maxVal, Math.floor(curSec)) : 0;
            slider.max = String(maxVal);
            if (!isScrubbing) {
                slider.value = String(curVal);
            }
            slider.setAttribute("aria-valuemin", "0");
            slider.setAttribute("aria-valuemax", String(maxVal));
            slider.setAttribute("aria-valuenow", String(curVal));
            const valueText = currentLang === "hi"
                ? curFormatted + " कुल " + durFormatted + " में से (" + pct + "%)"
                : curFormatted + " of " + durFormatted + " (" + pct + "%)";
            slider.setAttribute("aria-valuetext", valueText);
        }
    }

    function populateVoiceDropdown() {
        const selectEl = document.getElementById("blogVoiceSelect");
        if (!selectEl) return;
        const options = VOICE_OPTIONS[currentLang] || VOICE_OPTIONS.en;
        selectEl.innerHTML = "";
        options.forEach(function(item) {
            const opt = document.createElement("option");
            opt.value = item.value;
            opt.textContent = item.label;
            if (item.value === currentVoiceGender) {
                opt.selected = true;
            }
            selectEl.appendChild(opt);
        });
    }

    function ensureSpeedOptionsUpTo2x() {
        const speedEl = document.getElementById("blogSpeedSelect");
        if (!speedEl) return;
        const desiredSpeeds = [
            { value: "0.75", label: "0.75x (Slow Clear Pace)" },
            { value: "0.85", label: "0.85x (Relaxed Pace)" },
            { value: "1", label: "1.0x (Normal Natural Pace)" },
            { value: "1.25", label: "1.25x (Fast Professional Pace)" },
            { value: "1.5", label: "1.5x (High-Speed Review Pace)" },
            { value: "1.75", label: "1.75x (Rapid Pace)" },
            { value: "2", label: "2.0x (Maximum 2x Speed)" }
        ];
        const currentVal = speedEl.value || "1";
        speedEl.innerHTML = "";
        desiredSpeeds.forEach(function(sp) {
            const opt = document.createElement("option");
            opt.value = sp.value;
            opt.textContent = sp.label;
            if (sp.value === currentVal) {
                opt.selected = true;
            }
            speedEl.appendChild(opt);
        });
    }

    function updateButtonsUI(focusTarget) {
        const playBtn = document.getElementById("blogPlayBtn");
        const pauseBtn = document.getElementById("blogPauseBtn");
        const rewindBtn = document.getElementById("blogRewindBtn");
        const forwardBtn = document.getElementById("blogForwardBtn");
        const stopBtn = document.getElementById("blogStopBtn");
        if (!playBtn || !pauseBtn || !stopBtn) return;

        pauseBtn.style.display = "inline-block";
        stopBtn.style.display = "inline-block";
        if (rewindBtn) {
            rewindBtn.style.display = "inline-block";
            rewindBtn.textContent = currentLang === "hi" ? "⏪ 10s पीछे (Rewind 10s)" : "⏪ Rewind 10s";
        }
        if (forwardBtn) {
            forwardBtn.style.display = "inline-block";
            forwardBtn.textContent = currentLang === "hi" ? "⏩ 10s आगे (Forward 10s)" : "⏩ Forward 10s";
        }

        if (!isPlaying) {
            playBtn.textContent = currentLang === "hi" ? "Listen to Article (हिंदी में सुनें)" : "Listen to Article (Play Audio)";
            playBtn.disabled = false;
            if (focusTarget === "play") {
                playBtn.focus();
            }
            pauseBtn.disabled = true;
            stopBtn.disabled = true;
            if (rewindBtn) rewindBtn.disabled = true;
            if (forwardBtn) forwardBtn.disabled = true;
            pauseBtn.textContent = "Pause Audio";
        } else {
            pauseBtn.disabled = false;
            stopBtn.disabled = false;
            if (rewindBtn) rewindBtn.disabled = false;
            if (forwardBtn) forwardBtn.disabled = false;
            pauseBtn.textContent = isPaused ? "Resume Audio" : "Pause Audio";
            if (focusTarget === "pause") {
                pauseBtn.focus();
            }
            playBtn.disabled = true;
        }
    }

    function preloadActiveAudio() {
        const targetSrc = getAudioFilePath();
        if (!targetSrc) return;
        if (audioPlayer.getAttribute("data-active-src") !== targetSrc) {
            audioPlayer.setAttribute("data-active-src", targetSrc);
            audioPlayer.src = targetSrc;
            audioPlayer.load();
        }
        applyPlaybackRate();
    }

    function startArticleAudio() {
        const targetSrc = getAudioFilePath();
        if (!targetSrc) return;

        if (audioPlayer.getAttribute("data-active-src") !== targetSrc) {
            audioPlayer.setAttribute("data-active-src", targetSrc);
            audioPlayer.src = targetSrc;
        }

        applyPlaybackRate();
        isPlaying = true;
        isPaused = false;
        updateButtonsUI("pause");
        updateSeekUI();

        const voiceLabel = getActiveVoiceLabel();
        updateStatusDisplay(
            (currentLang === "hi" ? "नेचुरल ऑडियो चल रहा है (" : "Playing natural audio (") +
            voiceLabel + ") — " + activeRate + "x"
        );

        const playPromise = audioPlayer.play();
        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(function() {});
        }
    }

    function togglePauseArticleAudio() {
        if (!isPlaying) return;
        const pauseBtn = document.getElementById("blogPauseBtn");

        if (!isPaused) {
            isPaused = true;
            audioPlayer.pause();
            updateButtonsUI();
            if (pauseBtn) pauseBtn.focus();
            const cur = formatTime(audioPlayer.currentTime);
            const dur = formatTime(audioPlayer.duration);
            const msg = currentLang === "hi"
                ? "ऑडियो रोक दिया गया (Paused) — " + cur + " / " + dur
                : "Audio playback paused at " + cur + " / " + dur;
            updateStatusDisplay(msg);
            announceToReader(currentLang === "hi" ? "ऑडियो रोक दिया गया।" : "Audio playback paused.");
        } else {
            isPaused = false;
            applyPlaybackRate();
            updateButtonsUI();
            if (pauseBtn) pauseBtn.focus();
            const playPromise = audioPlayer.play();
            if (playPromise && typeof playPromise.catch === "function") {
                playPromise.catch(function() {});
            }
        }
    }

    function seekRelativeSeconds(deltaSeconds) {
        const dur = isFinite(audioPlayer.duration) && audioPlayer.duration > 0 ? audioPlayer.duration : 0;
        if (dur <= 0) return;
        const nextTime = Math.max(0, Math.min(dur, (audioPlayer.currentTime || 0) + deltaSeconds));
        try {
            audioPlayer.currentTime = nextTime;
        } catch (err) {}
        updateSeekUI();
        const cur = formatTime(audioPlayer.currentTime);
        const total = formatTime(dur);
        const msg = deltaSeconds < 0
            ? (currentLang === "hi" ? "10 सेकंड पीछे किया गया: " + cur + " / " + total : "Rewound 10 seconds to " + cur + " / " + total)
            : (currentLang === "hi" ? "10 सेकंड आगे किया गया: " + cur + " / " + total : "Fast-forwarded 10 seconds to " + cur + " / " + total);
        updateStatusDisplay(msg);
        announceToReader(msg);
    }

    function stopArticleAudio(completedNaturally) {
        const activeEl = document.activeElement;
        const pauseBtn = document.getElementById("blogPauseBtn");
        const rewindBtn = document.getElementById("blogRewindBtn");
        const forwardBtn = document.getElementById("blogForwardBtn");
        const stopBtn = document.getElementById("blogStopBtn");
        const shouldRestoreFocusToPlay = !completedNaturally ||
            activeEl === pauseBtn ||
            activeEl === rewindBtn ||
            activeEl === forwardBtn ||
            activeEl === stopBtn;

        audioPlayer.pause();
        try {
            audioPlayer.currentTime = 0;
        } catch (err) {}

        isPlaying = false;
        isPaused = false;
        updateButtonsUI(shouldRestoreFocusToPlay ? "play" : null);
        updateSeekUI();

        if (completedNaturally) {
            const msg = currentLang === "hi" ? "आर्टिकल का ऑडियो पूरा हो गया है।" : "Article audio playback completed.";
            updateStatusDisplay(msg);
            announceToReader(msg);
        } else {
            const msg = currentLang === "hi" ? "ऑडियो बंद कर दिया गया।" : "Audio playback stopped.";
            updateStatusDisplay(msg);
            announceToReader(msg);
        }
    }

    function switchVoiceGender(newGender) {
        currentVoiceGender = newGender === "male" ? "male" : "female";
        const targetSrc = getAudioFilePath();
        if (!targetSrc) return;

        if (!isPlaying) {
            audioPlayer.setAttribute("data-active-src", targetSrc);
            audioPlayer.src = targetSrc;
            audioPlayer.load();
            applyPlaybackRate();
            updateStatusDisplay(
                (currentLang === "hi" ? "चुनी गई आवाज़: " : "Selected Natural Voice: ") + getActiveVoiceLabel()
            );
            return;
        }

        const prevDuration = audioPlayer.duration;
        const prevTime = audioPlayer.currentTime;
        const progressRatio = prevDuration > 0 && isFinite(prevDuration) ? prevTime / prevDuration : 0;
        const wasPaused = isPaused;

        audioPlayer.pause();
        audioPlayer.setAttribute("data-active-src", targetSrc);
        audioPlayer.src = targetSrc;

        const onLoadedMeta = function() {
            audioPlayer.removeEventListener("loadedmetadata", onLoadedMeta);
            applyPlaybackRate();
            if (progressRatio > 0 && isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
                try {
                    audioPlayer.currentTime = Math.min(audioPlayer.duration - 0.2, progressRatio * audioPlayer.duration);
                } catch (err) {}
            }
            updateSeekUI();
            if (!wasPaused && isPlaying) {
                const p = audioPlayer.play();
                if (p && typeof p.catch === "function") {
                    p.catch(function() {});
                }
            }
        };

        audioPlayer.addEventListener("loadedmetadata", onLoadedMeta);
        audioPlayer.load();
    }

    function switchArticleLanguage(targetLang) {
        if (isPlaying) {
            stopArticleAudio(false);
        }
        currentLang = targetLang === "hi" ? "hi" : "en";
        const enBlock = document.getElementById("articleContentEn");
        const hiBlock = document.getElementById("articleContentHi");
        const langBtn = document.getElementById("blogLangToggleBtn");
        const langBadge = document.getElementById("blogCurrentLangBadge");

        populateVoiceDropdown();
        preloadActiveAudio();

        if (currentLang === "hi") {
            if (enBlock) enBlock.hidden = true;
            if (hiBlock) hiBlock.hidden = false;
            if (langBtn) {
                langBtn.textContent = "Switch Language: Read in English";
                langBtn.setAttribute("aria-label", "Switch article language to English. Currently reading in Hindi.");
                langBtn.setAttribute("aria-pressed", "true");
            }
            if (langBadge) langBadge.textContent = "Current Language: हिन्दी (Hindi)";
            updateStatusDisplay("नेचुरल हिंदी आवाज़ (" + getActiveVoiceLabel() + ") में सुनने के लिए 'Listen to Article' दबाएँ।");
            announceToReader("Article language switched to Hindi. अब आप यह लेख हिंदी में पढ़ और सुन सकते हैं।");
        } else {
            if (enBlock) enBlock.hidden = false;
            if (hiBlock) hiBlock.hidden = true;
            if (langBtn) {
                langBtn.textContent = "Switch Language: हिंदी में पढ़ें (Read in Hindi)";
                langBtn.setAttribute("aria-label", "Switch article language to Hindi. Currently reading in English.");
                langBtn.setAttribute("aria-pressed", "false");
            }
            if (langBadge) langBadge.textContent = "Current Language: English";
            updateStatusDisplay("Ready to play article in Natural Voice (" + getActiveVoiceLabel() + ").");
            announceToReader("Article language switched to English.");
        }

        updateButtonsUI();
        updateSeekUI();
    }

    audioPlayer.addEventListener("loadedmetadata", function() {
        updateSeekUI();
    });

    audioPlayer.addEventListener("timeupdate", function() {
        updateSeekUI();
        if (!isPlaying || isPaused) return;
        const cur = formatTime(audioPlayer.currentTime);
        const dur = formatTime(audioPlayer.duration);
        const pct = audioPlayer.duration > 0 && isFinite(audioPlayer.duration)
            ? Math.min(100, Math.round((audioPlayer.currentTime / audioPlayer.duration) * 100))
            : 0;
        const voiceName = currentLang === "hi"
            ? (currentVoiceGender === "male" ? "Madhur मधुर" : "Swara स्वरा")
            : (currentVoiceGender === "male" ? "Prabhat" : "Neerja");
        updateStatusDisplay(
            (currentLang === "hi" ? "ऑडियो चल रहा है (" : "Playing Natural Audio (") +
            voiceName + " • " + activeRate + "x): " + cur + " / " + dur + " (" + pct + "%)"
        );
    });

    audioPlayer.addEventListener("ended", function() {
        if (!isPlaying) return;
        stopArticleAudio(true);
    });

    window.__atliGetBlogReaderState = function() {
        const slider = document.getElementById("blogSeekSlider");
        return {
            currentLang: currentLang,
            currentVoiceGender: currentVoiceGender,
            activeRate: activeRate,
            audioSrc: audioPlayer.getAttribute("data-active-src") || audioPlayer.src || "",
            currentTime: audioPlayer.currentTime || 0,
            duration: audioPlayer.duration || 0,
            sliderValue: slider ? Number(slider.value) : 0,
            sliderMax: slider ? Number(slider.max) : 0,
            isPlaying: isPlaying,
            isPaused: isPaused
        };
    };

    document.addEventListener("DOMContentLoaded", function() {
        const langBtn = document.getElementById("blogLangToggleBtn");
        const playBtn = document.getElementById("blogPlayBtn");
        const pauseBtn = document.getElementById("blogPauseBtn");
        const rewindBtn = document.getElementById("blogRewindBtn");
        const forwardBtn = document.getElementById("blogForwardBtn");
        const stopBtn = document.getElementById("blogStopBtn");
        const seekSlider = document.getElementById("blogSeekSlider");
        const voiceSelect = document.getElementById("blogVoiceSelect");
        const speedSelect = document.getElementById("blogSpeedSelect");
        const statusEl = document.getElementById("blogAudioStatus");

        if (statusEl && statusEl.hasAttribute("aria-live")) {
            statusEl.removeAttribute("aria-live");
        }

        ensureSpeedOptionsUpTo2x();
        populateVoiceDropdown();
        preloadActiveAudio();
        updateButtonsUI();
        updateSeekUI();
        updateStatusDisplay("Ready to play article in Natural Voice (" + getActiveVoiceLabel() + ").");

        if (langBtn) {
            langBtn.addEventListener("click", function() {
                switchArticleLanguage(currentLang === "en" ? "hi" : "en");
            });
        }
        if (playBtn) {
            playBtn.addEventListener("click", startArticleAudio);
        }
        if (pauseBtn) {
            pauseBtn.addEventListener("click", togglePauseArticleAudio);
        }
        if (rewindBtn) {
            rewindBtn.addEventListener("click", function() {
                seekRelativeSeconds(-10);
            });
        }
        if (forwardBtn) {
            forwardBtn.addEventListener("click", function() {
                seekRelativeSeconds(10);
            });
        }
        if (stopBtn) {
            stopBtn.addEventListener("click", function() {
                stopArticleAudio(false);
            });
        }
        if (seekSlider) {
            seekSlider.addEventListener("input", function() {
                const dur = isFinite(audioPlayer.duration) && audioPlayer.duration > 0 ? audioPlayer.duration : 0;
                if (dur <= 0) return;
                isScrubbing = true;
                const targetSec = Math.max(0, Math.min(dur, parseFloat(seekSlider.value) || 0));
                try {
                    audioPlayer.currentTime = targetSec;
                } catch (err) {}
                isScrubbing = false;
                updateSeekUI();
            });
            seekSlider.addEventListener("change", function() {
                const dur = isFinite(audioPlayer.duration) && audioPlayer.duration > 0 ? audioPlayer.duration : 0;
                if (dur <= 0) return;
                const targetSec = Math.max(0, Math.min(dur, parseFloat(seekSlider.value) || 0));
                try {
                    audioPlayer.currentTime = targetSec;
                } catch (err) {}
                updateSeekUI();
                const cur = formatTime(audioPlayer.currentTime);
                const total = formatTime(dur);
                const msg = currentLang === "hi"
                    ? "ऑडियो पोज़िशन बदली गई: " + cur + " / " + total
                    : "Audio position set to " + cur + " / " + total;
                updateStatusDisplay(msg);
            });
        }
        if (voiceSelect) {
            voiceSelect.addEventListener("change", function() {
                switchVoiceGender(voiceSelect.value);
            });
        }
        if (speedSelect) {
            speedSelect.addEventListener("change", function() {
                applyPlaybackRate();
                if (isPlaying && !isPaused) {
                    const cur = formatTime(audioPlayer.currentTime);
                    const dur = formatTime(audioPlayer.duration);
                    updateStatusDisplay(
                        (currentLang === "hi" ? "स्पीड बदली गई (" : "Playback speed set to ") +
                        activeRate + "x — " + cur + " / " + dur
                    );
                }
            });
        }

        window.addEventListener("beforeunload", function() {
            audioPlayer.pause();
        });
    });
})();
