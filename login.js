const userInput = document.getElementById("user-input");
const userPass = document.getElementById("user-pass");
const signBtn = document.getElementById("sign-in");

if (signBtn && userInput && userPass) {
  signBtn.addEventListener("click", () => {
    const userOutput = userInput.value.trim();
    const outputPass = userPass.value;

    if (userOutput === "admin" && outputPass === "admin123") {
      alert("Sign In Successful");
      window.location.assign("./home.html");
    } else {
      alert("Sign In Unsuccessful");
    }
  });
}
