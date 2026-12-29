function updateStats() {
  const rows = document.querySelectorAll("#ordersTable tr");
  let sent = 0;
  let ready = 0;

  rows.forEach((row) => {
    const status = row.querySelector(".status");

    if (status.classList.contains("sent")) {
      sent++;
    } else {
      ready++;
    }
  });

  document.getElementById("readyCount").textContent = ready;
  document.getElementById("sentCount").textContent = sent;
  document.getElementById("totalCount").textContent = rows.length;
}

function searchOrders() {
  const searchValue = document
    .getElementById("searchInput")
    .value.toLowerCase();

  const rows = document.querySelectorAll("#ordersTable tr");
  let visibleCount = 0;

  rows.forEach((row) => {
    const matches = row.textContent.toLowerCase().includes(searchValue);

    row.style.display = matches ? "" : "none";

    if (matches) visibleCount++;
  });

  document.getElementById("emptyMessage").style.display =
    visibleCount === 0 ? "block" : "none";
}

function editShipment(button) {
  const row = button.closest("tr");

  document.getElementById("orderId").value = row.cells[0].textContent;

  const company = row.querySelector(".company").textContent;
  document.getElementById("company").value = company === "-" ? "" : company;

  const tracking = row.querySelector(".tracking").textContent;
  document.getElementById("trackingCode").value =
    tracking === "-" ? "" : tracking;

  document.getElementById("shipmentForm").scrollIntoView({
    behavior: "smooth",
  });
}

document
  .getElementById("shipmentForm")
  .addEventListener("submit", function (event) {
    event.preventDefault();

    const orderId = document.getElementById("orderId").value;
    const company = document.getElementById("company").value;
    const tracking = document.getElementById("trackingCode").value.trim();

    const rows = document.querySelectorAll("#ordersTable tr");
    let found = false;

    rows.forEach((row) => {
      if (row.cells[0].textContent === orderId) {
        row.querySelector(".company").textContent = company;
        row.querySelector(".tracking").textContent = tracking;

        const status = row.querySelector(".status");
        status.textContent = "تحویل به حمل‌ونقل";
        status.classList.add("sent");

        row.cells[6].querySelector("button").textContent = "ویرایش اطلاعات";

        found = true;
      }
    });

    if (found) {
      alert("اطلاعات ارسال با موفقیت ثبت شد.");
      updateStats();
      this.reset();
    }
  });

updateStats();
