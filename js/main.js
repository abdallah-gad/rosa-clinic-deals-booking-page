// js/main.js
document.addEventListener("DOMContentLoaded", function () {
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