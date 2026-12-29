function selectRequest(id) {
  document.getElementById("requestId").value = id;

  document.getElementById("responseSection").scrollIntoView({
    behavior: "smooth",
  });
}

function updateStats() {
  const cards = document.querySelectorAll(".request-card");
  let answered = 0;
  let pending = 0;

  cards.forEach((card) => {
    const status = card.querySelector(".status");

    if (status.classList.contains("answered")) {
      answered++;
    } else {
      pending++;
    }
  });

  document.getElementById("totalCount").textContent = cards.length;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("answeredCount").textContent = answered;
}

document
  .getElementById("supportForm")
  .addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("requestId").value;
    const action = document.getElementById("actionType").value;
    const response = document.getElementById("responseText").value.trim();

    if (!response) {
      alert("لطفاً متن پاسخ یا توضیحات ارجاع را وارد کنید.");
      return;
    }

    const card = document.querySelector('.request-card[data-id="' + id + '"]');

    if (!card) return;

    const status = card.querySelector(".status");
    const button = card.querySelector("button");
    const details = card.querySelector(".details");

    if (action === "answered") {
      status.textContent = "پاسخ داده شد";
      status.className = "status answered";
      button.textContent = "مشاهده پاسخ";
    } else {
      status.textContent = "ارجاع به کارشناس";
      status.className = "status referred";
      button.textContent = "مشاهده توضیحات ارجاع";
    }

    details.textContent = response;

    button.onclick = function () {
      alert(details.textContent);
    };

    alert("اطلاعات درخواست با موفقیت ثبت شد.");

    updateStats();
    this.reset();
  });

updateStats();
