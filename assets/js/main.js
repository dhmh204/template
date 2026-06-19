const toppingList = {
  shake: [
    {
      value: "whipped-cream",
      label: "Whipped Cream",
    },
    {
      value: "oreo",
      label: "Oreo",
    },
    {
      value: "chocolate-chips",
      label: "Chocolate Chips",
    },
    {
      value: "caramel-sauce",
      label: "Caramel Sauce",
    },
  ],

  smoothie: [
    {
      value: "chia-seeds",
      label: "Chia Seeds",
    },
    {
      value: "granola",
      label: "Granola",
    },
    {
      value: "coconut-flakes",
      label: "Coconut Flakes",
    },
    {
      value: "honey",
      label: "Honey",
    },
  ],

  juice: [
    {
      value: "lemon",
      label: "Lemon",
    },
    {
      value: "mint",
      label: "Mint",
    },
    {
      value: "ginger",
      label: "Ginger",
    },
    {
      value: "extra-ice",
      label: "Extra Ice",
    },
  ],

  coffee: [
    {
      value: "extra-shot",
      label: "Extra Espresso Shot",
    },
    {
      value: "milk-foam",
      label: "Milk Foam",
    },
    {
      value: "vanilla-syrup",
      label: "Vanilla Syrup",
    },
    {
      value: "caramel-syrup",
      label: "Caramel Syrup",
    },
  ],
};

const mobileMenuMedia = window.matchMedia("(max-width: 768px)");

$(function () {
  initOrderDropdowns();

  $(".dropdown-selected").on("click", handleDropdownToggle);

  $(".order-form-controls").on(
    "click",
    ".dropdown-item",
    handleDropdownItemClick,
  );

  $(".btn-increase").on("click", function () {
    updateQuantity($(this), 1);
  });

  $(".btn-decrease").on("click", function () {
    updateQuantity($(this), -1);
  });

  initMobileBottomSheet();
  initBottomSheetDrag(); 

  $(document).on("click", handleClickOutside);

  $(".add-to-order").on("click", handleAddToOrder);

  initPageLoad();
  initStagger();
  initScrollAnimations();
  initSmoothScroll();
  initHeaderShrink();
  initOrderParallax();
  initScrollProgress();
  initButtonRipple();
  initSpecialsTilt();
  initCountUp();
  initCoursesSlider();
});

/* ======================================================
   Order dropdown
   ====================================================== */

function initOrderDropdowns() {
  const $dropdowns = $(".order-form-controls .form-dropdown");

  if ($dropdowns.length < 2) return;

  const $drinkDropdown = $dropdowns.eq(0);
  const $toppingDropdown = $dropdowns.eq(1);

  $drinkDropdown.addClass("drink-dropdown");
  $toppingDropdown.addClass("topping-dropdown");

  $drinkDropdown.find('input[type="hidden"]').attr("name", "drink_type");

  $toppingDropdown.find('input[type="hidden"]').attr("name", "topping").val("");

  const drinkValue =
    $drinkDropdown.find('input[type="hidden"]').val() ||
    $drinkDropdown.find(".dropdown-item.active").data("value") ||
    "shake";

  renderToppings(drinkValue);
}

function renderToppings(drinkValue) {
  const toppings = toppingList[drinkValue] || [];

  const $toppingDropdown = $(".order-form-controls .topping-dropdown").first();

  if (!$toppingDropdown.length) return;

  const $toppingMenu = $toppingDropdown.find(".dropdown-menu");
  const $toppingText = $toppingDropdown.find(".dropdown-text");
  const $toppingInput = $toppingDropdown.find('input[type="hidden"]');

  $toppingDropdown.removeClass("is-open");
  $toppingMenu.stop(true, true).hide().empty();

  $toppingText.text("Extra toppings");
  $toppingInput.val("");

  $.each(toppings, function (index, topping) {
    const $item = $("<li>", {
      class: "dropdown-item",
      text: topping.label,
    });

    $item.attr("data-value", topping.value);

    $toppingMenu.append($item);
  });
}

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

  if (isOpen) {
    $currentMenu.stop(true, true).slideUp(300);
  } else {
    $currentMenu.stop(true, true).slideDown(300);
  }
}

function handleDropdownItemClick(event) {
  event.stopPropagation();

  const $currentItem = $(this);
  const $currentDropdown = $currentItem.closest(".form-dropdown");

  const selectedText = $currentItem.text().trim();
  const selectedValue = $currentItem.attr("data-value");

  $currentDropdown.find(".dropdown-text").text(selectedText);

  $currentDropdown.find('input[type="hidden"]').val(selectedValue);

  $currentDropdown.find(".dropdown-item").removeClass("active");

  $currentItem.addClass("active");

  $currentDropdown.removeClass("is-open");

  $currentDropdown.find(".dropdown-menu").stop(true, true).slideUp(300);

  /*
   * Nếu item vừa chọn thuộc dropdown nước,
   * tạo lại danh sách topping tương ứng.
   */
  if ($currentDropdown.hasClass("drink-dropdown")) {
    renderToppings(selectedValue);
  }
}

function handleClickOutside() {
  $(".form-dropdown")
    .removeClass("is-open")
    .find(".dropdown-menu")
    .stop(true, true)
    .slideUp(300);
}

/* ======================================================
   Quantity
   ====================================================== */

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


  if ($quantityValue[0]) {
    void $quantityValue[0].offsetWidth;
  }

  $quantityValue.addClass("is-pop");
}

/* ======================================================
   Mobile Bottom Sheet Menu
   ====================================================== */

function initMobileBottomSheet() {
  const $menuButton = $(".hamburger-btn");
  const $menu = $(".header-content");
  const $backdrop = $(".mobile-menu-backdrop");

  /*
   * Không khởi tạo nếu thiếu phần tử HTML cần thiết.
   */
  if (!$menuButton.length || !$menu.length || !$backdrop.length) {
    return;
  }

  /*
   * Mở hoặc đóng menu khi nhấn hamburger.
   */
  $menuButton.on("click.mobileMenu", function (event) {
    event.preventDefault();
    event.stopPropagation();

    if (!mobileMenuMedia.matches) return;

    const shouldOpen = !$menu.hasClass("is-active");

    setMobileMenuState(shouldOpen);
  });

  /*
   * Nhấn vào lớp nền tối để đóng menu.
   */
  $backdrop.on("click.mobileMenu", function (event) {
    event.preventDefault();
    event.stopPropagation();

    closeMobileMenu({
      returnFocus: true,
    });
  });

  /*
   * Nhấn vào menu item thì đóng Bottom Sheet.
   */
  $menu.on("click.mobileMenu", ".nav-link", function () {
    closeMobileMenu();
  });

  /*
   * Nhấn phím Escape để đóng menu.
   */
  $(document).on("keydown.mobileMenu", function (event) {
    if (event.key !== "Escape") return;

    if (!$menu.hasClass("is-active")) return;

    closeMobileMenu({
      returnFocus: true,
    });
  });

  /*
   * Đồng bộ lại menu khi người dùng resize
   * từ mobile sang desktop hoặc ngược lại.
   */
  const syncMobileMenuMode = () => {
    closeMobileMenu();

    if (mobileMenuMedia.matches) {
      $menu.attr("aria-hidden", "true");
    } else {
      $menu.attr("aria-hidden", "false");
    }
  };

  if (typeof mobileMenuMedia.addEventListener === "function") {
    mobileMenuMedia.addEventListener("change", syncMobileMenuMode);
  } else {
    /*
     * Hỗ trợ trình duyệt cũ.
     */
    mobileMenuMedia.addListener(syncMobileMenuMode);
  }

  syncMobileMenuMode();
}

function setMobileMenuState(isOpen, options = {}) {
  const { returnFocus = false } = options;

  const $body = $("body");
  const $menuButton = $(".hamburger-btn");
  const $menu = $(".header-content");
  const $backdrop = $(".mobile-menu-backdrop");

  if (!$menuButton.length || !$menu.length || !$backdrop.length) {
    return;
  }

  /*
   * Menu chỉ được mở ở màn hình mobile.
   */
  const canOpen = mobileMenuMedia.matches && isOpen;

  /*
   * Xóa class cũ nếu trước đó dự án dùng no-scroll.
   */
  $body.removeClass("no-scroll");

  /*
   * Khóa cuộn trang khi Bottom Sheet đang mở.
   */
  $body.toggleClass("menu-open", canOpen);

  /*
   * Thay đổi trạng thái các thành phần.
   */
  $menuButton.toggleClass("is-active", canOpen);
  $menu.toggleClass("is-active", canOpen);
  $backdrop.toggleClass("is-active", canOpen);

  /*
   * Cập nhật thuộc tính hỗ trợ accessibility.
   */
  $menuButton.attr({
    "aria-expanded": String(canOpen),
    "aria-label": canOpen ? "Close menu" : "Open menu",
  });

  if (mobileMenuMedia.matches) {
    $menu.attr("aria-hidden", String(!canOpen));
  } else {
    $menu.attr("aria-hidden", "false");
  }

  $backdrop.attr({
    "aria-hidden": String(!canOpen),
    tabindex: canOpen ? "0" : "-1",
  });

  /*
   * Ngăn focus vào các link trong menu khi menu đang đóng.
   */
  const menuElement = $menu.get(0);

  if (menuElement && "inert" in menuElement) {
    menuElement.inert = mobileMenuMedia.matches && !canOpen;
  }

  /*
   * Sau khi đóng bằng backdrop hoặc Escape,
   * đưa focus trở lại hamburger.
   */
  if (returnFocus && mobileMenuMedia.matches) {
    $menuButton.trigger("focus");
  }
}

function openMobileMenu() {
  setMobileMenuState(true);
}

function closeMobileMenu(options = {}) {
  setMobileMenuState(false, options);
}

/* ======================================================
   Add to order
   ====================================================== */

function handleAddToOrder(event) {
  event.preventDefault();

  const $link = $(this);

  if ($link.hasClass("is-added")) return;

  const originalText = $link.text().trim();

  $link.data("original-text", originalText);
  $link.addClass("is-added").text("Added");

  setTimeout(() => {
    $link.removeClass("is-added").text($link.data("original-text"));
  }, 2000);
}

/* ======================================================
   Reduced motion
   ====================================================== */

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ======================================================
   Page load
   ====================================================== */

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

/* ======================================================
   Stagger
   ====================================================== */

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

/* ======================================================
   Scroll animations
   ====================================================== */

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
    elements.forEach((element) => {
      revealElement(element);
    });

    return;
  }

  elements.forEach((element) => {
    element.classList.add("will-animate");
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        revealElement(entry.target);
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  elements.forEach((element) => {
    observer.observe(element);
  });
}

/* ======================================================
   Smooth scroll
   ====================================================== */

function initSmoothScroll() {
  document.querySelectorAll('a.nav-link[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      /*
       * Đóng Bottom Sheet sau khi người dùng chọn menu.
       */
      closeMobileMenu();

      const headerHeight = document.querySelector(".header")?.offsetHeight || 0;

      const targetPosition =
        target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
  });
}

/* ======================================================
   Header shrink
   ====================================================== */

function initHeaderShrink() {
  const header = document.querySelector(".header");
  const mainContent = document.querySelector("main");

  if (!header) return;

  const updateMainPadding = () => {
    const isScrolled = header.classList.contains("is-scrolled");

    /*
     * Tạm bỏ trạng thái shrink để đo đúng chiều cao ban đầu.
     */
    if (isScrolled) {
      header.classList.remove("is-scrolled");
    }

    if (mainContent) {
      mainContent.style.paddingTop = `${header.offsetHeight}px`;
    }

    if (isScrolled) {
      header.classList.add("is-scrolled");
    }
  };

  updateMainPadding();

  window.addEventListener("resize", updateMainPadding);

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 60);
  };

  onScroll();

  window.addEventListener("scroll", onScroll, {
    passive: true,
  });
}

/* ======================================================
   Order parallax
   ====================================================== */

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

  window.addEventListener("scroll", onScroll, {
    passive: true,
  });
}

/* ======================================================
   Scroll progress
   ====================================================== */

function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress-bar");

  if (!bar) return;

  const onScroll = () => {
    const scrollTop = window.scrollY;

    const documentHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress =
      documentHeight > 0 ? (scrollTop / documentHeight) * 100 : 0;

    bar.style.width = `${progress}%`;
  };

  onScroll();

  window.addEventListener("scroll", onScroll, {
    passive: true,
  });
}

/* ======================================================
   Button ripple
   ====================================================== */

function initButtonRipple() {
  if (prefersReducedMotion()) return;

  const rippleDuration = 480;

  $(document).on("click", ".btn:not(.btn-qty)", function (event) {
    const $button = $(this);
    const element = this;
    const href = $button.attr("href");

    const isAnchor = element.tagName === "A";

    const isSubmit =
      element.tagName === "BUTTON" &&
      (element.getAttribute("type") === "submit" ||
        !element.getAttribute("type"));

    if (isAnchor || isSubmit) {
      event.preventDefault();
    }

    $button.addClass("is-pressing");

    const size = Math.max($button.outerWidth(), $button.outerHeight()) * 1.5;

    const offset = $button.offset();

    const $ripple = $('<span class="btn-ripple"></span>').css({
      width: size,
      height: size,
      left: event.pageX - offset.left - size / 2,
      top: event.pageY - offset.top - size / 2,
    });

    $button.append($ripple);

    $ripple.animate(
      {
        opacity: 0,
      },
      rippleDuration,
      function () {
        $(this).remove();

        $button.removeClass("is-pressing");

        if (isSubmit) {
          const form = element.closest("form");

          if (form) {
            if (typeof form.requestSubmit === "function") {
              form.requestSubmit();
            } else {
              form.submit();
            }
          }

          return;
        }

        if (
          isAnchor &&
          href &&
          href !== "#" &&
          !href.startsWith("javascript:")
        ) {
          window.location.assign(href);
        }
      },
    );
  });
}

/* ======================================================
   Specials tilt
   ====================================================== */

function initSpecialsTilt() {
  if (prefersReducedMotion()) return;

  if (!window.matchMedia("(pointer: fine)").matches) {
    return;
  }

  const $card = $(".specials-card");

  if (!$card.length) return;

  $card.on("mousemove", function (event) {
    const $element = $(this);

    const offset = $element.offset();
    const width = $element.outerWidth();
    const height = $element.outerHeight();

    const x = ((event.pageX - offset.left) / width - 0.5) * 10;

    const y = ((event.pageY - offset.top) / height - 0.5) * -10;

    $element.css(
      "transform",
      `perspective(900px) rotateY(${x}deg) rotateX(${y}deg)`,
    );
  });

  $card.on("mouseleave", function () {
    $(this).css("transform", "");
  });
}

/* ======================================================
   Count up
   ====================================================== */

function initCountUp() {
  $(".courses-pricing strong").each(function () {
    const $strong = $(this);

    if ($strong.find(".count-up").length) return;

    const html = $strong
      .html()
      .replace(
        /\$(\d+(?:\.\d+)?)/g,
        '<span class="count-up" data-count="$1">$0</span>',
      );

    $strong.html(html);
  });

  const $allTargets = $(".item-price, .count-up");

  $allTargets.each(function () {
    const $element = $(this);

    let target;

    if ($element.hasClass("item-price")) {
      target = parseFloat($element.text().replace(/[^0-9.]/g, ""));
    } else {
      target = parseFloat($element.data("count"));
    }

    $element.data("count-target", target);
    $element.data("count-done", false);
    $element.text("$0");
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

        const $element = $(entry.target);

        if ($element.data("count-done")) return;

        $element.data("count-done", true);

        animateCount($element, $element.data("count-target"));

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.5,
    },
  );

  $allTargets.each(function () {
    observer.observe(this);
  });
}

function restoreCountText($element) {
  const target = $element.data("count-target");

  const formatted = Number.isInteger(target)
    ? `$${target}`
    : `$${target.toFixed(1)}`;

  $element.text(formatted);
}

function animateCount($element, target) {
  const isDecimal = !Number.isInteger(target);

  $({
    value: 0,
  }).animate(
    {
      value: target,
    },
    {
      duration: 1200,
      easing: "swing",

      step: function () {
        const current = this.value;

        $element.text(
          isDecimal ? `$${current.toFixed(1)}` : `$${Math.floor(current)}`,
        );
      },

      complete: function () {
        restoreCountText($element);
      },
    },
  );
}

/* ======================================================
   Courses slider
   ====================================================== */

function initCoursesSlider() {
  const $track = $(".courses-slider-track");
  const $dotsContainer = $(".courses-slider-dots");
  const $viewport = $(".courses-slider-viewport");

  if (!$track.length || !$dotsContainer.length) {
    return;
  }

  const $slides = $track.find(".courses-slide");

  let currentIndex = 0;
  let autoTimer = null;

  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  const threshold = 50; // Khoảng cách rê chuột tối thiểu để chuyển sang slide khác (px)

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

    // Khôi phục lại transition mượt mà sau khi nhả chuột
    $track.css({
      transition: "transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
      transform: `translateX(-${currentIndex * 100}%)`,
    });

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
    if (!autoTimer) return;

    clearInterval(autoTimer);
    autoTimer = null;
  }

  $dots.on("click", function () {
    const index = Number($(this).data("slide"));

    goToSlide(index);
    startAutoPlay();
  });

  $(".courses-slider").on("mouseenter", stopAutoPlay);
  $(".courses-slider").on("mouseleave", startAutoPlay);

  // ============================================
  // LOGIC KÉO THẢ (DRAG & SWIPE)
  // ============================================

  // Chặn hành vi kéo ảnh (drag) mặc định của trình duyệt web
  $viewport.on("dragstart", function (e) {
    e.preventDefault();
  });

  $viewport.on("mousedown touchstart", function (e) {
    isDragging = true;

    // Lấy tọa độ X ban đầu (phân biệt chuột hay cảm ứng chạm)
    startX = e.type.includes("mouse")
      ? e.pageX
      : e.originalEvent.touches[0].clientX;

    // Tắt transition để track bám mượt theo con trỏ chuột
    $track.css("transition", "none");
    stopAutoPlay();
  });

  // Gắn sự kiện vào document để kéo ra ngoài khung ảnh vẫn nhận diện được
  $(document).on("mousemove.slider touchmove.slider", function (e) {
    if (!isDragging) return;

    currentX = e.type.includes("mouse")
      ? e.pageX
      : e.originalEvent.touches[0].clientX;

    const diffX = currentX - startX;

    // Di chuyển track động theo tọa độ tay/chuột
    $track.css(
      "transform",
      `translateX(calc(-${currentIndex * 100}% + ${diffX}px))`,
    );
  });

  $(document).on("mouseup.slider touchend.slider", function (e) {
    if (!isDragging) return;
    isDragging = false;

    currentX = e.type.includes("mouse")
      ? e.pageX
      : e.originalEvent.changedTouches[0].clientX;

    const diffX = currentX - startX;

    if (diffX > threshold) {
      goToSlide(currentIndex - 1);
    } else if (diffX < -threshold) {
      goToSlide(currentIndex + 1);
    } else {
      goToSlide(currentIndex);
    }

    startAutoPlay();
  });

  goToSlide(0);
  startAutoPlay();
}
function initBottomSheetDrag() {
  const $menu = $(".header-content");
  // Chỉ cho phép nắm kéo ở vùng trên cùng (chỗ thanh ngang và tiêu đề)
  // để không bị lỗi khi cuộn phần nội dung bên dưới
  const $dragArea = $(".mobile-sheet-handle, .mobile-sheet-header");

  let startY = 0;
  let currentY = 0;
  let isDragging = false;

  $dragArea.on("mousedown touchstart", function (e) {
    if (!$menu.hasClass("is-active")) return;
    isDragging = true;

    // Lấy tọa độ Y lúc bắt đầu chạm
    startY = e.type.includes("mouse")
      ? e.pageY
      : e.originalEvent.touches[0].clientY;

    // Tạm thời tắt transition CSS để menu di chuyển dính chặt theo ngón tay
    $menu.css("transition", "none");
  });

  $(document).on("mousemove.sheetDrag touchmove.sheetDrag", function (e) {
    if (!isDragging) return;

    currentY = e.type.includes("mouse")
      ? e.pageY
      : e.originalEvent.touches[0].clientY;
    const diffY = currentY - startY;

    // Kéo xuống thì mới cho menu di chuyển (diffY > 0)
    if (diffY > 0) {
      e.preventDefault(); // Ngăn hành vi cuộn trang hoặc reload
      $menu.css("transform", `translate(-50%, ${diffY}px)`);
    }
  });

  $(document).on("mouseup.sheetDrag touchend.sheetDrag", function (e) {
    if (!isDragging) return;
    isDragging = false;

    const diffY = currentY - startY;

    // Xóa inline CSS để trả lại quyền kiểm soát cho file CSS ban đầu
    $menu.css({
      transition: "",
      transform: "",
    });

    // Nếu người dùng kéo xuống một quãng lớn hơn 80px -> Đóng menu
    if (diffY > 80) {
      closeMobileMenu();
    }
  });
}
