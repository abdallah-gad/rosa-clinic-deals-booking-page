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

  // ====================== PRICE CALCULATION ======================
  const offerSelect = document.querySelector('select[name="offer"]');
  const branchSelect = document.querySelector('select[name="branch"]');
  const nationalitySelect = document.querySelector('select[name="nationality"]');
  const couponInput = document.getElementById("copon");
  const applyCouponBtn = document.getElementById("apply_coupon");
  const couponMessage = document.getElementById("coupon_message");
  const priceDisplay = document.getElementById("price");

  let basePrice = 0;
  let discountRate = 0;
  let appliedCoupon = "";
  let currentPricing = {
    basePrice: 0,
    discountAmount: 0,
    vatAmount: 0,
    finalPrice: 0,
    formatted: "يرجى اختيار العرض والفرع والجنسية",
  };

  const offerPrices = {
    "ديرما بن + إبرة نضارة وتوريد شفاه": 500,
    "إبرة ديفا للوجه + تنظيف وتلميع أسنان + 5 جلسات شد اللغلوغ + توريد شفاه": 1500,
    "فراكشنال + سكارليت + بلازما": 1000,
    "تقشير وجه كامل + إبرة سالمون": 995,
    "فيلر ستيلاج (1 مللي)": 800,
    "فيلر ستيلاج (3 مللي)": 1950,
    "بوتوكس الجبهة": 650,
    "بوتوكس كامل الوجه": 900,
    "زراعة أسنان أمريكية + التركيبة + الكشفية": 1700,
    "تقويم الأسنان (دفعة أولى)": 800,
    "ابتسامة هوليوود (قسط أول)": 1500,
    "تبييض وتلميع الأسنان بالليزر": 400,
    "3 جلسات ليزر لمنطقة واحدة": 250,
    "3 جلسات ليزر جسم كامل للسيدات": 750,
    "3 جلسات ليزر جسم كامل للرجال": 850,
    "5 زيارات لتكسير الدهون الموضعية بدون جراحة": 850,
  };

  offerSelect.addEventListener("change", function () {
    const selectedOffer = this.value;
    basePrice = offerPrices[selectedOffer] || 0;
    updatePrice();
  });

  branchSelect.addEventListener("change", updatePrice);
  nationalitySelect.addEventListener("change", updatePrice);

  couponInput.addEventListener("input", function () {
    discountRate = 0;
    appliedCoupon = "";
    couponMessage.innerHTML = "";
    updatePrice();
  });

  applyCouponBtn.addEventListener("click", function () {
    const code = couponInput.value.trim().toUpperCase();

    if (code === "W30") {
      discountRate = 0.2;
      appliedCoupon = "W30";
      couponMessage.innerHTML = `<span class="text-green-600">✅ تم تطبيق خصم 20% بنجاح!</span>`;
    } else {
      discountRate = 0;
      appliedCoupon = "";
      couponMessage.innerHTML = `<span class="text-red-500">❌ كود الخصم غير صحيح</span>`;
    }
    updatePrice();
  });

  function updatePrice() {
    if (basePrice === 0 || !branchSelect.value || !nationalitySelect.value) {
      currentPricing = {
        basePrice: basePrice,
        discountAmount: 0,
        vatAmount: 0,
        finalPrice: 0,
        formatted: "يرجى اختيار العرض والفرع والجنسية",
      };
      priceDisplay.innerText = currentPricing.formatted;
      return;
    }

    const discountAmount = Math.round(basePrice * discountRate);
    const afterDiscount = basePrice - discountAmount;
    const vatAmount =
      nationalitySelect.value === "none_saudi"
        ? Math.round(afterDiscount * 0.15)
        : 0;
    const finalPrice = afterDiscount + vatAmount;

    currentPricing = {
      basePrice: basePrice,
      discountAmount: discountAmount,
      vatAmount: vatAmount,
      finalPrice: finalPrice,
      formatted: `${finalPrice} ريال سعودي`,
    };

    priceDisplay.innerText = currentPricing.formatted;
  }

  // ====================== FORM SUBMISSION TO GOOGLE SHEETS ======================
  const form = document.getElementById("appointmentForm");
  const submitBtn = form.querySelector('button[type="submit"]');
  const successMsg = document.getElementById("successMessage");

  // إخفاء رسالة النجاح عند بدء التفاعل مع الفورم لطلب جديد
  form.addEventListener("input", function () {
    if (!successMsg.classList.contains("hidden")) {
      successMsg.classList.add("hidden");
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // تأكد من تحديث السعر قبل الإرسال
    updatePrice();

    const originalBtnText = submitBtn.innerText;
    submitBtn.innerText = "جاري التسجيل...";
    submitBtn.disabled = true;

    const formData = new FormData(form);

    const nationalityArabic =
      nationalitySelect.value === "saudi"
        ? "سعودي"
        : nationalitySelect.value === "none_saudi"
          ? "غير سعودي"
          : "";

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
    formData.set("nationality", nationalityArabic);
    formData.set("is_gift", isGiftCheckbox.checked ? "نعم" : "لا");
    formData.set("sender_name", senderNameVal);
    formData.set("sender_phone", senderPhoneVal);
    formData.set("copon", appliedCoupon || "لم يتم استخدام كود");
    formData.set("base_price", String(currentPricing.basePrice));
    formData.set("discount_amount", String(currentPricing.discountAmount));
    formData.set("vat_amount", String(currentPricing.vatAmount));
    formData.set("final_price", String(currentPricing.finalPrice));

    const scriptURL =
      "https://script.google.com/macros/s/AKfycbxE6CNZHrhDM4PPvyTefSC8IDH1zVlPnXr-0U0jMYIPySA1BNhnx2YTU51OrLlsQ_aL/exec";

    fetch(scriptURL, {
      method: "POST",
      body: formData,
      mode: "no-cors",
    })
      .then(() => {
        form.reset();
        giftFieldsDiv.classList.add("hidden");
        giftInputs.forEach((input) => (input.required = false));
        couponMessage.innerHTML = "";
        basePrice = 0;
        discountRate = 0;
        appliedCoupon = "";
        updatePrice();

        // إظهار رسالة النجاح وإبقاؤها ظاهرة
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