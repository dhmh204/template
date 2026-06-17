$(function () {
  $(".dropdown-selected").on("click", handleDropdownToggle);
  $(".dropdown-item").on("click", handleDropdownItemClick);
  $(".btn-increase").on("click", function () {
    updateQuantity($(this), 1);
  });

  $(".btn-decrease").on("click", function () {
    updateQuantity($(this), -1);
  });
  $(".hamburger-btn").on("click", handleHamburgerToggle);
  $(document).on("click", handleClickOutside);
  $(".add-link").on("click", handleAddToOrder);

  initPageLoad();
  initScrollAnimations();
  initStagger();
  initSmoothScroll();
  initHeaderShrink();
  initOrderParallax();
  initScrollProgress();
  initButtonRipple();
  initSpecialsTilt();
  initCountUp();
  initCoursesSlider();
});

function handleDropdownToggle(event) {
  event.stopPropagation();

  const $currentDropdown = $(this).closest(".form-dropdown");
  const $currentMenu = $currentDropdown.find(".dropdown-menu");
  const isOpen = $currentDropdown.hasClass("is-open");

  $(".form-dropdown")
    .not($currentDropdown)
    .removeClass("is-open")
    .find(".dropdown-menu")
    .stop(true, true)
    .slideUp(300);

  $currentDropdown.toggleClass("is-open", !isOpen);
  $currentMenu.stop(true, true).slideToggle(300);
}

function handleDropdownItemClick(event) {
  event.stopPropagation();

  const $currentItem = $(this);
  const $currentDropdown = $currentItem.closest(".form-dropdown");

  const selectedText = $currentItem.text().trim();
  const selectedValue = $currentItem.data("value");

  $currentDropdown.find(".dropdown-text").text(selectedText);
  $currentDropdown.find('input[type="hidden"]').val(selectedValue);
  $currentDropdown.find(".dropdown-item").removeClass("active");
  $currentItem.addClass("active");
  $currentDropdown.removeClass("is-open");
  $currentDropdown.find(".dropdown-menu").stop(true, true).slideUp(300);
}

function handleClickOutside() {
  $(".form-dropdown")
    .removeClass("is-open")
    .find(".dropdown-menu")
    .stop(true, true)
    .slideUp(300);
}

function updateQuantity($button, changeAmount) {
  const $quantityControl = $button.closest(".quantity-control");
  const $quantityValue = $quantityControl.find(".qty-value");
  const $quantityInput = $quantityControl.find(".qty-input");

  const currentQuantity = Number($quantityValue.text());
  const newQuantity = Math.max(0, currentQuantity + changeAmount);

  $quantityValue.text(newQuantity);
  if ($quantityInput.length) {
    $quantityInput.val(newQuantity);
  }

  $quantityValue.removeClass("is-pop");
  void $quantityValue[0].offsetWidth;
  $quantityValue.addClass("is-pop");
}

function handleHamburgerToggle(event) {
  event.stopPropagation();

  $(this).toggleClass("is-active");
  $(".header-content").toggleClass("is-active");
  $("body").toggleClass("no-scroll");
}

function handleAddToOrder(event) {
  event.preventDefault();

  const $link = $(this);
  if ($link.hasClass("is-added")) return;

  const originalText = $link.text().trim();
  $link.data("original-text", originalText);
  $link.addClass("is-added").text("Added ✓");

  setTimeout(() => {
    $link.removeClass("is-added").text($link.data("original-text"));
  }, 2000);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initPageLoad() {
  if (prefersReducedMotion()) {
    document.body.classList.add("is-loaded");
    return;
  }

  document.body.classList.add("is-loading");
  requestAnimationFrame(() => {
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-loaded");
  });
}

function initStagger() {
  const parents = document.querySelectorAll(
    ".program-content, .shake-info, .menu-list, .order-left-column, .courses-content, .birthday-content",
  );

  parents.forEach((parent) => {
    parent.classList.add("stagger-parent");
    Array.from(parent.children).forEach((child) => {
      child.classList.add("stagger-item");
    });
  });
}

function revealElement(element) {
  element.classList.add("is-visible");
  element.querySelectorAll(".stagger-parent").forEach((parent) => {
    parent.classList.add("is-visible");
  });
}

function initScrollAnimations() {
  const selectors = [
    ".program-card",
    ".menu-card",
    ".specials-card",
    ".courses-card",
    ".birthday-container",
    ".branch-promo-container",
    ".final-cta-container",
    ".section-divider",
  ];

  const elements = document.querySelectorAll(selectors.join(","));

  if (!elements.length) return;

  if (prefersReducedMotion()) {
    elements.forEach((el) => revealElement(el));
    return;
  }

  elements.forEach((el) => el.classList.add("will-animate"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealElement(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );

  elements.forEach((el) => observer.observe(el));
}

function initSmoothScroll() {
  document.querySelectorAll('a.nav-link[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();

      $(".hamburger-btn").removeClass("is-active");
      $(".header-content").removeClass("is-active");
      $("body").removeClass("no-scroll");

      const headerHeight = document.querySelector(".header")?.offsetHeight || 0;

      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - headerHeight,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
  });
}

function initHeaderShrink() {
  const header = document.querySelector(".header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 60);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initOrderParallax() {
  const orderSection = document.querySelector(".order-section");
  if (!orderSection || prefersReducedMotion()) return;

  const onScroll = () => {
    const rect = orderSection.getBoundingClientRect();
    const viewHeight = window.innerHeight;

    if (rect.bottom < 0 || rect.top > viewHeight) return;

    const progress = (viewHeight - rect.top) / (viewHeight + rect.height);
    const offset = (progress - 0.5) * 40;
    orderSection.style.setProperty("--parallax-y", `${offset}px`);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress-bar");
  if (!bar) return;

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${progress}%`;
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initButtonRipple() {
  if (prefersReducedMotion()) return;

  const RIPPLE_MS = 480;

  $(document).on("click", ".btn:not(.btn-qty)", function (event) {
    const $btn = $(this);
    const el = this;
    const href = $btn.attr("href");
    const isAnchor = el.tagName === "A";
    const isSubmit =
      el.tagName === "BUTTON" &&
      (el.getAttribute("type") === "submit" || !el.getAttribute("type"));

    if (isAnchor || isSubmit) {
      event.preventDefault();
    }

    $btn.addClass("is-pressing");

    const size = Math.max($btn.outerWidth(), $btn.outerHeight()) * 1.5;
    const offset = $btn.offset();

    const $ripple = $('<span class="btn-ripple"></span>').css({
      width: size,
      height: size,
      left: event.pageX - offset.left - size / 2,
      top: event.pageY - offset.top - size / 2,
    });

    $btn.append($ripple);

    $ripple.animate({ opacity: 0 }, RIPPLE_MS, function () {
      $(this).remove();
      $btn.removeClass("is-pressing");

      if (isSubmit) {
        const form = el.closest("form");
        if (form) {
          if (typeof form.requestSubmit === "function") {
            form.requestSubmit();
          } else {
            form.submit();
          }
        }
        return;
      }

      if (isAnchor && href && href !== "#" && !href.startsWith("javascript:")) {
        window.location.assign(href);
      }
    });
  });
}

function initSpecialsTilt() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const $card = $(".specials-card");
  if (!$card.length) return;

  $card.on("mousemove", function (event) {
    const $el = $(this);
    const offset = $el.offset();
    const width = $el.outerWidth();
    const height = $el.outerHeight();
    const x = ((event.pageX - offset.left) / width - 0.5) * 10;
    const y = ((event.pageY - offset.top) / height - 0.5) * -10;

    $el.css(
      "transform",
      `perspective(900px) rotateY(${x}deg) rotateX(${y}deg)`,
    );
  });

  $card.on("mouseleave", function () {
    $(this).css("transform", "");
  });
}

function initCountUp() {
  $(".courses-pricing strong").each(function () {
    const $strong = $(this);
    if ($strong.find(".count-up").length) return;

    const html = $strong.html().replace(
      /\$(\d+(?:\.\d+)?)/g,
      '<span class="count-up" data-count="$1">$0</span>',
    );
    $strong.html(html);
  });

  const $allTargets = $(".item-price, .count-up");

  $allTargets.each(function () {
    const $el = $(this);
    let target;

    if ($el.hasClass("item-price")) {
      target = parseFloat($el.text().replace(/[^0-9.]/g, ""));
    } else {
      target = parseFloat($el.data("count"));
    }

    $el.data("count-target", target);
    $el.data("count-done", false);
    $el.text("$0");
  });

  if (!$allTargets.length) return;

  if (prefersReducedMotion()) {
    $allTargets.each(function () {
      restoreCountText($(this));
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const $el = $(entry.target);
        if ($el.data("count-done")) return;

        $el.data("count-done", true);
        animateCount($el, $el.data("count-target"));
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.5 },
  );

  $allTargets.each(function () {
    observer.observe(this);
  });
}

function restoreCountText($el) {
  const target = $el.data("count-target");
  const formatted = Number.isInteger(target)
    ? `$${target}`
    : `$${target.toFixed(1)}`;
  $el.text(formatted);
}

function animateCount($el, target) {
  const isDecimal = !Number.isInteger(target);

  $({ value: 0 }).animate(
    { value: target },
    {
      duration: 1200,
      easing: "swing",
      step: function () {
        const current = this.value;
        $el.text(
          isDecimal ? `$${current.toFixed(1)}` : `$${Math.floor(current)}`,
        );
      },
      complete: function () {
        restoreCountText($el);
      },
    },
  );
}

function initCoursesSlider() {
  const $track = $(".courses-slider-track");
  const $dotsContainer = $(".courses-slider-dots");

  if (!$track.length || !$dotsContainer.length) return;

  const $slides = $track.find(".courses-slide");
  let currentIndex = 0;
  let autoTimer = null;

  $slides.each(function (index) {
    $("<button>", {
      type: "button",
      class: `courses-dot${index === 0 ? " is-active" : ""}`,
      "aria-label": `Course image ${index + 1}`,
      "data-slide": index,
    }).appendTo($dotsContainer);
  });

  const $dots = $dotsContainer.find(".courses-dot");

  function goToSlide(index) {
    currentIndex = (index + $slides.length) % $slides.length;
    $track.css("transform", `translateX(-${currentIndex * 100}%)`);
    $slides.removeClass("is-active").eq(currentIndex).addClass("is-active");
    $dots.removeClass("is-active").eq(currentIndex).addClass("is-active");
  }

  function startAutoPlay() {
    if (prefersReducedMotion()) return;
    stopAutoPlay();
    autoTimer = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, 4000);
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  $dots.on("click", function () {
    const index = Number($(this).data("slide"));
    goToSlide(index);
    startAutoPlay();
  });

  $(".courses-slider").on("mouseenter", stopAutoPlay);
  $(".courses-slider").on("mouseleave", startAutoPlay);

  goToSlide(0);
  startAutoPlay();
}
