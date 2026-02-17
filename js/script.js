$(document).ready(function () {
  // --- Config ---
  const totalHeroFrames = 17;
  const assetsPath = "assets/";
  const imagePrefix = "frame";
  const imageSuffix = ".png";
  const totalSections = 6; // Hero (0) + 5 Content Sections (1-5)

  // --- State ---
  let currentSection = 0; // 0 = Hero, 1-5 = Content
  let currentHeroFrame = 1;
  let isAnimating = false;

  // --- Preload Images ---
  const heroImages = [];
  for (let i = 1; i <= totalHeroFrames; i++) {
    const img = new Image();
    img.src = `${assetsPath}${imagePrefix}${i}${imageSuffix}`;
    heroImages.push(img);
  }

  // --- DOM Elements ---
  const $mainSlider = $("#main-slider");
  const $heroImage = $("#hero-image");

  // --- Functions ---

  function updateLayout() {
    // Move the entire slider container
    const translateY = -(currentSection * 100);
    $mainSlider.css("transform", `translateY(${translateY}vh)`);
  }

  function updateHeroImage() {
    $heroImage.attr(
      "src",
      `${assetsPath}${imagePrefix}${currentHeroFrame}${imageSuffix}`,
    );
  }

  function handleScrollResult(direction) {
    // direction: 1 (down), -1 (up)

    if (isAnimating) return;

    if (currentSection === 0) {
      // --- Hero Logic ---
      if (direction > 0) {
        // Scrolling Down
        if (currentHeroFrame < totalHeroFrames) {
          currentHeroFrame++;
          updateHeroImage();
        } else {
          // Reached last frame, go to Section 1
          isAnimating = true;
          currentSection = 1;
          updateLayout();
          setTimeout(() => (isAnimating = false), 800); // 800ms match CSS transition
        }
      } else {
        // Scrolling Up
        if (currentHeroFrame > 1) {
          currentHeroFrame--;
          updateHeroImage();
        } else {
          // Already at first frame, do nothing (bounce effect maybe?)
        }
      }
    } else {
      // --- Content Sections Logic (1-5) ---
      if (direction > 0) {
        // Go Next
        if (currentSection < totalSections - 1) {
          isAnimating = true;
          currentSection++;
          updateLayout();
          setTimeout(() => (isAnimating = false), 800);
        }
      } else {
        // Go Prev
        if (currentSection > 1) {
          isAnimating = true;
          currentSection--;
          updateLayout();
          setTimeout(() => (isAnimating = false), 800);
        } else if (currentSection === 1) {
          // Go back to Hero
          isAnimating = true;
          currentSection = 0;
          updateLayout();
          // Ensure Hero is at last frame when coming back
          currentHeroFrame = totalHeroFrames;
          updateHeroImage();
          setTimeout(() => (isAnimating = false), 800);
        }
      }
    }
  }

  // --- Event Listeners ---

  // Wheel (Mouse)
  window.addEventListener(
    "wheel",
    (e) => {
      handleScrollResult(e.deltaY > 0 ? 1 : -1);
    },
    { passive: true },
  ); // passive true improves scroll performance

  // Touch (Mobile)
  let touchStartY = 0;
  window.addEventListener(
    "touchstart",
    (e) => {
      touchStartY = e.touches[0].clientY;
    },
    { passive: true },
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      const touchEndY = e.touches[0].clientY;
      const diff = touchStartY - touchEndY;

      // Threshold for swipe
      if (Math.abs(diff) > 50) {
        handleScrollResult(diff > 0 ? 1 : -1);
        touchStartY = touchEndY; // Reset usage
      }
    },
    { passive: true },
  );

  // Navigation Click
  $("nav a").on("click", function (e) {
    e.preventDefault();
    const targetId = $(this).attr("href"); // #section-1

    // Parse section index from href (e.g., #section-1 -> 1)
    // Adjust for our 0-based index where Hero is 0
    // But links are #section-1 to #section-5 which correspond to index 1-5
    const sectionNum = parseInt(targetId.replace("#section-", ""));

    if (!isNaN(sectionNum)) {
      currentSection = sectionNum;
      updateLayout();
      // If jumping to content, set Hero to finished state just in case
      currentHeroFrame = totalHeroFrames;
      updateHeroImage();
    }
  });

  // Logo Click Reset Logic
  $(".logo").on("click", function () {
    currentSection = 0;
    currentHeroFrame = 1;
    isAnimating = true;
    updateLayout();
    updateHeroImage();
    setTimeout(() => (isAnimating = false), 800);
    // Close menu if open
    $("#mobile-menu-overlay").removeClass("active");
  });

  // Mobile Menu Logic
  $("#hamburger-btn").on("click", function () {
    $("#mobile-menu-overlay").addClass("active");
  });

  $("#close-menu-btn, #mobile-menu-overlay nav a").on("click", function () {
    $("#mobile-menu-overlay").removeClass("active");
  });

  // Handle Mobile Menu Links same as Desktop
  $("#mobile-menu-overlay nav a").on("click", function (e) {
    e.preventDefault();
    const targetId = $(this).attr("href");

    if (targetId === "#hero-section") {
      currentSection = 0;
      currentHeroFrame = 1;
      isAnimating = true;
      updateLayout();
      updateHeroImage();
      setTimeout(() => (isAnimating = false), 800);
    } else {
      const sectionNum = parseInt(targetId.replace("#section-", ""));
      if (!isNaN(sectionNum)) {
        currentSection = sectionNum;
        updateLayout();
        currentHeroFrame = totalHeroFrames;
        updateHeroImage();
      }
    }
  });

  // Resize Handler
  let resizeTimer;
  $(window).on("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      // Recalculate layout on resize finish
      updateLayout();
      // Close mobile menu if resized to desktop
      if ($(window).width() > 768) {
        $("#mobile-menu-overlay").removeClass("active");
      }
    }, 250);
  });

  // Language Switcher (Keep existing logic)
  let currentLang = "th";
  $("#lang-switch").on("click", function () {
    currentLang = currentLang === "th" ? "en" : "th";
    $(this).text(currentLang === "th" ? "EN" : "TH");
    $(".lang-text").each(function () {
      const text = $(this).data(currentLang);
      if (text) $(this).text(text);
    });
  });

  // Initial Setup
  updateHeroImage();
  updateLayout();
});
