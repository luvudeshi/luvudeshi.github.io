// Web3Forms access key. It is made to be public: it can only send mail to the
// address it was created for. If it is ever emptied, the form opens the
// visitor's own email app with the message filled in instead.
const ACCESS_KEY = "2d417f4e-0b81-4e81-8b16-a9cbd6e6e40d";
const ADDRESS = "luv.udeshi@gmail.com";

const form = document.getElementById("message");
const note = document.getElementById("sent");
const button = form.querySelector("button");
form.hidden = false;

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const { name, email, message, botcheck } = Object.fromEntries(new FormData(form));
  if (botcheck) return;
  const subject = `Message from ${name} on luvudeshi.me`;

  if (!ACCESS_KEY) {
    const body = `${message}\n\n${name}\n${email}`;
    location.href = `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Your email app should open with this message. Press send there to finish.";
    return;
  }

  button.disabled = true;
  note.textContent = "Sending…";
  try {
    const reply = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: ACCESS_KEY, subject, name, email, message }),
    });
    if (!reply.ok || !(await reply.json()).success) throw new Error("not accepted");
    form.reset();
    note.textContent = "Message sent. Thank you!";
  } catch {
    note.textContent = `Your message wasn’t sent. Try again, or email ${ADDRESS}.`;
  } finally {
    button.disabled = false;
  }
});
