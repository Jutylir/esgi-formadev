/* Page contact — validation du formulaire (nom, e-mail, message). */
(function () {
  'use strict';
  var form = document.getElementById('contact-form');
  var summary = document.getElementById('form-summary');
  var success = document.getElementById('success');
  var counter = document.getElementById('message-count');
  var MAX = 1000;

  var rules = {
    nom: function (v) {
      if (!v) return 'Indiquez votre nom.';
      if (v.length < 2) return 'Votre nom doit contenir au moins 2 caractères.';
      if (v.length > 80) return 'Votre nom est trop long (80 caractères maximum).';
      return '';
    },
    email: function (v) {
      if (!v) return 'Indiquez votre adresse e-mail.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Cette adresse e-mail n’est pas valide (ex. prenom@domaine.fr).';
      return '';
    },
    message: function (v) {
      if (!v) return 'Écrivez votre message.';
      if (v.length < 10) return 'Votre message doit contenir au moins 10 caractères (' + v.length + '/10).';
      if (v.length > MAX) return 'Votre message est trop long (' + MAX + ' caractères maximum).';
      return '';
    }
  };

  function field(id) { return document.getElementById(id); }

  function check(id) {
    var input = field(id), box = input.closest('.field');
    var err = rules[id](input.value.trim());
    field(id + '-msg').textContent = err;
    box.classList.toggle('is-invalid', !!err);
    input.setAttribute('aria-invalid', err ? 'true' : 'false');
    return err;
  }

  Object.keys(rules).forEach(function (id) {
    var input = field(id);
    input.addEventListener('blur', function () { check(id); });
    input.addEventListener('input', function () {
      if (input.closest('.field').classList.contains('is-invalid')) check(id);
    });
  });

  field('message').addEventListener('input', function (e) {
    counter.textContent = e.target.value.length + ' / ' + MAX;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = Object.keys(rules).filter(function (id) { return check(id); });
    if (invalid.length) {
      summary.textContent = invalid.length === 1
        ? 'Un champ est à corriger avant l’envoi.'
        : invalid.length + ' champs sont à corriger avant l’envoi.';
      field(invalid[0]).focus();
      return;
    }
    summary.textContent = '';
    // TODO : brancher ici l’envoi réel (fetch vers une API ou un service d’e-mail).
    field('success-name').textContent = field('nom').value.trim().split(/\s+/)[0];
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  document.getElementById('again').addEventListener('click', function () {
    form.reset();
    counter.textContent = '0 / ' + MAX;
    form.querySelectorAll('.is-invalid').forEach(function (n) { n.classList.remove('is-invalid'); });
    form.querySelectorAll('.form-msg').forEach(function (n) { n.textContent = ''; });
    success.hidden = true;
    form.hidden = false;
    field('nom').focus();
  });
})();