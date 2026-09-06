(function () {
  var API_URL    = 'https://web-compose.onrender.com/api/contact';
  var APP_ID     = 'uplus';
  var SERVICE_ID = 'contact-service';
  var EMAIL_RE   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validate(name, email, message) {
    if (!name)                    return 'Molimo unesite ime i prezime.';
    if (name.length > 100)        return 'Ime može sadržavati najviše 100 znakova.';
    if (!email || !EMAIL_RE.test(email)) return 'Molimo unesite valjanu e-mail adresu.';
    if (!message || message.length < 10) return 'Poruka mora sadržavati najmanje 10 znakova.';
    if (message.length > 2000)    return 'Poruka može sadržavati najviše 2000 znakova.';
    return null;
  }

  function initContactForm(form) {
    var nameInput  = form.querySelector('input[name="ime"]');
    var emailInput = form.querySelector('input[name="email"]');
    var phoneInput = form.querySelector('input[name="telefon"]');
    var upitInput  = form.querySelector('select[name="upit"]');
    var msgInput   = form.querySelector('textarea[name="body"]');
    var submitBtn  = form.querySelector('button[type="submit"]');
    if (!nameInput || !emailInput || !msgInput || !submitBtn) return;

    var statusEl = document.createElement('p');
    statusEl.className = 'form-status';
    statusEl.hidden = true;
    submitBtn.insertAdjacentElement('beforebegin', statusEl);

    function setStatus(msg, type) {
      statusEl.textContent = msg;
      statusEl.className = 'form-status form-status--' + type;
      statusEl.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name    = nameInput.value.trim();
      var email   = emailInput.value.trim();
      var message = msgInput.value.trim();

      var error = validate(name, email, message);
      if (error) {
        setStatus(error, 'error');
        return;
      }

      if (upitInput && upitInput.value) message = 'Vrsta upita: ' + upitInput.value + '\n\n' + message;
      if (phoneInput && phoneInput.value.trim()) message = 'Tel: ' + phoneInput.value.trim() + '\n\n' + message;

      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      statusEl.hidden = true;

      fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          'app-id': APP_ID,
          'service-id': SERVICE_ID,
          name: name,
          email: email,
          message: message
        })
      })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            setStatus('Hvala! Vaš upit je uspješno poslan, javit ćemo vam se uskoro.', 'success');
          } else if (res.status === 429) {
            setStatus('Previše zahtjeva. Molimo pokušajte za nekoliko minuta.', 'error');
          } else {
            setStatus('Došlo je do pogreške. Molimo pokušajte ponovno.', 'error');
          }
        })
        .catch(function () {
          setStatus('Nije moguće uspostaviti vezu. Provjerite internetsku vezu i pokušajte ponovno.', 'error');
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
        });
    });
  }

  document.querySelectorAll('.kontakt-form').forEach(initContactForm);
}());
