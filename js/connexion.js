/* Page connexion — validation du formulaire (e-mail, mot de passe). */
(function () {
  'use strict';
  var form = document.getElementById('login-form');
  var summary = document.getElementById('form-summary');
  var success = document.getElementById('success');
  var pwd = document.getElementById('password');
  var toggle = document.getElementById('toggle');

  var rules = {
    email: function (v) {
      v = v.trim();
      if (!v) return 'Indiquez votre adresse e-mail.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Cette adresse e-mail n’est pas valide (ex. prenom@domaine.fr).';
      return '';
    },
    password: function (v) { // pas de trim : les espaces font partie d'un mot de passe
      if (!v) return 'Indiquez votre mot de passe.';
      if (v.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
      return '';
    }
  };

  function field(id) { return document.getElementById(id); }

  function check(id) {
    var input = field(id);
    var err = rules[id](input.value);
    field(id + '-msg').textContent = err;
    input.closest('.field').classList.toggle('is-invalid', !!err);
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

  toggle.addEventListener('click', function () {
    var show = pwd.type === 'password';
    pwd.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Masquer' : 'Afficher';
    toggle.setAttribute('aria-pressed', show);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = Object.keys(rules).filter(function (id) { return check(id); });
    if (invalid.length) {
      summary.textContent = invalid.length === 1
        ? 'Un champ est à corriger avant de vous connecter.'
        : invalid.length + ' champs sont à corriger avant de vous connecter.';
      field(invalid[0]).focus();
      return;
    }
    summary.textContent = '';
    // TODO : brancher ici l’authentification réelle (fetch vers une API).
    // Ne jamais stocker le mot de passe côté client.
    field('success-user').textContent = field('email').value.trim();
    pwd.value = '';
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
})();