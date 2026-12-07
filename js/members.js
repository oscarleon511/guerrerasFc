(function () {
  function tr(text){ return window.GFC && window.GFC.t ? window.GFC.t(text) : text; }
  function applyI18n(root){ if (window.GFC && window.GFC.apply) window.GFC.apply(root || document.body); }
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
  var photoList = document.querySelector("[data-member-photo-list]");
  var photoLead = document.querySelector("[data-member-photo-lead]");
  var photoEmpty = document.querySelector("[data-member-photo-empty]");
  var photoEditor = document.querySelector("[data-member-photo-editor]");
  var photoCanvas = document.querySelector("[data-member-photo-canvas]");
  var photoZoom = document.querySelector("[data-member-photo-zoom]");
  var photoZoomOut = document.querySelector("[data-member-photo-zoom-out]");
  var photoZoomIn = document.querySelector("[data-member-photo-zoom-in]");
  var photoApply = document.querySelector("[data-member-photo-apply]");
  var photoCancel = document.querySelector("[data-member-photo-cancel]");
  var photoEditorStatus = document.querySelector("[data-member-photo-editor-status]");
  var logoutButton = document.querySelector("[data-member-logout]");
  var editorImage = null;
  var editorFile = "";
  var editorZoom = 1;
  var editorX = 0;
  var editorY = 0;
  var editorDrag = null;
  var editorBox = 320;
  var vipButton = document.querySelector("[data-member-vip-download]");
  var vipHint = document.querySelector("[data-member-vip-hint]");
  var paymentOpen = document.querySelector("[data-member-payment-open]");
  var paymentForm = document.querySelector("[data-member-payment-form]");
  var paymentDrop = document.querySelector("[data-member-payment-drop]");
  var paymentPreview = document.querySelector("[data-member-payment-preview]");
  var paymentPreviewHint = document.querySelector("[data-member-payment-preview-hint]");
  var paymentDropCopy = document.querySelector("[data-member-payment-drop-copy]");
  var proofDialog = document.querySelector("[data-member-proof-dialog]");
  var proofStage = document.querySelector("[data-member-proof-stage]");
  var proofImage = document.querySelector("[data-member-proof-image]");
  var proofZoom = document.querySelector("[data-member-proof-zoom]");
  var proofZoomOut = document.querySelector("[data-member-proof-zoom-out]");
  var proofZoomIn = document.querySelector("[data-member-proof-zoom-in]");
  var proofClose = document.querySelector("[data-member-proof-close]");
  var proofZoomValue = 1;
  var proofDrag = null;
  var paymentPick = document.querySelector("[data-member-payment-pick]");
  var paymentCamera = document.querySelector("[data-member-payment-camera]");
  var paymentFile = document.querySelector("[data-member-payment-file]");
  var paymentCapture = document.querySelector("[data-member-payment-capture]");
  var paymentAmount = document.querySelector("[data-member-payment-amount]");
  var paymentNotes = document.querySelector("[data-member-payment-notes]");
  var paymentSubmit = document.querySelector("[data-member-payment-submit]");
  var paymentCancel = document.querySelector("[data-member-payment-cancel]");
  var paymentHistory = document.querySelector("[data-member-payment-history]");
  var paymentSectionAlert = document.querySelector("[data-member-payment-alert]");
  var paymentFormError = document.querySelector("[data-member-payment-error]");
  var paymentSendBackNote = document.querySelector("[data-member-payment-sendback]");
  var paymentMessageDialog = document.querySelector("[data-member-payment-message-dialog]");
  var paymentMessageText = document.querySelector("[data-member-payment-message-text]");
  var paymentMessageClose = document.querySelector("[data-member-payment-message-close]");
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

  function profilePhotos(profile) {
    if (profile && Array.isArray(profile.photos) && profile.photos.length) {
      return profile.photos.map(function (name) { return String(name || ""); }).filter(Boolean).slice(0, 5);
    }
    if (profile && profile.photo) return [String(profile.photo)];
    return [];
  }

  function paintAvatar(profile) {
    if (!avatar) return;
    avatar.textContent = "";
    avatar.classList.remove("has-photo");
    var selected = profilePhotos(profile)[0] || "";
    if (selected) {
      var img = document.createElement("img");
      img.src = "/api/member/photo?file=" + encodeURIComponent(selected);
      img.alt = "";
      img.width = 96;
      img.height = 96;
      avatar.appendChild(img);
      avatar.classList.add("has-photo");
      return;
    }
    avatar.textContent = "🙂";
  }

  function paintPhotoGallery(profile) {
    var photos = profilePhotos(profile);
    var selected = photos[0] || "";
    var full = photos.length >= 5;
    if (photoEmpty) photoEmpty.hidden = photos.length > 0;
    if (drop) drop.classList.toggle("is-full", full);
    if (photoLead) {
      photoLead.textContent = full
        ? "Ya tienes 5 fotos. Quita una para agregar otra."
        : "Suelta una foto aquí o elígela.";
    }
    if (pickButton) pickButton.disabled = full;
    if (!photoList) return;
    if (!photos.length) {
      photoList.innerHTML = "";
      return;
    }
    photoList.innerHTML = photos.map(function (file, index) {
      var isSelected = file === selected;
      return "<figure class=\"member-photo-card" + (isSelected ? " is-selected" : "") + "\">" +
        "<button class=\"member-photo-thumb\" type=\"button\" data-member-photo-edit=\"" + encodeURIComponent(file) + "\" aria-label=\"" + tr("Editar foto") + " " + (index + 1) + "\">" +
        "<img src=\"/api/member/photo?file=" + encodeURIComponent(file) + "\" alt=\"" + tr("Foto") + " " + (index + 1) + "\">" +
        "</button>" +
        "<div class=\"member-photo-card-actions\">" +
        "<button class=\"btn btn-ghost\" type=\"button\" data-member-photo-edit=\"" + encodeURIComponent(file) + "\">" + tr("Editar") + "</button>" +
        "<button class=\"btn btn-ghost\" type=\"button\" data-member-photo-select=\"" + encodeURIComponent(file) + "\"" +
        (isSelected ? " disabled" : "") + ">" + (isSelected ? tr("Seleccionada") : tr("Seleccionar")) + "</button>" +
        "<button class=\"btn btn-ghost member-photo-remove\" type=\"button\" data-member-photo-remove=\"" + encodeURIComponent(file) + "\">" + tr("Quitar") + "</button>" +
        "</div>" +
        (isSelected ? "<span class=\"member-photo-badge\">" + tr("Perfil") + "</span>" : "") +
        "</figure>";
    }).join("");
    applyI18n(photoList);
  }

  function editorCover() {
    return Math.max(editorBox / editorImage.width, editorBox / editorImage.height);
  }

  function paintPhotoEditor() {
    if (!photoCanvas || !editorImage) return;
    var context = photoCanvas.getContext("2d");
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    photoCanvas.width = editorBox * ratio;
    photoCanvas.height = editorBox * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    var scale = editorCover() * editorZoom;
    var width = editorImage.width * scale;
    var height = editorImage.height * scale;
    var minX = editorBox - width;
    var minY = editorBox - height;
    if (editorX > 0) editorX = 0;
    if (editorY > 0) editorY = 0;
    if (editorX < minX) editorX = minX;
    if (editorY < minY) editorY = minY;
    context.fillStyle = "#121212";
    context.fillRect(0, 0, editorBox, editorBox);
    context.drawImage(editorImage, editorX, editorY, width, height);
  }

  function setEditorZoom(next) {
    if (!editorImage) return;
    var zoom = Math.min(3, Math.max(1, next));
    var oldScale = editorCover() * editorZoom;
    var nextScale = editorCover() * zoom;
    var centerX = (editorBox / 2 - editorX) / oldScale;
    var centerY = (editorBox / 2 - editorY) / oldScale;
    editorZoom = zoom;
    editorX = editorBox / 2 - centerX * nextScale;
    editorY = editorBox / 2 - centerY * nextScale;
    if (photoZoom) photoZoom.value = String(zoom);
    paintPhotoEditor();
  }

  function setPhotoEditorStatus(message) {
    if (!photoEditorStatus) return;
    photoEditorStatus.textContent = message || "";
  }

  function closePhotoEditor() {
    editorImage = null;
    editorFile = "";
    editorDrag = null;
    editorZoom = 1;
    editorX = 0;
    editorY = 0;
    if (photoEditor) photoEditor.hidden = true;
    if (photoApply) photoApply.disabled = false;
    setPhotoEditorStatus("");
  }

  function openPhotoEditor(file) {
    if (!file || !photoEditor) return;
    var image = new Image();
    image.onload = function () {
      editorImage = image;
      editorFile = file;
      editorZoom = 1;
      editorX = 0;
      editorY = 0;
      if (photoZoom) photoZoom.value = "1";
      setPhotoEditorStatus("");
      if (photoApply) photoApply.disabled = false;
      photoEditor.hidden = false;
      paintPhotoEditor();
      photoEditor.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    image.onerror = function () {
      showError(profileError, "La foto no se pudo abrir.");
    };
    image.src = "/api/member/photo?file=" + encodeURIComponent(file) + "&t=" + Date.now();
  }

  function applyPhotoEdit() {
    if (!editorImage || !editorFile) return;
    var scale = editorCover() * editorZoom;
    var sourceX = Math.max(0, -editorX / scale);
    var sourceY = Math.max(0, -editorY / scale);
    var sourceSize = editorBox / scale;
    var output = 1200;
    var canvas = document.createElement("canvas");
    canvas.width = output;
    canvas.height = output;
    var context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, output, output);
    context.drawImage(editorImage, sourceX, sourceY, sourceSize, sourceSize, 0, 0, output, output);
    var data = canvas.toDataURL("image/jpeg", 0.8);
    if (photoApply) photoApply.disabled = true;
    setPhotoEditorStatus("Guardando…");
    showError(profileError, "");
    api("/api/member/photo/replace", "POST", { file: editorFile, data: data }).then(function (result) {
      if (photoApply) photoApply.disabled = false;
      if (!result.ok) {
        setPhotoEditorStatus(result.data.error || "No se pudo guardar la foto.");
        return;
      }
      closePhotoEditor();
      fillProfile(result.data.profile || {});
      showStatus("Foto ajustada.");
    }).catch(function () {
      if (photoApply) photoApply.disabled = false;
      setPhotoEditorStatus("No se pudo guardar la foto.");
    });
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
    if (heading) heading.textContent = profile.name || tr("Tu perfil");
    if (usernameInput) usernameInput.value = profile.documentId || "";
    clearPasswordFields();
    showPasswordSuccess("");
    paintAvatar(profile);
    paintPhotoGallery(profile);
    paintVipButton(profile);
    paintPaymentHistory(profile);
    paintPaymentButton(profile);
  }

  window.GFC_MEMBERS_REPAINT = function () {
    if (currentProfile) {
      paintPhotoGallery(currentProfile);
      paintPaymentHistory(currentProfile);
      paintPaymentButton(currentProfile);
      paintVipButton(currentProfile);
    }
    applyI18n(document.body);
  };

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
      paymentHistory.innerHTML = "<tr><td class=\"member-payment-empty\" colspan=\"5\">" + tr("Aún no has enviado pagos.") + "</td></tr>";
    }
    paintPaymentSectionAlert(null);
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
    if (profilePhotos(currentProfile).length >= 5) {
      showError(profileError, "Ya tienes 5 fotos. Quita una para agregar otra.");
      return;
    }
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
      showStatus("Foto agregada.");
    }).catch(function () {
      showStatus("");
      showError(profileError, "No se pudo subir la foto.");
    });
  }

  function selectPhoto(file) {
    if (!file) return;
    showError(profileError, "");
    showStatus("Actualizando foto de perfil…");
    api("/api/member/photo/select", "POST", { file: file }).then(function (result) {
      if (!result.ok) {
        showStatus("");
        showError(profileError, result.data.error || "No se pudo seleccionar la foto.");
        return;
      }
      fillProfile(result.data.profile || {});
      showStatus("Foto de perfil actualizada.");
    }).catch(function () {
      showStatus("");
      showError(profileError, "No se pudo seleccionar la foto.");
    });
  }

  function removePhoto(file) {
    if (!file) return;
    showError(profileError, "");
    showStatus("Quitando foto…");
    api("/api/member/photo/remove", "POST", { file: file }).then(function (result) {
      if (!result.ok) {
        showStatus("");
        showError(profileError, result.data.error || "No se pudo quitar la foto.");
        return;
      }
      if (editorFile && editorFile === file) closePhotoEditor();
      fillProfile(result.data.profile || {});
      showStatus("Foto quitada.");
    }).catch(function () {
      showStatus("");
      showError(profileError, "No se pudo quitar la foto.");
    });
  }

  if (photoList) {
    photoList.addEventListener("click", function (event) {
      var editBtn = event.target.closest("[data-member-photo-edit]");
      if (editBtn) {
        openPhotoEditor(decodeURIComponent(editBtn.getAttribute("data-member-photo-edit") || ""));
        return;
      }
      var selectBtn = event.target.closest("[data-member-photo-select]");
      if (selectBtn && !selectBtn.disabled) {
        selectPhoto(decodeURIComponent(selectBtn.getAttribute("data-member-photo-select") || ""));
        return;
      }
      var removeBtn = event.target.closest("[data-member-photo-remove]");
      if (removeBtn) {
        removePhoto(decodeURIComponent(removeBtn.getAttribute("data-member-photo-remove") || ""));
      }
    });
  }

  if (photoCanvas) {
    photoCanvas.addEventListener("pointerdown", function (event) {
      if (!editorImage) return;
      editorDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, ox: editorX, oy: editorY };
      photoCanvas.setPointerCapture(event.pointerId);
    });
    photoCanvas.addEventListener("pointermove", function (event) {
      if (!editorDrag || event.pointerId !== editorDrag.id) return;
      editorX = editorDrag.ox + (event.clientX - editorDrag.x);
      editorY = editorDrag.oy + (event.clientY - editorDrag.y);
      paintPhotoEditor();
    });
    photoCanvas.addEventListener("pointerup", function () { editorDrag = null; });
    photoCanvas.addEventListener("pointercancel", function () { editorDrag = null; });
  }
  if (photoZoom) {
    photoZoom.addEventListener("input", function (event) {
      setEditorZoom(Number(event.target.value) || 1);
    });
  }
  if (photoZoomOut) {
    photoZoomOut.addEventListener("click", function () { setEditorZoom(editorZoom - 0.15); });
  }
  if (photoZoomIn) {
    photoZoomIn.addEventListener("click", function () { setEditorZoom(editorZoom + 0.15); });
  }
  if (photoApply) {
    photoApply.addEventListener("click", applyPhotoEdit);
  }
  if (photoCancel) {
    photoCancel.addEventListener("click", closePhotoEditor);
  }

  if (pickButton && fileInput) {
    pickButton.addEventListener("click", function () {
      if (profilePhotos(currentProfile).length >= 5) {
        showError(profileError, "Ya tienes 5 fotos. Quita una para agregar otra.");
        return;
      }
      fileInput.click();
    });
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
        if (profilePhotos(currentProfile).length >= 5) return;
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
      if (profilePhotos(currentProfile).length >= 5) {
        showError(profileError, "Ya tienes 5 fotos. Quita una para agregar otra.");
        return;
      }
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

  function paymentAmountDigits(value) {
    return String(value || "").replace(/[^\d]/g, "").slice(0, 9);
  }

  function formatPaymentAmount(value) {
    var digits = paymentAmountDigits(value);
    if (!digits) return "—";
    return "$" + Number(digits).toLocaleString("es-CO");
  }

  function formatPaymentAmountInput(value) {
    var digits = paymentAmountDigits(value);
    if (!digits) return "";
    return "$" + Number(digits).toLocaleString("es-CO");
  }

  function setPaymentAmountValue(value) {
    if (!paymentAmount) return;
    paymentAmount.value = formatPaymentAmountInput(value);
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
    paymentOpen.disabled = false;
    paymentOpen.classList.toggle("is-payment-blocked", blocked);
    paymentOpen.setAttribute("aria-disabled", blocked ? "true" : "false");
    if (blocked) {
      paymentOpen.setAttribute("title", "Tu pago está en revisión.");
    } else {
      paymentOpen.removeAttribute("title");
    }
  }

  function openPaymentSection() {
    var section = document.querySelector('[data-member-section="payment"]');
    if (!section) return;
    section.open = true;
    try {
      var key = "gfc-member-sections";
      var saved = JSON.parse(localStorage.getItem(key) || "{}") || {};
      saved.payment = true;
      localStorage.setItem(key, JSON.stringify(saved));
    } catch (error) {}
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
    if (status === "approved") return tr("Aprobado");
    if (status === "sentBack") return tr("Devuelto");
    return tr("En revisión");
  }

  function paymentProofSrc(item) {
    if (!item || !item.proof) return "";
    return "/api/member/payment/proof?file=" + encodeURIComponent(item.proof);
  }

  function hasPendingAdminPaymentMessage(profile) {
    return paymentList(profile).some(function (item) {
      return item && item.status === "sentBack" && !!String(item.sendBackNote || "").trim();
    });
  }

  function paintPaymentSectionAlert(profile) {
    if (!paymentSectionAlert) return;
    var pending = hasPendingAdminPaymentMessage(profile);
    paymentSectionAlert.hidden = !pending;
    paymentSectionAlert.setAttribute("aria-hidden", pending ? "false" : "true");
  }

  function paintPaymentHistory(profile) {
    if (!paymentHistory) return;
    var list = paymentList(profile);
    paintPaymentSectionAlert(profile);
    if (!list.length) {
      paymentHistory.innerHTML = "<tr><td class=\"member-payment-empty\" colspan=\"5\">" + tr("Aún no has enviado pagos.") + "</td></tr>";
      return;
    }
    paymentHistory.innerHTML = list.map(function (item) {
      var approval = paymentApprovalLabel(item.status);
      var adminNote = "";
      if (item.status === "approved" && item.approvalNote) {
        adminNote = "<p class=\"member-payment-admin-note\">" + escapeHtml(item.approvalNote) + "</p>";
      }
      var actions = [];
      if (item.status === "sentBack" && item.sendBackNote) {
        actions.push(
          "<button class=\"member-payment-message-btn\" type=\"button\" data-member-payment-message=\"" + escapeHtml(item.id) + "\" aria-label=\"" + tr("Ver mensaje del administrador") + "\" title=\"" + tr("Ver mensaje") + "\">" +
          "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 6.5h16v11H4v-11Zm0 0 8 6 8-6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"></path></svg>" +
          "<span class=\"member-payment-message-label\">" + tr("Mensaje") + "</span>" +
          "</button>"
        );
      }
      if (item.proof) {
        actions.push("<button class=\"btn btn-ghost\" type=\"button\" data-member-payment-view=\"" + encodeURIComponent(item.proof) + "\">" + tr("Ver foto") + "</button>");
      }
      if (item.status === "sentBack") {
        actions.push("<button class=\"btn btn-ghost member-payment-edit\" type=\"button\" data-member-payment-edit=\"" + escapeHtml(item.id) + "\">" + tr("Editar") + "</button>");
      }
      var action = actions.length ? "<div class=\"member-payment-action-row\">" + actions.join("") + "</div>" : "—";
      return "<tr class=\"member-payment-row\">" +
        "<td data-label=\"" + tr("Fecha") + "\">" + escapeHtml(formatPaymentDate(item.submittedAt)) + "</td>" +
        "<td data-label=\"" + tr("Monto") + "\">" + escapeHtml(formatPaymentAmount(item.amount)) + "</td>" +
        "<td class=\"member-payment-notes\" data-label=\"" + tr("Notas") + "\">" + sanitizePaymentNotes(item.notes || "") + "</td>" +
        "<td class=\"member-payment-approval\" data-label=\"" + tr("Aprobación") + "\">" + (approval ? escapeHtml(approval) : "") + adminNote + "</td>" +
        "<td class=\"member-payment-action\" data-label=\"" + tr("Acción") + "\">" + action + "</td>" +
        "</tr>";
    }).join("");
  }

  function openPaymentMessage(paymentId) {
    var payment = findPaymentById(currentProfile, paymentId);
    if (!payment || !payment.sendBackNote) {
      showError(profileError, "No hay mensaje del administrador.");
      return;
    }
    if (paymentMessageText) paymentMessageText.textContent = payment.sendBackNote;
    if (paymentMessageDialog && !paymentMessageDialog.open) paymentMessageDialog.showModal();
  }

  function closePaymentMessage() {
    if (paymentMessageDialog && paymentMessageDialog.open) paymentMessageDialog.close();
    if (paymentMessageText) paymentMessageText.textContent = "";
  }

  function setProofZoom(next) {
    proofZoomValue = Math.min(4, Math.max(1, Number(next) || 1));
    if (proofImage) proofImage.style.width = (proofZoomValue * 100) + "%";
    if (proofZoom) proofZoom.value = String(proofZoomValue);
  }

  function openProofViewer(src) {
    if (!proofDialog || !proofImage || !src) return;
    proofImage.src = src;
    setProofZoom(1);
    if (proofStage) {
      proofStage.scrollLeft = 0;
      proofStage.scrollTop = 0;
    }
    if (!proofDialog.open) proofDialog.showModal();
  }

  function closeProofViewer() {
    if (proofDialog && proofDialog.open) proofDialog.close();
    if (proofImage) proofImage.removeAttribute("src");
    setProofZoom(1);
  }

  function setPaymentPreview(src) {
    if (!paymentPreview) return;
    if (!src) {
      paymentPreview.hidden = true;
      paymentPreview.innerHTML = "";
      if (paymentPreviewHint) paymentPreviewHint.hidden = true;
      if (paymentDropCopy) paymentDropCopy.hidden = false;
      return;
    }
    paymentPreview.hidden = false;
    paymentPreview.innerHTML = "<button class=\"member-payment-preview-btn\" type=\"button\" data-member-payment-preview-open aria-label=\"Ver comprobante ampliado\">" +
      "<img src=\"" + src + "\" alt=\"Comprobante de pago\">" +
      "</button>";
    if (paymentPreviewHint) paymentPreviewHint.hidden = false;
    if (paymentDropCopy) paymentDropCopy.hidden = true;
  }

  function resetPaymentForm() {
    paymentDraft = { paymentId: "", dataUrl: "", proof: "" };
    setPaymentAmountValue("");
    if (paymentNotes) paymentNotes.innerHTML = "";
    setPaymentPreview("");
    showError(paymentFormError, "");
    if (paymentDrop) paymentDrop.classList.remove("is-invalid");
  }

  function setPaymentSendBackNote(message) {
    if (!paymentSendBackNote) return;
    var text = String(message || "").trim();
    paymentSendBackNote.hidden = !text;
    paymentSendBackNote.textContent = text ? ("Mensaje del administrador: " + text) : "";
  }

  function openPaymentForm(payment) {
    if (!paymentForm) return;
    resetPaymentForm();
    setPaymentSendBackNote("");
    if (payment) {
      paymentDraft.paymentId = payment.id || "";
      paymentDraft.proof = payment.proof || "";
      setPaymentAmountValue(payment.amount || "");
      if (paymentNotes) paymentNotes.innerHTML = sanitizePaymentNotes(payment.notes || "");
      if (payment.proof) {
        setPaymentPreview("/api/member/payment/proof?file=" + encodeURIComponent(payment.proof));
      }
      if (payment.status === "sentBack") setPaymentSendBackNote(payment.sendBackNote || "");
    }
    openPaymentSection();
    paymentForm.hidden = false;
    window.setTimeout(function () {
      paymentForm.scrollIntoView({ behavior: "smooth", block: "start" });
      var amountField = document.querySelector("[data-member-payment-amount]");
      if (amountField && !paymentForm.hidden) {
        try { amountField.focus({ preventScroll: true }); } catch (error) {}
      }
    }, 50);
  }

  function acceptPaymentFile(file) {
    if (!file) return;
    showError(profileError, "");
    showPaymentFormError("");
    if (paymentDrop) paymentDrop.classList.remove("is-invalid");
    readFileAsDataUrl(file).then(function (data) {
      paymentDraft.dataUrl = data;
      setPaymentPreview(data);
    }).catch(function () {
      showPaymentFormError("La foto del pago no se pudo leer.");
    });
  }

  if (paymentOpen) {
    paymentOpen.addEventListener("click", function () {
      if (hasPendingPayment(currentProfile)) {
        openPaymentSection();
        showError(profileError, "Tu pago está en revisión. Espera la aprobación o edita un pago devuelto desde Pagos.");
        if (profileError) profileError.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      showError(profileError, "");
      openPaymentForm(editablePayment(currentProfile));
    });
  }

  if (paymentPreview) {
    paymentPreview.addEventListener("click", function (event) {
      var open = event.target.closest("[data-member-payment-preview-open]");
      if (!open) return;
      var img = open.querySelector("img");
      if (img && img.src) openProofViewer(img.src);
    });
  }

  if (proofDialog) {
    proofDialog.addEventListener("click", function (event) {
      if (event.target === proofDialog) closeProofViewer();
    });
  }
  if (proofClose) proofClose.addEventListener("click", closeProofViewer);
  if (proofZoom) {
    proofZoom.addEventListener("input", function (event) {
      setProofZoom(event.target.value);
    });
  }
  if (proofZoomOut) {
    proofZoomOut.addEventListener("click", function () {
      setProofZoom(proofZoomValue - 0.25);
    });
  }
  if (proofZoomIn) {
    proofZoomIn.addEventListener("click", function () {
      setProofZoom(proofZoomValue + 0.25);
    });
  }
  if (proofStage) {
    proofStage.addEventListener("pointerdown", function (event) {
      if (proofZoomValue <= 1) return;
      proofDrag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: proofStage.scrollLeft,
        top: proofStage.scrollTop
      };
      proofStage.classList.add("is-dragging");
      try { proofStage.setPointerCapture(event.pointerId); } catch (error) {}
    });
    proofStage.addEventListener("pointermove", function (event) {
      if (!proofDrag || proofDrag.pointerId !== event.pointerId) return;
      proofStage.scrollLeft = proofDrag.left - (event.clientX - proofDrag.x);
      proofStage.scrollTop = proofDrag.top - (event.clientY - proofDrag.y);
    });
    function endProofDrag(event) {
      if (!proofDrag || proofDrag.pointerId !== event.pointerId) return;
      proofDrag = null;
      proofStage.classList.remove("is-dragging");
    }
    proofStage.addEventListener("pointerup", endProofDrag);
    proofStage.addEventListener("pointercancel", endProofDrag);
  }

  if (paymentMessageDialog) {
    paymentMessageDialog.addEventListener("click", function (event) {
      if (event.target === paymentMessageDialog) closePaymentMessage();
    });
  }
  if (paymentMessageClose) {
    paymentMessageClose.addEventListener("click", closePaymentMessage);
  }

  if (paymentHistory) {
    paymentHistory.addEventListener("click", function (event) {
      var view = event.target.closest("[data-member-payment-view]");
      if (view) {
        event.preventDefault();
        openProofViewer("/api/member/payment/proof?file=" + decodeURIComponent(view.getAttribute("data-member-payment-view") || ""));
        return;
      }
      var messageBtn = event.target.closest("[data-member-payment-message]");
      if (messageBtn) {
        event.preventDefault();
        openPaymentMessage(messageBtn.getAttribute("data-member-payment-message"));
        return;
      }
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

  if (paymentAmount) {
    paymentAmount.addEventListener("input", function () {
      var start = paymentAmount.selectionStart;
      var before = paymentAmount.value;
      var digitsBeforeCursor = paymentAmountDigits(before.slice(0, start)).length;
      setPaymentAmountValue(before);
      var formatted = paymentAmount.value;
      var nextPos = formatted.length;
      var seen = 0;
      for (var i = 0; i < formatted.length; i += 1) {
        if (/\d/.test(formatted.charAt(i))) {
          seen += 1;
          if (seen >= digitsBeforeCursor) {
            nextPos = i + 1;
            break;
          }
        }
      }
      try { paymentAmount.setSelectionRange(nextPos, nextPos); } catch (error) {}
    });
    paymentAmount.addEventListener("blur", function () {
      setPaymentAmountValue(paymentAmount.value);
    });
  }

  function showPaymentFormError(message) {
    showError(paymentFormError, message);
    if (message && paymentFormError) {
      paymentFormError.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  if (paymentSubmit) {
    paymentSubmit.addEventListener("click", function () {
      showError(profileError, "");
      showPaymentFormError("");
      var amount = paymentAmountDigits(paymentAmount && paymentAmount.value || "");
      var notes = sanitizePaymentNotes(paymentNotes && paymentNotes.innerHTML || "");
      if (!paymentDraft.dataUrl && !paymentDraft.proof) {
        showPaymentFormError("Sube o toma una foto del comprobante, indica el monto y una nota breve");
        if (paymentDrop) paymentDrop.classList.add("is-invalid");
        return;
      }
      if (paymentDrop) paymentDrop.classList.remove("is-invalid");
      if (!amount) {
        showPaymentFormError("Escribe el monto del pago.");
        if (paymentAmount) paymentAmount.focus();
        return;
      }
      if (!notesPlain(notes)) {
        showPaymentFormError("Escribe una nota breve del pago.");
        if (paymentNotes) paymentNotes.focus();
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
          showPaymentFormError(result.data.error || "No se pudo enviar el pago.");
          return;
        }
        fillProfile(result.data.profile || {});
        resetPaymentForm();
        if (paymentForm) paymentForm.hidden = true;
        showStatus("Pago enviado. Queda en aprobación.");
      }).catch(function () {
        paymentSubmit.disabled = false;
        showStatus("");
        showPaymentFormError("No se pudo enviar el pago.");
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
    var message = "La jugadora " + playerName + " está usando la VIP Card de Guerreras; por favor confirma si es una jugadora activa";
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
      var badge = tr("Jugadora activa");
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
  window.addEventListener("gfc:langchange", function () {
    applyI18n(document.body);
    var profile = document.querySelector("[data-member-profile]");
    if (profile && !profile.hidden && typeof window.GFC_MEMBERS_REPAINT === "function") window.GFC_MEMBERS_REPAINT();
  });
})();
