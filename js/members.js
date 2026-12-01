(function () {
  var csrf = "";
  var loginView = document.querySelector("[data-member-login]");
  var profileView = document.querySelector("[data-member-profile]");
  var loginForm = document.getElementById("member-login-form");
  var profileForm = document.getElementById("member-profile-form");
  var loginError = document.getElementById("member-login-error");
  var profileError = document.getElementById("member-profile-error");
  var profileStatus = document.getElementById("member-profile-status");
  var avatar = document.querySelector("[data-member-avatar]");
  var heading = document.querySelector("[data-member-heading]");
  var drop = document.querySelector("[data-member-drop]");
  var fileInput = document.querySelector("[data-member-photo-file]");
  var pickButton = document.querySelector("[data-member-photo-pick]");
  var logoutButton = document.querySelector("[data-member-logout]");
  var vipButton = document.querySelector("[data-member-vip-download]");
  var vipHint = document.querySelector("[data-member-vip-hint]");
  var paymentOpen = document.querySelector("[data-member-payment-open]");
  var paymentForm = document.querySelector("[data-member-payment-form]");
  var paymentDrop = document.querySelector("[data-member-payment-drop]");
  var paymentPreview = document.querySelector("[data-member-payment-preview]");
  var paymentDropCopy = document.querySelector("[data-member-payment-drop-copy]");
  var paymentPick = document.querySelector("[data-member-payment-pick]");
  var paymentCamera = document.querySelector("[data-member-payment-camera]");
  var paymentFile = document.querySelector("[data-member-payment-file]");
  var paymentCapture = document.querySelector("[data-member-payment-capture]");
  var paymentAmount = document.querySelector("[data-member-payment-amount]");
  var paymentNotes = document.querySelector("[data-member-payment-notes]");
  var paymentSubmit = document.querySelector("[data-member-payment-submit]");
  var paymentCancel = document.querySelector("[data-member-payment-cancel]");
  var paymentHistory = document.querySelector("[data-member-payment-history]");
  var usernameInput = document.querySelector("[data-member-username]");
  var currentPasswordInput = document.querySelector("[data-member-current-password]");
  var newPasswordInput = document.querySelector("[data-member-new-password]");
  var confirmPasswordInput = document.querySelector("[data-member-confirm-password]");
  var passwordSaveButton = document.querySelector("[data-member-password-save]");
  var passwordError = document.querySelector("[data-member-password-error]");
  var passwordHint = document.querySelector("[data-member-password-hint]");
  var passwordSuccess = document.querySelector("[data-member-password-success]");
  var currentProfile = null;
  var paymentDraft = { paymentId: "", dataUrl: "", proof: "" };
  var VIP_STATUSES = {
    active: true,
    late: true,
    paymentApproval: true,
    fullRide: true
  };
  var VIP_DISABLED_MSG = "Contacta al entrenador; la VIP Card no está disponible actualmente";

  if (!loginForm || !profileForm) return;

  function api(path, method, body) {
    var headers = { Accept: "application/json" };
    if (body) headers["Content-Type"] = "application/json";
    if (csrf && method !== "GET") headers["X-CSRF-Token"] = csrf;
    return fetch(path, {
      method: method,
      headers: headers,
      credentials: "same-origin",
      body: body ? JSON.stringify(body) : undefined
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        return { ok: response.ok, status: response.status, data: data };
      });
    });
  }

  function showError(node, message) {
    if (!node) return;
    node.hidden = !message;
    node.textContent = message || "";
  }

  function showStatus(message) {
    if (!profileStatus) return;
    profileStatus.hidden = !message;
    profileStatus.textContent = message || "";
  }

  function textOrDash(value) {
    var text = String(value || "").trim();
    return text || "—";
  }

  function paintAvatar(profile) {
    if (!avatar) return;
    avatar.textContent = "";
    avatar.classList.remove("has-photo");
    if (profile && profile.photo) {
      var img = document.createElement("img");
      img.src = "/api/member/photo?file=" + encodeURIComponent(profile.photo);
      img.alt = "";
      img.width = 96;
      img.height = 96;
      avatar.appendChild(img);
      avatar.classList.add("has-photo");
      return;
    }
    avatar.textContent = "🙂";
  }

  function canDownloadVip(profile) {
    if (!profile) return false;
    if (profile.vipCardEligible === true) return true;
    return VIP_STATUSES[profile.status] === true;
  }

  function paintVipButton(profile) {
    if (!vipButton) return;
    var allowed = canDownloadVip(profile) && String(profile.documentId || "").trim() !== "";
    vipButton.disabled = !allowed;
    vipButton.setAttribute("aria-disabled", allowed ? "false" : "true");
    if (allowed) {
      vipButton.removeAttribute("title");
      if (vipHint) {
        vipHint.hidden = true;
        vipHint.classList.remove("is-hover");
        vipHint.textContent = "";
      }
      return;
    }
    vipButton.setAttribute("title", VIP_DISABLED_MSG);
    if (vipHint) {
      vipHint.hidden = false;
      vipHint.classList.add("is-hover");
      vipHint.textContent = VIP_DISABLED_MSG;
    }
  }

  function fillProfile(profile) {
    if (!profile) return;
    currentProfile = profile;
    profileForm.name.value = profile.name || "";
    profileForm.nickname.value = profile.nickname || "";
    profileForm.phone.value = profile.phone || "";
    profileForm.birthdate.value = profile.birthdate || "";
    profileForm.country.value = profile.country || "";
    profileForm.city.value = profile.city || "";
    profileForm.shirtSize.value = profile.shirtSize || "";
    profileForm.shortSize.value = profile.shortSize || "";
    profileForm.shoeSize.value = profile.shoeSize || "";
    var category = document.querySelector("[data-member-category]");
    var sede = document.querySelector("[data-member-sede]");
    var extra = document.querySelector("[data-member-extra]");
    var position = document.querySelector("[data-member-position]");
    var shirtNumber = document.querySelector("[data-member-shirt-number]");
    if (category) category.textContent = textOrDash(profile.category);
    if (sede) sede.textContent = textOrDash(profile.sede);
    if (extra) extra.textContent = textOrDash(profile.extra);
    if (position) position.textContent = textOrDash(profile.position);
    if (shirtNumber) shirtNumber.textContent = textOrDash(profile.shirtNumber);
    if (heading) heading.textContent = profile.name || "Tu perfil";
    if (usernameInput) usernameInput.value = profile.documentId || "";
    clearPasswordFields();
    showPasswordSuccess("");
    paintAvatar(profile);
    paintVipButton(profile);
    paintPaymentHistory(profile);
    paintPaymentButton(profile);
  }

  function clearPasswordFields() {
    if (currentPasswordInput) currentPasswordInput.value = "";
    if (newPasswordInput) {
      newPasswordInput.value = "";
      newPasswordInput.classList.remove("is-invalid");
    }
    if (confirmPasswordInput) {
      confirmPasswordInput.value = "";
      confirmPasswordInput.classList.remove("is-invalid");
    }
    paintPasswordHint("");
    document.querySelectorAll(".password-field [data-password-toggle]").forEach(function (button) {
      setPasswordVisibility(button, false);
    });
  }

  function showPasswordError(message) {
    if (!passwordError) {
      showError(profileError, message);
      return;
    }
    showError(profileError, "");
    showError(passwordError, message);
    if (message) {
      passwordError.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function showPasswordSuccess(message) {
    if (!passwordSuccess) return;
    passwordSuccess.hidden = !message;
    passwordSuccess.textContent = message || "";
    if (message) {
      passwordSuccess.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function passwordFormatError(password) {
    var pass = String(password || "");
    if (pass.length < 8 || pass.length > 128) return "La contraseña debe tener entre 8 y 128 caracteres.";
    if (!/[a-z]/.test(pass)) return "La contraseña debe incluir al menos una letra minúscula.";
    if (!/[A-Z]/.test(pass)) return "La contraseña debe incluir al menos una letra mayúscula.";
    if (!/[0-9]/.test(pass)) return "La contraseña debe incluir al menos un número.";
    if (!/[^A-Za-z0-9]/.test(pass)) return "La contraseña debe incluir al menos un carácter especial.";
    return "";
  }

  function passwordRuleState(password) {
    var pass = String(password || "");
    return {
      length: pass.length >= 8 && pass.length <= 128,
      lower: /[a-z]/.test(pass),
      upper: /[A-Z]/.test(pass),
      digit: /[0-9]/.test(pass),
      special: /[^A-Za-z0-9]/.test(pass)
    };
  }

  function paintPasswordHint(password) {
    if (!passwordHint) return;
    var state = passwordRuleState(password);
    Object.keys(state).forEach(function (rule) {
      var item = passwordHint.querySelector('[data-rule="' + rule + '"]');
      if (!item) return;
      item.classList.toggle("is-met", state[rule]);
    });
  }

  function setPasswordVisibility(button, visible) {
    var wrap = button && button.closest(".password-field");
    var input = wrap && wrap.querySelector("input");
    if (!button || !input) return;
    input.type = visible ? "text" : "password";
    button.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
    button.setAttribute("title", visible ? "Ocultar contraseña" : "Mostrar contraseña");
    button.classList.toggle("is-visible", visible);
  }

  function bindPasswordToggles(root) {
    (root || document).querySelectorAll("[data-password-toggle]").forEach(function (button) {
      if (button.dataset.bound === "1") return;
      button.dataset.bound = "1";
      button.addEventListener("click", function () {
        var wrap = button.closest(".password-field");
        var input = wrap && wrap.querySelector("input");
        if (!input) return;
        setPasswordVisibility(button, input.type === "password");
      });
    });
  }

  function showLogin() {
    if (loginView) loginView.hidden = false;
    if (profileView) profileView.hidden = true;
    currentProfile = null;
    paintVipButton(null);
    resetPaymentForm();
    if (paymentForm) paymentForm.hidden = true;
    paintPaymentButton(null);
    if (paymentHistory) {
      paymentHistory.innerHTML = "<tr><td class=\"member-payment-empty\" colspan=\"5\">Aún no has enviado pagos.</td></tr>";
    }
    clearPasswordFields();
    showPasswordError("");
    showPasswordSuccess("");
    if (usernameInput) usernameInput.value = "";
    showError(loginError, "");
    showError(profileError, "");
    showStatus("");
  }

  function showProfile(profile) {
    if (loginView) loginView.hidden = true;
    if (profileView) profileView.hidden = false;
    fillProfile(profile);
    showError(loginError, "");
    showError(profileError, "");
    showPasswordError("");
  }

  function restoreSession() {
    return api("/api/member/me", "GET").then(function (result) {
      if (!result.ok) {
        showLogin();
        return;
      }
      csrf = result.data.csrf || "";
      showProfile(result.data.profile || {});
    }).catch(function () {
      showLogin();
    });
  }

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    showError(loginError, "");
    var button = loginForm.querySelector("button[type=\"submit\"]");
    if (button) button.disabled = true;
    api("/api/member/login", "POST", {
      documentId: loginForm.documentId.value,
      password: loginForm.password.value
    }).then(function (result) {
      if (button) button.disabled = false;
      if (!result.ok) {
        showError(loginError, result.data.error || "Documento o contraseña incorrectos.");
        return;
      }
      csrf = result.data.csrf || "";
      loginForm.password.value = "";
      showProfile(result.data.profile || {});
    }).catch(function () {
      if (button) button.disabled = false;
      showError(loginError, "No se pudo entrar. Intenta de nuevo.");
    });
  });

  function pad2(number) {
    return (number < 10 ? "0" : "") + number;
  }

  function maxBirthdateForAdult() {
    var now = new Date();
    var year = now.getFullYear() - 18;
    return year + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
  }

  function ageFromBirthdate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
    if (!match) return null;
    var birth = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (Number.isNaN(birth.getTime())) return null;
    var today = new Date();
    var age = today.getFullYear() - birth.getFullYear();
    var month = today.getMonth() - birth.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) age -= 1;
    if (!Number.isInteger(age) || age < 1 || age > 120) return null;
    return age;
  }

  function birthdateError(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    var age = ageFromBirthdate(raw);
    if (age == null) return "Revisa la fecha de nacimiento.";
    if (age < 18) return "Debes tener al menos 18 años.";
    return "";
  }

  if (profileForm.birthdate) {
    profileForm.birthdate.setAttribute("max", maxBirthdateForAdult());
  }

  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    showError(profileError, "");
    var birthError = birthdateError(profileForm.birthdate.value);
    if (birthError) {
      showStatus("");
      showError(profileError, birthError);
      profileForm.birthdate.focus();
      return;
    }
    showStatus("Guardando…");
    var button = profileForm.querySelector("button[type=\"submit\"]");
    if (button) button.disabled = true;
    api("/api/member/profile", "PUT", {
      name: profileForm.name.value,
      nickname: profileForm.nickname.value,
      phone: profileForm.phone.value,
      birthdate: profileForm.birthdate.value,
      country: profileForm.country.value,
      city: profileForm.city.value,
      shirtSize: profileForm.shirtSize.value,
      shortSize: profileForm.shortSize.value,
      shoeSize: profileForm.shoeSize.value
    }).then(function (result) {
      if (button) button.disabled = false;
      if (!result.ok) {
        showStatus("");
        showError(profileError, result.data.error || "No se pudo guardar el perfil.");
        return;
      }
      fillProfile(result.data.profile || {});
      showStatus("Perfil guardado.");
    }).catch(function () {
      if (button) button.disabled = false;
      showStatus("");
      showError(profileError, "No se pudo guardar el perfil.");
    });
  });

  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      api("/api/member/logout", "POST", {}).finally(function () {
        csrf = "";
        showLogin();
      });
    });
  }

  function validatePasswordMatch() {
    if (!newPasswordInput || !confirmPasswordInput) return;
    var next = newPasswordInput.value;
    var confirm = confirmPasswordInput.value;
    if (!confirm) {
      confirmPasswordInput.classList.remove("is-invalid");
      return;
    }
    if (next !== confirm) {
      confirmPasswordInput.classList.add("is-invalid");
      showPasswordError("Las contraseñas no coinciden.");
      return;
    }
    confirmPasswordInput.classList.remove("is-invalid");
    if (passwordError && passwordError.textContent === "Las contraseñas no coinciden.") {
      showPasswordError("");
    }
  }

  if (newPasswordInput) {
    newPasswordInput.addEventListener("input", function () {
      paintPasswordHint(newPasswordInput.value);
      validatePasswordMatch();
    });
    paintPasswordHint(newPasswordInput.value);
  }
  if (confirmPasswordInput) {
    confirmPasswordInput.addEventListener("input", validatePasswordMatch);
  }

  if (passwordSaveButton) {
    passwordSaveButton.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      showError(profileError, "");
      showPasswordError("");
      showPasswordSuccess("");
      showStatus("");
      var currentPassword = currentPasswordInput ? currentPasswordInput.value : "";
      var newPassword = newPasswordInput ? newPasswordInput.value : "";
      var confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : "";
      if (!currentPassword) {
        showPasswordError("Escribe tu contraseña actual.");
        if (currentPasswordInput) currentPasswordInput.focus();
        return;
      }
      if (!newPassword) {
        showPasswordError("Escribe la nueva contraseña.");
        if (newPasswordInput) newPasswordInput.focus();
        return;
      }
      if (!confirmPassword) {
        showPasswordError("Confirma la nueva contraseña.");
        if (confirmPasswordInput) confirmPasswordInput.focus();
        return;
      }
      if (newPassword !== confirmPassword) {
        if (newPasswordInput) newPasswordInput.classList.add("is-invalid");
        if (confirmPasswordInput) confirmPasswordInput.classList.add("is-invalid");
        showPasswordError("Las contraseñas no coinciden.");
        return;
      }
      if (newPasswordInput) newPasswordInput.classList.remove("is-invalid");
      if (confirmPasswordInput) confirmPasswordInput.classList.remove("is-invalid");
      var formatError = passwordFormatError(newPassword);
      if (formatError) {
        showPasswordError(formatError);
        if (newPasswordInput) newPasswordInput.focus();
        return;
      }
      if (currentPassword === newPassword) {
        showPasswordError("La nueva contraseña debe ser diferente a la actual.");
        if (newPasswordInput) newPasswordInput.focus();
        return;
      }
      showStatus("Actualizando contraseña…");
      passwordSaveButton.disabled = true;
      api("/api/member/password", "POST", {
        currentPassword: currentPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword
      }).then(function (result) {
        passwordSaveButton.disabled = false;
        if (!result.ok) {
          showStatus("");
          showPasswordSuccess("");
          showPasswordError(result.data.error || "No se pudo cambiar la contraseña.");
          return;
        }
        clearPasswordFields();
        showPasswordError("");
        showStatus("La contraseña se cambió correctamente.");
        showPasswordSuccess("La contraseña se cambió correctamente. Ya puedes salir y volver a entrar con tu documento y la nueva contraseña.");
      }).catch(function () {
        passwordSaveButton.disabled = false;
        showStatus("");
        showPasswordSuccess("");
        showPasswordError("No se pudo cambiar la contraseña.");
      });
    });
  }

  bindPasswordToggles(document);

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("read")); };
      reader.readAsDataURL(file);
    });
  }

  function uploadPhoto(file) {
    if (!file) return;
    showError(profileError, "");
    showStatus("Subiendo foto…");
    readFileAsDataUrl(file).then(function (data) {
      return api("/api/member/photo", "POST", { data: data });
    }).then(function (result) {
      if (!result.ok) {
        showStatus("");
        showError(profileError, result.data.error || "No se pudo subir la foto.");
        return;
      }
      fillProfile(result.data.profile || {});
      showStatus("Foto actualizada.");
    }).catch(function () {
      showStatus("");
      showError(profileError, "No se pudo subir la foto.");
    });
  }

  if (pickButton && fileInput) {
    pickButton.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      fileInput.value = "";
      uploadPhoto(file);
    });
  }

  if (drop) {
    ["dragenter", "dragover"].forEach(function (type) {
      drop.addEventListener(type, function (event) {
        event.preventDefault();
        drop.classList.add("is-drag");
      });
    });
    ["dragleave", "drop"].forEach(function (type) {
      drop.addEventListener(type, function (event) {
        event.preventDefault();
        drop.classList.remove("is-drag");
      });
    });
    drop.addEventListener("drop", function (event) {
      var file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      uploadPhoto(file);
    });
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizePaymentNotes(value) {
    var allowed = { b: 1, strong: 1, i: 1, em: 1, u: 1, p: 1, br: 1, div: 1 };
    var html = String(value == null ? "" : value).replace(/\0/g, "").slice(0, 8000);
    html = html.replace(/<\s*(script|style|iframe|object)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "");
    html = html.replace(/<!--[\s\S]*?-->/g, "");
    html = html.replace(/<[^>]+>/g, function (tag) {
      var match = /^<\s*(\/)?\s*([a-z0-9]+)/i.exec(tag);
      if (!match) return "";
      var name = match[2].toLowerCase();
      if (!allowed[name]) return "";
      if (name === "br") return "<br>";
      return match[1] ? "</" + name + ">" : "<" + name + ">";
    });
    return html.trim();
  }

  function notesPlain(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  }

  function formatPaymentDate(value) {
    var text = String(value || "");
    var match = /^(\d{4}-\d{2}-\d{2})/.exec(text);
    if (match) return match[1];
    var stamp = Date.parse(text);
    if (!Number.isFinite(stamp)) return text || "—";
    var date = new Date(stamp);
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function formatPaymentAmount(value) {
    var digits = String(value || "").replace(/[^\d]/g, "");
    if (!digits) return "—";
    return "$" + Number(digits).toLocaleString("es-CO");
  }

  function paymentList(profile) {
    return Array.isArray(profile && profile.payments) ? profile.payments.slice() : [];
  }

  function editablePayment(profile) {
    var list = paymentList(profile);
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].status === "sentBack") return list[i];
    }
    return null;
  }

  function hasPendingPayment(profile) {
    return paymentList(profile).some(function (item) { return item && item.status === "pending"; });
  }

  function paintPaymentButton(profile) {
    if (!paymentOpen) return;
    var blocked = hasPendingPayment(profile);
    paymentOpen.disabled = blocked;
    paymentOpen.setAttribute("aria-disabled", blocked ? "true" : "false");
    if (blocked) {
      paymentOpen.setAttribute("title", "Tu pago está en revisión.");
    } else {
      paymentOpen.removeAttribute("title");
    }
  }

  function findPaymentById(profile, paymentId) {
    var id = String(paymentId || "");
    var list = paymentList(profile);
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function paymentApprovalLabel(status) {
    if (status === "approved") return "Approved";
    if (status === "sentBack") return "";
    return "Pending review";
  }

  function paintPaymentHistory(profile) {
    if (!paymentHistory) return;
    var list = paymentList(profile);
    if (!list.length) {
      paymentHistory.innerHTML = "<tr><td class=\"member-payment-empty\" colspan=\"5\">Aún no has enviado pagos.</td></tr>";
      return;
    }
    paymentHistory.innerHTML = list.map(function (item) {
      var approval = paymentApprovalLabel(item.status);
      var action = item.status === "sentBack"
        ? "<button class=\"btn btn-ghost member-payment-edit\" type=\"button\" data-member-payment-edit=\"" + escapeHtml(item.id) + "\">Edit</button>"
        : "—";
      return "<tr>" +
        "<td>" + escapeHtml(formatPaymentDate(item.submittedAt)) + "</td>" +
        "<td>" + escapeHtml(formatPaymentAmount(item.amount)) + "</td>" +
        "<td class=\"member-payment-notes\">" + sanitizePaymentNotes(item.notes || "") + "</td>" +
        "<td class=\"member-payment-approval\">" + (approval ? escapeHtml(approval) : "") + "</td>" +
        "<td class=\"member-payment-action\">" + action + "</td>" +
        "</tr>";
    }).join("");
  }

  function setPaymentPreview(src) {
    if (!paymentPreview) return;
    if (!src) {
      paymentPreview.hidden = true;
      paymentPreview.innerHTML = "";
      if (paymentDropCopy) paymentDropCopy.hidden = false;
      return;
    }
    paymentPreview.hidden = false;
    paymentPreview.innerHTML = "<img src=\"" + src + "\" alt=\"Comprobante de pago\">";
    if (paymentDropCopy) paymentDropCopy.hidden = true;
  }

  function resetPaymentForm() {
    paymentDraft = { paymentId: "", dataUrl: "", proof: "" };
    if (paymentAmount) paymentAmount.value = "";
    if (paymentNotes) paymentNotes.innerHTML = "";
    setPaymentPreview("");
  }

  function openPaymentForm(payment) {
    if (!paymentForm) return;
    resetPaymentForm();
    if (payment) {
      paymentDraft.paymentId = payment.id || "";
      paymentDraft.proof = payment.proof || "";
      if (paymentAmount) paymentAmount.value = payment.amount || "";
      if (paymentNotes) paymentNotes.innerHTML = sanitizePaymentNotes(payment.notes || "");
      if (payment.proof) {
        setPaymentPreview("/api/member/payment/proof?file=" + encodeURIComponent(payment.proof));
      }
    }
    paymentForm.hidden = false;
    paymentForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function acceptPaymentFile(file) {
    if (!file) return;
    showError(profileError, "");
    readFileAsDataUrl(file).then(function (data) {
      paymentDraft.dataUrl = data;
      setPaymentPreview(data);
    }).catch(function () {
      showError(profileError, "La foto del pago no se pudo leer.");
    });
  }

  if (paymentOpen) {
    paymentOpen.addEventListener("click", function () {
      if (hasPendingPayment(currentProfile)) {
        showError(profileError, "Tu pago está en revisión.");
        return;
      }
      openPaymentForm(editablePayment(currentProfile));
    });
  }

  if (paymentHistory) {
    paymentHistory.addEventListener("click", function (event) {
      var edit = event.target.closest("[data-member-payment-edit]");
      if (!edit) return;
      event.preventDefault();
      var payment = findPaymentById(currentProfile, edit.getAttribute("data-member-payment-edit"));
      if (!payment || payment.status !== "sentBack") {
        showError(profileError, "Este pago no se puede editar.");
        return;
      }
      showError(profileError, "");
      openPaymentForm(payment);
    });
  }

  if (paymentCancel) {
    paymentCancel.addEventListener("click", function () {
      resetPaymentForm();
      if (paymentForm) paymentForm.hidden = true;
      showError(profileError, "");
    });
  }

  if (paymentPick && paymentFile) {
    paymentPick.addEventListener("click", function () { paymentFile.click(); });
    paymentFile.addEventListener("change", function () {
      var file = paymentFile.files && paymentFile.files[0];
      paymentFile.value = "";
      acceptPaymentFile(file);
    });
  }

  if (paymentCamera && paymentCapture) {
    paymentCamera.addEventListener("click", function () { paymentCapture.click(); });
    paymentCapture.addEventListener("change", function () {
      var file = paymentCapture.files && paymentCapture.files[0];
      paymentCapture.value = "";
      acceptPaymentFile(file);
    });
  }

  if (paymentDrop) {
    ["dragenter", "dragover"].forEach(function (type) {
      paymentDrop.addEventListener(type, function (event) {
        event.preventDefault();
        paymentDrop.classList.add("is-drag");
      });
    });
    ["dragleave", "drop"].forEach(function (type) {
      paymentDrop.addEventListener(type, function (event) {
        event.preventDefault();
        paymentDrop.classList.remove("is-drag");
      });
    });
    paymentDrop.addEventListener("drop", function (event) {
      var file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      acceptPaymentFile(file);
    });
  }

  if (profileForm) {
    profileForm.addEventListener("mousedown", function (event) {
      if (event.target.closest("[data-member-note-cmd]")) event.preventDefault();
    });
    profileForm.addEventListener("click", function (event) {
      var command = event.target.closest("[data-member-note-cmd]");
      if (!command || !paymentNotes) return;
      paymentNotes.focus();
      document.execCommand(command.getAttribute("data-member-note-cmd"), false, null);
    });
  }

  if (paymentSubmit) {
    paymentSubmit.addEventListener("click", function () {
      showError(profileError, "");
      var amount = String(paymentAmount && paymentAmount.value || "").replace(/[^\d]/g, "");
      var notes = sanitizePaymentNotes(paymentNotes && paymentNotes.innerHTML || "");
      if (!amount) {
        showError(profileError, "Escribe el monto del pago.");
        if (paymentAmount) paymentAmount.focus();
        return;
      }
      if (!notesPlain(notes)) {
        showError(profileError, "Escribe una nota breve del pago.");
        if (paymentNotes) paymentNotes.focus();
        return;
      }
      if (!paymentDraft.dataUrl && !paymentDraft.proof) {
        showError(profileError, "Sube o toma una foto del pago.");
        return;
      }
      showStatus("Enviando pago…");
      paymentSubmit.disabled = true;
      api("/api/member/payment", "POST", {
        paymentId: paymentDraft.paymentId || undefined,
        amount: amount,
        notes: notes,
        data: paymentDraft.dataUrl || ""
      }).then(function (result) {
        paymentSubmit.disabled = false;
        if (!result.ok) {
          showStatus("");
          showError(profileError, result.data.error || "No se pudo enviar el pago.");
          return;
        }
        fillProfile(result.data.profile || {});
        resetPaymentForm();
        if (paymentForm) paymentForm.hidden = true;
        showStatus("Pago enviado. Queda en aprobación.");
      }).catch(function () {
        paymentSubmit.disabled = false;
        showStatus("");
        showError(profileError, "No se pudo enviar el pago.");
      });
    });
  }

  (function setupMemberSections() {
    var key = "gfc-member-sections";
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (error) { saved = {}; }
    document.querySelectorAll("[data-member-section]").forEach(function (section) {
      var id = section.getAttribute("data-member-section");
      if (Object.prototype.hasOwnProperty.call(saved, id)) {
        if (saved[id]) section.setAttribute("open", "");
        else section.removeAttribute("open");
      }
      section.addEventListener("toggle", function () {
        saved[id] = section.open;
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (error) {}
      });
    });
  })();

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var image = new Image();
      image.onload = function () { resolve(image); };
      image.onerror = function () { reject(new Error("image")); };
      image.src = src;
    });
  }

  function fitText(ctx, text, maxWidth, maxSize, minSize) {
    var size = maxSize;
    ctx.font = "700 " + size + "px Inter, Arial, sans-serif";
    while (size > minSize && ctx.measureText(text).width > maxWidth) {
      size -= 1;
      ctx.font = "700 " + size + "px Inter, Arial, sans-serif";
    }
    return size;
  }

  function vipWhatsAppUrl(playerName) {
    var message = "La miembro " + playerName + " está usando la VIP Card de Guerreras; por favor confirma si es una jugadora activa";
    return "https://wa.me/573146777099?text=" + encodeURIComponent(message);
  }

  function makeQrCanvas(text, size) {
    return new Promise(function (resolve, reject) {
      if (typeof QRCode !== "function") {
        reject(new Error("qr"));
        return;
      }
      var host = document.createElement("div");
      host.setAttribute("aria-hidden", "true");
      host.style.cssText = "position:fixed;left:-9999px;top:0;width:" + size + "px;height:" + size + "px;";
      document.body.appendChild(host);
      try {
        new QRCode(host, {
          text: text,
          width: size,
          height: size,
          colorDark: "#121212",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.M
        });
      } catch (error) {
        host.remove();
        reject(error);
        return;
      }
      var tries = 0;
      function finish() {
        var qrCanvas = host.querySelector("canvas");
        var qrImg = host.querySelector("img");
        if (qrCanvas) {
          var copy = document.createElement("canvas");
          copy.width = size;
          copy.height = size;
          copy.getContext("2d").drawImage(qrCanvas, 0, 0, size, size);
          host.remove();
          resolve(copy);
          return;
        }
        if (qrImg && qrImg.src) {
          loadImage(qrImg.src).then(function (image) {
            var copy = document.createElement("canvas");
            copy.width = size;
            copy.height = size;
            copy.getContext("2d").drawImage(image, 0, 0, size, size);
            host.remove();
            resolve(copy);
          }).catch(function (error) {
            host.remove();
            reject(error);
          });
          return;
        }
        tries += 1;
        if (tries > 40) {
          host.remove();
          reject(new Error("qr"));
          return;
        }
        setTimeout(finish, 25);
      }
      setTimeout(finish, 0);
    });
  }

  function drawVipCard(profile) {
    var width = 1024;
    var height = 662;
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext("2d");
    var name = String(profile.name || "").trim() || "Guerreras FC";
    var memberId = String(profile.documentId || "").trim();
    var qrSize = 128;

    return Promise.all([
      loadImage("assets/vip-card-template.jpg?v=4"),
      makeQrCanvas(vipWhatsAppUrl(name), qrSize)
    ]).then(function (parts) {
      var template = parts[0];
      var qr = parts[1];

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(template, 0, 0, width, height);

      // Clear name / Member ID only (VIP CARD ends around y=546).
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(40, 555, 944, 100);

      var nameSize = fitText(ctx, name, 860, 34, 22);
      ctx.fillStyle = "#4d4d4d";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 " + nameSize + "px Inter, Arial, sans-serif";
      ctx.fillText(name, width / 2, 585);

      var idLabel = "Member ID " + memberId;
      var idSize = fitText(ctx, idLabel, 820, 22, 16);
      ctx.fillStyle = "#8a8a8a";
      ctx.font = "500 " + idSize + "px Inter, Arial, sans-serif";
      ctx.fillText(idLabel, width / 2, 625);

      // WhatsApp verification QR, top left.
      var qrX = 28;
      var qrY = 28;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
      ctx.strokeStyle = "#d2d7db";
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX - 6.5, qrY - 6.5, qrSize + 13, qrSize + 13);
      ctx.drawImage(qr, qrX, qrY, qrSize, qrSize);

      // Active player badge, top right.
      var badge = "Active player";
      ctx.font = "700 20px Inter, Arial, sans-serif";
      var badgeWidth = Math.max(132, ctx.measureText(badge).width + 36);
      var badgeHeight = 40;
      var badgeX = width - 28 - badgeWidth;
      var badgeY = 28;
      var radius = 20;
      ctx.fillStyle = "#39b0c4";
      ctx.beginPath();
      ctx.moveTo(badgeX + radius, badgeY);
      ctx.arcTo(badgeX + badgeWidth, badgeY, badgeX + badgeWidth, badgeY + badgeHeight, radius);
      ctx.arcTo(badgeX + badgeWidth, badgeY + badgeHeight, badgeX, badgeY + badgeHeight, radius);
      ctx.arcTo(badgeX, badgeY + badgeHeight, badgeX, badgeY, radius);
      ctx.arcTo(badgeX, badgeY, badgeX + badgeWidth, badgeY, radius);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, badgeX + badgeWidth / 2, badgeY + badgeHeight / 2);

      return canvas;
    });
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve, reject) {
      if (!canvas.toBlob) {
        try {
          var dataUrl = canvas.toDataURL("image/png");
          var parts = dataUrl.split(",");
          var bin = atob(parts[1]);
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
          resolve(new Blob([bytes], { type: "image/png" }));
        } catch (error) {
          reject(error);
        }
        return;
      }
      canvas.toBlob(function (blob) {
        if (!blob) reject(new Error("blob"));
        else resolve(blob);
      }, "image/png");
    });
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function shareOrDownloadVip(blob, filename) {
    var file = new File([blob], filename, { type: "image/png" });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({
        files: [file],
        title: "Guerreras FC VIP Card",
        text: "VIP Card Guerreras FC"
      }).catch(function () {
        triggerDownload(blob, filename);
      });
    }
    triggerDownload(blob, filename);
    return Promise.resolve();
  }

  function downloadVipCard() {
    var profile = currentProfile || {};
    if (!canDownloadVip(profile)) {
      showError(profileError, VIP_DISABLED_MSG);
      return;
    }
    if (!String(profile.documentId || "").trim()) {
      showError(profileError, "Necesitas un documento guardado para descargar la VIP Card.");
      return;
    }
    var name = String(profileForm.name.value || profile.name || "").trim();
    var payload = {
      name: name || profile.name,
      documentId: profile.documentId,
      status: profile.status
    };
    showError(profileError, "");
    showStatus("Preparando VIP Card…");
    if (vipButton) vipButton.disabled = true;
    drawVipCard(payload).then(function (canvas) {
      return canvasToBlob(canvas);
    }).then(function (blob) {
      var safe = String(payload.name || "guerreras").replace(/[^\w\-]+/g, "_").slice(0, 40);
      return shareOrDownloadVip(blob, "Guerreras-VIP-Card-" + safe + ".png");
    }).then(function () {
      showStatus("VIP Card lista. En el teléfono puedes guardarla o añadirla a tu wallet desde el menú de compartir.");
      paintVipButton(currentProfile);
    }).catch(function () {
      showStatus("");
      showError(profileError, "No se pudo generar la VIP Card.");
      paintVipButton(currentProfile);
    });
  }

  if (vipButton) {
    vipButton.addEventListener("click", function () {
      downloadVipCard();
    });
  }

  restoreSession();
})();
