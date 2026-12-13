import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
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

const form = document.getElementById("registration-form");

function markValidity(input, isValid) {
  input.classList.remove("is-valid", "is-invalid");
  input.classList.add(isValid ? "is-valid" : "is-invalid");
}

function validateEmail(input) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valid = regex.test(input.value.trim());
  markValidity(input, valid);
  return valid;
}

async function hashPassword(password) {
  if (!window.argon2) {
    throw new Error("argon2-browser не е зареден.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));

  const result = await window.argon2.hash({
    pass: password,
    salt,
    type: window.argon2.ArgonType.Argon2id,
    mem: 65536, // 64 MiB
    time: 2,
    parallelism: 4,
    hashLen: 32,
  });

  return result.encoded;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const isEmailValid = validateEmail(emailInput);

  if (!isEmailValid || !passwordInput.value) {
    Swal.fire({
      icon: "error",
      title: "Невалидни данни",
      text: "Моля, въведете валиден e-mail и парола.",
    });
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  let hashedPassword;
  try {
    hashedPassword = await hashPassword(password);
  } catch (error) {
    console.error("Грешка при хеширане:", error);
    Swal.fire({
      icon: "error",
      title: "Възникна грешка",
      text: "Паролата не можа да бъде обработена.",
    });
    return;
  }

  try {
    await push(ref(db, "profiles"), {
      email,
      hashedPassword,
    });

    await Swal.fire({
      icon: "success",
      title: "Успешно създаден профил!",
      timer: 2500,
      timerProgressBar: true,
      showConfirmButton: false,
    });

    form.reset();

    document.querySelectorAll(".is-valid, .is-invalid").forEach((el) => {
      el.classList.remove("is-valid", "is-invalid");
    });
  } catch (error) {
    console.error("Грешка при запис:", error);
    Swal.fire({
      icon: "error",
      title: "Възникна грешка",
      text: "Записът не можа да бъде запазен.",
    });
  }
});