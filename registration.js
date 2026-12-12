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

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const isEmailValid = validateEmail(document.getElementById("email"));

  if (!isEmailValid) {
    Swal.fire({
      icon: "error",
      title: "Невалидни данни",
      text: "Моля, въведете валиден e-mail.",
    });
    return;
  }

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    await push(ref(db, "profiles"), {
      email,
      password,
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
