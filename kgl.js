// KGL GROCERIES JS
// GLOBAL VARIABLES

let loggedInUser = null; // Store logged-in user data
let deletedReports = []; // Store deleted reports
let deletedSales = [];   // Store deleted sales
let deletedProcurement = []; // Store deleted procurement items

// GLOBAL UTILITY FUNCTIONS

function fadeIn(element, duration = 600) {
  element.style.opacity = 0;
  element.style.display = "block";
  let last = +new Date();
  const tick = function () {
    element.style.opacity =
      +element.style.opacity + (new Date() - last) / duration;
    last = +new Date();
    if (+element.style.opacity < 1) {
      (window.requestAnimationFrame && requestAnimationFrame(tick)) ||
        setTimeout(tick, 16);
    }
  };
  tick();
}

function fadeOut(element, duration = 600) {
  element.style.opacity = 1;
  let last = +new Date();
  const tick = function () {
    element.style.opacity =
      +element.style.opacity - (new Date() - last) / duration;
    last = +new Date();
    if (+element.style.opacity > 0) {
      (window.requestAnimationFrame && requestAnimationFrame(tick)) ||
        setTimeout(tick, 16);
    } else {
      element.style.display = "none";
    }
  };
  tick();
}

function usdFormat(amount) {
  return `$${Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}


// LOGIN SYSTEM

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector(".login-form");
  const recoveryForm = document.querySelector(".recovery-form");
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");
  const sliderSection = document.querySelector(".slider-section");
  const slides = document.querySelectorAll(".slider-section .slide");
  let currentSlide = 0;

  //  Autoplay slider

  if (slides.length > 0) {
    setInterval(() => {
      slides.forEach((s) => s.classList.remove("active"));
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add("active");
    }, 3000);
  }

  // Show Forgot Password 

  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", (e) => {
      e.preventDefault();
      const forgotSection = document.querySelector(".forgot-password-section");
      if (forgotSection.style.display === "block") {
        fadeOut(forgotSection);
      } else {
        fadeIn(forgotSection);
      }
    });
  }

  //  Login Form 

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = loginForm.username.value.trim();
      const role = loginForm.role.value;
      if (!username || !role) {
        alert("Please enter username and select role!");
        return;
      }

      // Store logged-in user

      loggedInUser = {
        name: username,
        role: role,
        photo: "assets/images/user.png", // default photo
      };

      localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));
      alert(`Welcome ${loggedInUser.name} (${loggedInUser.role})`);

      // Redirect to dashboard
      window.location.href = "dashboard.html";
    });
  }

  //  Password Recovery 

  if (recoveryForm) {
    recoveryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullname = recoveryForm.fullname.value.trim();
      const email = recoveryForm.email.value.trim();
      if (!fullname || !email) {
        alert("Enter full name and email!");
        return;
      }
      alert(`Password reset link sent to ${email}`);
      recoveryForm.reset();
    });
  }
});

// DASHBOARD FUNCTIONS

document.addEventListener("DOMContentLoaded", () => {
  // -------------------- Check login --------------------
  const userInfoSpan = document.querySelector(".user-info span");
  const userInfoImg = document.querySelector(".user-info img");
  const sidebarLinks = document.querySelectorAll(".sidebar li");

  const savedUser = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!savedUser && window.location.pathname.includes("dashboard.html")) {
    window.location.href = "index.html";
    return;
  } else if (savedUser) {
    loggedInUser = savedUser;
    if (userInfoSpan) userInfoSpan.textContent = loggedInUser.role;
    if (userInfoImg) userInfoImg.src = loggedInUser.photo;

    // Show / hide sidebar links based on role
    sidebarLinks.forEach((li) => {
      const roles = li.dataset.role;
      if (!roles.includes(loggedInUser.role) && roles !== "all") {
        li.style.display = "none";
      }
    });
  }

  //  Notifications

  const notifIcon = document.querySelector(".notification-icon");
  const notifPanel = document.querySelector(".notifications-panel");
  const closeNotif = document.querySelector(".close-notifications");

  if (notifIcon && notifPanel) {
    notifIcon.addEventListener("click", () => {
      notifPanel.classList.toggle("show");
    });
    closeNotif.addEventListener("click", () => {
      notifPanel.classList.remove("show");
    });
  }

  // Sales Histogram 

  const histogramCanvas = document.getElementById("histogram");
  if (histogramCanvas) {
    const ctx = histogramCanvas.getContext("2d");
    const labels = ["Maize", "Beans", "Rice", "Lentils", "Sugar", "Oil"];
    const data = [25, 15, 20, 10, 30, 12]; // sample trade data
    const colors = ["#14f18a", "#0d6efd", "#fd7e14", "#dc3545", "#6f42c1", "#1593c9"];

    const canvasWidth = histogramCanvas.width;
    const canvasHeight = histogramCanvas.height;
    const padding = 50;
    const maxData = Math.max(...data);
    const barWidth = (canvasWidth - padding * 2) / data.length - 20;

    // Draw axes
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvasHeight - padding);
    ctx.lineTo(canvasWidth - padding + 10, canvasHeight - padding);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw bars
    data.forEach((value, i) => {
      const x = padding + i * (barWidth + 20) + 10;
      const y = canvasHeight - padding - (value / maxData) * (canvasHeight - padding * 2);
      const height = (value / maxData) * (canvasHeight - padding * 2);
      ctx.fillStyle = colors[i];
      ctx.fillRect(x, y, barWidth, height);

      // Draw labels
      ctx.fillStyle = "#333";
      ctx.font = "14px Arial";
      ctx.textAlign = "center";
      ctx.fillText(labels[i], x + barWidth / 2, canvasHeight - padding + 20);
      ctx.fillText(value, x + barWidth / 2, y - 5);
    });
  }

  // PROCUREMENT 

  const addItemForm = document.querySelector(".add-item-form");
  if (addItemForm) {
    addItemForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const produce = addItemForm.produce_name.value;
      const qty = addItemForm.quantity.value;
      const quality = addItemForm.quality.value;
      const price = addItemForm.price.value;
      const status = addItemForm.status.value;

      if (!produce || !qty || !quality || !price || !status) {
        alert("All fields are required!");
        return;
      }

      const tbody = document.querySelector(".item-list-section table tbody");
      const newRow = document.createElement("tr");
      newRow.innerHTML = `
        <td><img src="assets/images/items/${produce.toLowerCase()}.jpg" width="50"></td>
        <td>${produce}</td>
        <td>${qty} Tons</td>
        <td>${quality}</td>
        <td>${usdFormat(price)}</td>
        <td>${status}</td>
        <td>${new Date().toLocaleString()}</td>
      `;
      tbody.appendChild(newRow);
      addItemForm.reset();
      alert("New item added ✅");

      // Add to dashboard table
      const dashboardTable = document.querySelector(".dashboard-stock-summary tbody");
      if (dashboardTable) {
        const dashRow = document.createElement("tr");
        dashRow.innerHTML = `
          <td>${produce}</td>
          <td>${qty} Tons</td>
          <td>${status}</td>
          <td>${usdFormat(price)}</td>
        `;
        dashboardTable.appendChild(dashRow);
      }
    });
  }

  //  SALES 

  const salesForm = document.querySelector(".record-sale form");
  if (salesForm) {
    salesForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(salesForm);
      const tbody = document.querySelector(".sales-history table tbody");

      const newRow = document.createElement("tr");
      newRow.innerHTML = `
        <td>#ORD-${Math.floor(Math.random() * 1000)}</td>
        <td>${formData.get("customer-name")}</td>
        <td>${formData.get("customer-email")}</td>
        <td>${formData.get("produce-name")}</td>
        <td>${formData.get("quantity")} Tons</td>
        <td>${usdFormat(formData.get("total-amount"))}</td>
        <td>${formData.get("sales-agent")}</td>
        <td>${formData.get("date-purchased")}</td>
        <td>${formData.get("date-received")}</td>
        <td>${formData.get("customer-comment")}</td>
        <td class="status">Pending</td>
        <td class="reason"></td>
        <td>
          <button class="accept-btn">Accept</button>
          <button class="reject-btn">Reject</button>
        </td>
      `;
      tbody.appendChild(newRow);
      salesForm.reset();
      alert("Sale recorded ✅");
    });
  }

  // ACCEPT / REJECT BUTTONS

  document.addEventListener("click", (e) => {
    if (e.target.matches(".accept-btn")) {
      const row = e.target.closest("tr");
      const statusCell = row.querySelector(".status");
      if (statusCell) statusCell.textContent = "Accepted";
      alert("Order Accepted ✅");
    }

    if (e.target.matches(".reject-btn")) {
      const row = e.target.closest("tr");
      const statusCell = row.querySelector(".status");
      const reasonCell = row.querySelector(".reason");
      const reason = row.querySelector("textarea").value.trim();
      if (!reason) {
        alert("Please enter rejection reason!");
        return;
      }
      if (statusCell) statusCell.textContent = "Rejected";
      if (reasonCell) reasonCell.textContent = reason;
      alert("Order Rejected ❌");
    }
  });

  // REPORTS 
  
  const reportsTable = document.querySelector(".customer-reports-table table tbody");
  const restoreBtn = document.getElementById("restoreDeleted");
  if (reportsTable) {
    reportsTable.addEventListener("click", (e) => {
      if (e.target.matches(".delete-comment")) {
        const role = prompt("Enter your role (Manager/Director) to delete:");
        if (role !== "Manager" && role !== "Director") {
          alert("Only Manager/Director can delete!");
          return;
        }
        const row = e.target.closest("tr");
        deletedReports.push({ html: row.innerHTML, index: Array.from(reportsTable.rows).indexOf(row) });
        row.remove();
        alert("Comment deleted ✅");
      }
    });
  }

  if (restoreBtn) {
    restoreBtn.addEventListener("click", () => {
      if (deletedReports.length === 0) {
        alert("No deleted comments to restore!");
        return;
      }
      deletedReports.forEach((item) => {
        const row = reportsTable.insertRow(item.index);
        row.innerHTML = item.html;
      });
      deletedReports = [];
      alert("Deleted comments restored ✅");
    });
  }
});