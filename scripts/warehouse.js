function updateOrder(button) {
  const row = button.closest("tr");
  const status = row.querySelector(".status");

  if (status.textContent === "جدید") {
    status.textContent = "در حال بسته‌بندی";
    button.textContent = "ثبت آماده ارسال";
    alert("سفارش وارد مرحله بسته‌بندی شد.");
  } else if (status.textContent === "در حال بسته‌بندی") {
    status.textContent = "آماده ارسال";
    button.textContent = "تکمیل شد";
    button.disabled = true;
    alert("سفارش برای تحویل به شرکت حمل‌ونقل آماده است.");
  }
}
