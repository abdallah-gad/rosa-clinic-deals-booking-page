// js/main.js
document.addEventListener("DOMContentLoaded", function () {
  // ====================== LIMITED OFFER COUNTDOWN ======================
  // يضبط عداد 48 ساعة تلقائياً لكل زائر ويمكنك تغييره لأيام أو ساعات حسب الحملة
  const OFFER_DURATION_HOURS = 48;
  const STORAGE_KEY = "rosa_offer_deadline_v1";

  let deadline = Number(localStorage.getItem(STORAGE_KEY));
  if (!deadline || deadline <= Date.now()) {
    deadline = Date.now() + OFFER_DURATION_HOURS * 60 * 60 * 1000;
    localStorage.setItem(STORAGE_KEY, String(deadline));
  }

  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, "0");
  }

  function updateCountdown() {
    let diff = deadline - Date.now();
    if (diff <= 0) {
      deadline = Date.now() + OFFER_DURATION_HOURS * 60 * 60 * 1000;
      localStorage.setItem(STORAGE_KEY, String(deadline));
      diff = deadline - Date.now();
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (daysEl) daysEl.innerText = pad2(days);
    if (hoursEl) hoursEl.innerText = pad2(hours);
    if (minsEl) minsEl.innerText = pad2(mins);
    if (secsEl) secsEl.innerText = pad2(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ====================== GIFT FIELDS TOGGLE ======================
  const isGiftCheckbox = document.getElementById("is_gift");
  const giftFieldsDiv = document.getElementById("gift_fields");
  const giftInputs = giftFieldsDiv.querySelectorAll("input");

  isGiftCheckbox.addEventListener("change", function () {
    if (this.checked) {
      giftFieldsDiv.classList.remove("hidden");
      giftInputs.forEach((input) => (input.required = true));
    } else {
      giftFieldsDiv.classList.add("hidden");
      giftInputs.forEach((input) => {
        input.required = false;
        input.value = "";
      });
    }
  });

  // ====================== FORM SUBMISSION TO GOOGLE SHEETS ======================
  const form = document.getElementById("appointmentForm");
  const submitBtn = form.querySelector('button[type="submit"]');
  const successMsg = document.getElementById("successMessage");

  form.addEventListener("input", function () {
    if (!successMsg.classList.contains("hidden")) {
      successMsg.classList.add("hidden");
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const originalBtnText = submitBtn.innerText;
    submitBtn.innerText = "جاري التسجيل...";
    submitBtn.disabled = true;

    const formData = new FormData(form);

    const senderNameVal =
      isGiftCheckbox.checked && form.sender_name
        ? form.sender_name.value.trim() || "لا يوجد"
        : "لا يوجد";

    const senderPhoneVal =
      isGiftCheckbox.checked && form.sender_phone
        ? form.sender_phone.value.trim() || "لا يوجد"
        : "لا يوجد";

    formData.set("name", form.name.value.trim());
    formData.set("phone", form.phone.value.trim());
    formData.set("city", form.city.value.trim());
    formData.set("is_gift", isGiftCheckbox.checked ? "نعم" : "لا");
    formData.set("sender_name", senderNameVal);
    formData.set("sender_phone", senderPhoneVal);
    formData.set("offer_banner", "عرض استثنائي خصم 30 ٪؜ لفترة محدودة");

    const scriptURL =
      "https://script.google.com/macros/s/AKfycbxxqQrwfvZU3Owx8x7wyR8zQSsiPwjYZmGF60WFGlAfYwoHZdEbxeR3WWxlUNlDQ3HupA/exec";

    fetch(scriptURL, {
      method: "POST",
      body: formData,
      mode: "no-cors",
    })
      .then(() => {
        form.reset();
        giftFieldsDiv.classList.add("hidden");
        giftInputs.forEach((input) => (input.required = false));

        successMsg.classList.remove("hidden");
        successMsg.scrollIntoView({ behavior: "smooth", block: "center" });

        submitBtn.innerText = originalBtnText;
        submitBtn.disabled = false;
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("حدث خطأ أثناء إرسال البيانات. يرجى المحاولة مرة أخرى.");
        submitBtn.innerText = originalBtnText;
        submitBtn.disabled = false;
      });
  });
});