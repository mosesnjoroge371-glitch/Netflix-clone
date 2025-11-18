// script.js
// - Infinite movie loading for rows and page vertical loading
// - Click handlers for sidebar and topnav navigation
// - Client-side auth (signup/login/forgot/reset) using SubtleCrypto hashing and localStorage

(function () {
  /* ===== image pool & infinite scrolling ===== */
  const imagePool = [
    "./images/download-1.jpg",
    "./images/download-2.jpg",
    "./images/flash-season-1.jpg",
    "./images/images-1.jpg",
    "./images/images.jpg",
    "./images/mv5.jpg",
    "./images/demon-slayer-infinity-castle.jpg",
    "./images/big-bang.jpg",
    "./images/download.jpg",
    "./images/last-air-bender.jpg",
    "./images/shameless.jpg",
    "./images/the-good-doctor.jpg",
    "./images/lucifer.jpg",
    "./images/sex-education.jpg",
  ];

  let poolIndex = 0;
  function nextImage() {
    const img = imagePool[poolIndex % imagePool.length];
    poolIndex += 1;
    return img;
  }

  function setupRowInfinite(row) {
    if (!row) return;
    const sentinel = document.createElement("div");
    sentinel.className = "row-sentinel";
    sentinel.style.minWidth = "1px";
    row.appendChild(sentinel);
    // helper: turn an image src into a safe movie key
    function filenameToKey(src) {
      const name = src
        .split("/")
        .pop()
        .replace(/\.[^.]+$/, "");
      return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    }

    function createThumb(src) {
      const key = filenameToKey(src);
      const a = document.createElement("a");
      a.className = "movie-thumb";
      a.href = `movie.html?movie=${encodeURIComponent(key)}`;
      a.title = key;

      const img = document.createElement("img");
      img.src = src;
      img.alt = key;
      img.loading = "lazy";
      a.appendChild(img);

      const overlay = document.createElement("div");
      overlay.className = "overlay";
      overlay.innerHTML = `<i class="fa-solid fa-play"></i><span class="movie-title">${key.replace(
        /-/g,
        " "
      )}</span>`;
      a.appendChild(overlay);
      return a;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            for (let i = 0; i < 6; i++) {
              const src = nextImage();
              const thumb = createThumb(src);
              row.insertBefore(thumb, sentinel);
            }
          }
        });
      },
      { root: row, threshold: 0.9 }
    );

    io.observe(sentinel);
  }

  function setupAllRows() {
    const rows = document.querySelectorAll(".movie-row");
    rows.forEach(setupRowInfinite);
  }

  function setupVerticalInfinite() {
    const pageSentinel = document.getElementById("page-end-sentinel");
    if (!pageSentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const section = document.createElement("section");
            section.className = "row";
            const h2 = document.createElement("h2");
            h2.textContent = "More to watch";
            const movieRow = document.createElement("div");
            movieRow.className = "movie-row";

            // create 7 thumbs (anchors with overlays)
            function filenameToKey(src) {
              const name = src
                .split("/")
                .pop()
                .replace(/\.[^.]+$/, "");
              return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            }
            function createThumb(src) {
              const key = filenameToKey(src);
              const a = document.createElement("a");
              a.className = "movie-thumb";
              a.href = `movie.html?movie=${encodeURIComponent(key)}`;
              a.title = key;
              const img = document.createElement("img");
              img.src = src;
              img.alt = key;
              img.loading = "lazy";
              a.appendChild(img);
              const overlay = document.createElement("div");
              overlay.className = "overlay";
              overlay.innerHTML = `<i class="fa-solid fa-play"></i><span class="movie-title">${key.replace(
                /-/g,
                " "
              )}</span>`;
              a.appendChild(overlay);
              return a;
            }

            for (let i = 0; i < 7; i++) {
              const src = nextImage();
              movieRow.appendChild(createThumb(src));
            }

            section.appendChild(h2);
            section.appendChild(movieRow);
            pageSentinel.parentNode.insertBefore(section, pageSentinel);
            setupRowInfinite(movieRow);
          }
        });
      },
      { root: null, threshold: 0.1 }
    );

    observer.observe(pageSentinel);
  }

  /* ===== navigation for icons ===== */
  function setupIconNavigation() {
    const map = {
      "fa-magnifying-glass": "search.html",
      "fa-house": "index.html",
      "fa-clapperboard": "movies.html",
      "fa-tv": "tv.html",
      "fa-bookmark": "mylist.html",
      "fa-plus": "mylist.html",
    };

    document.querySelectorAll(".sidebar i").forEach((icon) => {
      const classes = Array.from(icon.classList);
      let target = null;
      for (const k in map) if (classes.includes(k)) target = map[k];
      icon.style.cursor = "pointer";
      icon.addEventListener("click", () => {
        if (target) window.location.href = target;
      });
    });

    document.querySelectorAll(".topnav .nav-item").forEach((a) => {
      const dest = a.getAttribute("data-link");
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (dest) window.location.href = dest;
      });
    });
  }

  /* ===== client-side auth ===== */
  // uses SubtleCrypto SHA-256 for hashing (not a substitute for server-side auth)
  async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem("users") || "{}");
    } catch {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
  }

  function generateSalt(len = 16) {
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("");
  }

  async function registerUser(email, password) {
    const users = getUsers();
    if (users[email]) throw new Error("Account already exists");
    const salt = generateSalt();
    const hash = await sha256(salt + password);
    users[email] = { salt, hash };
    saveUsers(users);
    localStorage.setItem("currentUser", email);
    return true;
  }

  async function loginUser(email, password) {
    const users = getUsers();
    const u = users[email];
    if (!u) throw new Error("No account for that email");
    const hash = await sha256(u.salt + password);
    if (hash !== u.hash) throw new Error("Invalid password");
    localStorage.setItem("currentUser", email);
    return true;
  }

  function logoutUser() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  }

  function getCurrentUser() {
    return localStorage.getItem("currentUser");
  }

  // Forgot / reset: store a short numeric code per email in localStorage
  function createResetCode(email) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem(
      "reset_" + email,
      JSON.stringify({ code, created: Date.now() })
    );
    return code;
  }

  function verifyResetCode(email, code) {
    try {
      const entry = JSON.parse(
        localStorage.getItem("reset_" + email) || "null"
      );
      if (!entry) return false;
      // expire 15 minutes
      if (Date.now() - entry.created > 1000 * 60 * 15) return false;
      return entry.code === String(code);
    } catch {
      return false;
    }
  }

  async function resetPassword(email, code, newPassword) {
    if (!verifyResetCode(email, code))
      throw new Error("Invalid or expired reset code");
    const users = getUsers();
    if (!users[email]) throw new Error("No account for that email");
    const salt = generateSalt();
    const hash = await sha256(salt + newPassword);
    users[email] = { salt, hash };
    saveUsers(users);
    localStorage.removeItem("reset_" + email);
    localStorage.setItem("currentUser", email);
    return true;
  }

  /* ===== form handlers (register/login/forgot) ===== */
  function bindAuthForms() {
    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
      signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = signupForm
          .querySelector('[name="email"]')
          .value.trim()
          .toLowerCase();
        const password = signupForm.querySelector('[name="password"]').value;
        const info = signupForm.querySelector(".form-info");
        info.textContent = "";
        try {
          if (!email || !password)
            throw new Error("Email and password required");
          if (password.length < 6)
            throw new Error("Password must be at least 6 characters");
          await registerUser(email, password);
          info.style.color = "lightgreen";
          info.textContent = "Account created — redirecting...";
          setTimeout(() => (window.location.href = "profile.html"), 900);
        } catch (err) {
          info.style.color = "#f66";
          info.textContent = err.message;
        }
      });
    }

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = loginForm
          .querySelector('[name="email"]')
          .value.trim()
          .toLowerCase();
        const password = loginForm.querySelector('[name="password"]').value;
        const info = loginForm.querySelector(".form-info");
        info.textContent = "";
        try {
          await loginUser(email, password);
          info.style.color = "lightgreen";
          info.textContent = "Login successful — redirecting...";
          setTimeout(() => (window.location.href = "profile.html"), 600);
        } catch (err) {
          info.style.color = "#f66";
          info.textContent = err.message;
        }
      });
    }

    const forgotForm = document.getElementById("forgot-form");
    if (forgotForm) {
      const requestSection = forgotForm.querySelector(".request");
      const resetSection = forgotForm.querySelector(".reset");
      const infoReq = forgotForm.querySelector(".info-request");
      const infoReset = forgotForm.querySelector(".info-reset");

      requestSection.querySelector("button").addEventListener("click", (e) => {
        e.preventDefault();
        const email = requestSection
          .querySelector('[name="email"]')
          .value.trim()
          .toLowerCase();
        infoReq.textContent = "";
        if (!email) {
          infoReq.style.color = "#f66";
          infoReq.textContent = "Enter your email";
          return;
        }
        const users = getUsers();
        if (!users[email]) {
          infoReq.style.color = "#f66";
          infoReq.textContent = "No account for that email";
          return;
        }
        const code = createResetCode(email);
        // no email server — we show the code for demo purposes
        infoReq.style.color = "lightgreen";
        infoReq.innerHTML = `Reset code (demo): <strong>${code}</strong>. Use it below to reset your password.`;
        resetSection.style.display = "block";
      });

      resetSection
        .querySelector("button")
        .addEventListener("click", async (e) => {
          e.preventDefault();
          const email = resetSection
            .querySelector('[name="email-reset"]')
            .value.trim()
            .toLowerCase();
          const code = resetSection.querySelector('[name="code"]').value.trim();
          const newPass = resetSection.querySelector(
            '[name="new-password"]'
          ).value;
          infoReset.textContent = "";
          try {
            if (!email || !code || !newPass)
              throw new Error("All fields are required");
            if (newPass.length < 6)
              throw new Error("Password must be at least 6 characters");
            await resetPassword(email, code, newPass);
            infoReset.style.color = "lightgreen";
            infoReset.textContent =
              "Password reset — redirecting to profile...";
            setTimeout(() => (window.location.href = "profile.html"), 700);
          } catch (err) {
            infoReset.style.color = "#f66";
            infoReset.textContent = err.message;
          }
        });
    }

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn)
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        logoutUser();
      });
  }

  /* show current user in profile page */
  function populateProfile() {
    const el = document.getElementById("profile-email");
    if (!el) return;
    const user = getCurrentUser();
    if (!user) {
      el.textContent = "Not logged in";
      return;
    }
    el.textContent = user;
  }

  /* ===== Initialize everything ===== */
  document.addEventListener("DOMContentLoaded", () => {
    setupAllRows();
    setupVerticalInfinite();
    setupIconNavigation();
    bindAuthForms();
    populateProfile();
  });
})();
