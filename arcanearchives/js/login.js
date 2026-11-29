import { auth, configured, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, updateProfile, onAuthStateChanged } from "./firebase.js";

const params = new URLSearchParams(location.search);
const register = params.get("mode") === "register";
const next = /^[a-z-]+\.html$/.test(params.get("next") || "") ? params.get("next") : "dashboard.html";
const form = document.getElementById("authForm"), msg = document.getElementById("message"), btn = document.getElementById("submit");

document.getElementById("formTitle").textContent = register ? "Create your account" : "Member access";
form.querySelector("[name=name]").closest("label").hidden = !register;
form.password.autocomplete = register ? "new-password" : "current-password";
const sw = document.getElementById("switchMode");
sw.textContent = register ? "Already a member? Sign in" : "Create an account";
sw.href = register ? "login.html" : "login.html?mode=register";
if (!configured) msg.textContent = "Firebase is not configured. Add your web API key and app ID to firebase-config.js.";

onAuthStateChanged(auth, (u) => { if (u && !btn.disabled) location.replace(next); });

const friendly = (e) => ({
  "auth/invalid-credential": "Incorrect email or password.", "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password must be at least 6 characters.", "auth/too-many-requests": "Too many attempts. Try again later.",
}[e.code] || e.message);

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  btn.disabled = true; msg.textContent = "Please wait…";
  try {
    if (register) {
      const cred = await createUserWithEmailAndPassword(auth, form.email.value, form.password.value);
      if (form.elements.name.value.trim()) await updateProfile(cred.user, { displayName: form.elements.name.value.trim() });
    } else await signInWithEmailAndPassword(auth, form.email.value, form.password.value);
    location.replace(next);
  } catch (e) { msg.textContent = friendly(e); btn.disabled = false; }
});

document.getElementById("resetPassword").addEventListener("click", async () => {
  if (!form.email.value) { msg.textContent = "Enter your email first."; return; }
  try { await sendPasswordResetEmail(auth, form.email.value); msg.textContent = "Password reset email sent."; }
  catch (e) { msg.textContent = friendly(e); }
});
