let hasError = false;
let errorFields = [];

// 取得表單元素
const form = document.getElementById("register-form");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");
const errorMessage = document.getElementById("error-message");
const submitButton = document.querySelector("button[type='submit']");
const indicator = document.getElementById("strength-indicator");

// 初始狀態：禁用註冊按鈕
submitButton.disabled = true;

// 監聽輸入變化，控制按鈕可用性
const inputs = [usernameInput, emailInput, passwordInput, confirmPasswordInput];
inputs.forEach(input => {
    input.addEventListener("input", checkFormValidity);
});

// 表單提交時檢查
form.addEventListener("submit", function (event) {
    let hasError = false;
    let firstErrorElement = null;
    let errorFields = [];

    // 清除之前的錯誤訊息
    errorMessage.style.display = "none";
    errorMessage.innerHTML = "";

    // 檢查必填欄位
    if (usernameInput.value.trim() === "") setError(usernameInput, "使用者名稱");
    if (emailInput.value.trim() === "" || !validateEmail(emailInput.value)) setError(emailInput, "電子郵件格式錯誤");
    if (passwordInput.value.trim() === "") setError(passwordInput, "密碼");
    if (confirmPasswordInput.value.trim() === "" || passwordInput.value !== confirmPasswordInput.value) setError(confirmPasswordInput, "確認密碼不匹配");

    // 若有錯誤，阻止表單提交，並顯示錯誤訊息
    if (hasError) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        errorMessage.style.display = "block";
        errorMessage.innerHTML = `<strong>⚠️ 資料未填寫完整：</strong> ${errorFields.join("、")}`;
    }
});

// 設定錯誤欄位
function setError(element, fieldName) {
    element.classList.add("error-border");
    errorFields.push(fieldName);
    hasError = true;
}

// 移除錯誤樣式
function removeError(element) {
    element.classList.remove("error-border");
}

// 即時電子郵件格式驗證
emailInput.addEventListener("input", function () {
    if (!validateEmail(emailInput.value)) {
        setError(emailInput, "電子郵件格式錯誤");
    } else {
        removeError(emailInput);
    }
});

// 即時確認密碼是否匹配
confirmPasswordInput.addEventListener("input", function () {
    if (passwordInput.value !== confirmPasswordInput.value) {
        setError(confirmPasswordInput, "確認密碼不匹配");
    } else {
        removeError(confirmPasswordInput);
    }
});

// 檢查表單是否完整，以決定是否啟用按鈕
function checkFormValidity() {
    if (
        usernameInput.value.trim() !== "" &&
        validateEmail(emailInput.value) &&
        passwordInput.value.trim() !== "" &&
        confirmPasswordInput.value === passwordInput.value
    ) {
        submitButton.disabled = false;
    } else {
        submitButton.disabled = true;
    }
}

// 電子郵件格式驗證函數
function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

// 密碼強度指示器
passwordInput.addEventListener("input", () => {
    const val = passwordInput.value;
    let strength = "弱";

    if (val.length > 8 && /[A-Z]/.test(val) && /[0-9]/.test(val) && /[!@#$%^&*]/.test(val)) {
        strength = "強";
    } else if (val.length > 6) {
        strength = "中等";
    }

    indicator.textContent = `密碼強度：${strength}`;
    indicator.className = `strength-indicator ${strength}`;
});

// 表單提交時檢查，若驗證成功則顯示成功提示
form.addEventListener("submit", function (event) {
    event.preventDefault(); // 攔截表單預設提交行為
  
    // 初步清空錯誤訊息
    errorMessage.style.display = "none";
    errorMessage.innerHTML = "";
    hasError = false;
    errorFields = [];
  
    // 檢查各欄位
    if (usernameInput.value.trim() === "") setError(usernameInput, "使用者名稱");
    if (emailInput.value.trim() === "" || !validateEmail(emailInput.value)) {
      setError(emailInput, "請填寫可用電子郵件");
    }
    if (passwordInput.value.trim() === "") setError(passwordInput, "密碼");
    if (confirmPasswordInput.value.trim() === "") {
      setError(confirmPasswordInput, "確認密碼");
    } else if (passwordInput.value !== confirmPasswordInput.value) {
      setError(confirmPasswordInput, "密碼不匹配，請重新輸入");
    }
  
    // 若有錯誤，顯示錯誤訊息
    if (hasError) {
      errorMessage.style.display = "block";
      errorMessage.innerHTML = `<strong>⚠️ 資料未填寫完整：</strong> ${errorFields.join("、")}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // 驗證成功後顯示「註冊成功」模態框
      const successModal = document.getElementById("success-modal");
      successModal.style.display = "flex";

// 關閉模態框
const closeSuccessBtn = document.getElementById("close-success-btn");
closeSuccessBtn.addEventListener("click", function () {
  const successModal = document.getElementById("success-modal");
  successModal.style.display = "none"; // 隱藏模態框
});

  
      // 重置表單（可選）
      form.reset();
      submitButton.disabled = true;
  
      // 清除密碼強度指示
      indicator.textContent = "";
      indicator.className = "strength-indicator";
    }
  });

  
  