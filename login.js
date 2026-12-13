import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyC1P4lTY5-mN9bJfzVqyVtWCjpGa46q05U",
  authDomain: "conference-2027-ef3bf.firebaseapp.com",
  databaseURL:
    "https://conference-2027-ef3bf-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "conference-2027-ef3bf",
  storageBucket: "conference-2027-ef3bf.firebasestorage.app",
  messagingSenderId: "833827114736",
  appId: "1:833827114736:web:b83a537e797e2d254b7c35",
  measurementId: "G-V5HEV6ED8Q",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const form = document.getElementById("login-form");

function markValidity(input, isValid) {
  if (!input) return;
  input.classList.remove("is-valid", "is-invalid");
  input.classList.add(isValid ? "is-valid" : "is-invalid");
}

function validateEmail(input) {
  if (!input) return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valid = regex.test(input.value.trim());
  markValidity(input, valid);
  return valid;
}

async function verifyPassword(storedHash, providedPassword) {
  if (!window.argon2 || typeof window.argon2.verify !== "function") {
    throw new Error("window.argon2 не е зареден в страницата.");
  }

  if (typeof storedHash !== "string" || !storedHash.startsWith("$argon2")) {
    return false;
  }

  try {
    const result = await window.argon2.verify({
      pass: providedPassword,
      encoded: storedHash,
    });
    console.log("argon2.verify resolve result:", result);
    return true;
  } catch (err) {
    console.log("argon2.verify reject/error:", err);
    return false;
  }
}

form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const isEmailValid = validateEmail(emailInput);
  const hasPassword = Boolean(passwordInput?.value);
  markValidity(passwordInput, hasPassword);

  if (!isEmailValid || !hasPassword) {
    Swal.fire({
      icon: "error",
      title: "Невалидни данни",
      text: "Моля, въведете валиден e-mail и парола.",
    });
    return;
  }

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  try {
    const snapshot = await get(ref(db, "profiles"));
    let matchedProfile = null;

    if (snapshot.exists()) {
      snapshot.forEach((child) => {
        const data = child.val();
        if (
          !matchedProfile &&
          data &&
          typeof data.email === "string" &&
          data.email.trim().toLowerCase() === email
        ) {
          matchedProfile = { id: child.key, ...data };
        }
      });
    }

    if (!matchedProfile || typeof matchedProfile.hashedPassword !== "string") {
      markValidity(emailInput, false);
      Swal.fire({
        icon: "error",
        title: "Неуспешен вход",
        text: "Не е намерен профил с този e-mail или липсва валиден хеш на паролата.",
      });
      return;
    }

    const isValid = await verifyPassword(
      matchedProfile.hashedPassword,
      password,
    );

    if (isValid) {
      markValidity(emailInput, true);
      markValidity(passwordInput, true);
      await Swal.fire({
        icon: "success",
        title: "Успешен вход!",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } else {
      markValidity(passwordInput, false);
      Swal.fire({
        icon: "error",
        title: "Грешна парола",
        text: "Въведената парола е невалидна.",
      });
    }
  } catch (err) {
    console.error("Грешка при вход:", err);
    Swal.fire({
      icon: "error",
      title: "Възникна грешка",
      text: err?.message || "Не успяхме да проверим данните за вход.",
    });
  }
});
