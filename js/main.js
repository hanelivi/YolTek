document.addEventListener("DOMContentLoaded", () => {
  // Inicializar EmailJS si existe la clave pública
  if (window.EMAILJS_CONFIG && window.EMAILJS_CONFIG.PUBLIC_KEY && window.EMAILJS_CONFIG.PUBLIC_KEY !== "TU_PUBLIC_KEY_REAL") {
    try {
      emailjs.init(window.EMAILJS_CONFIG.PUBLIC_KEY);
    } catch (err) {
      console.error("Error al inicializar EmailJS:", err);
    }
  }

  initChatWidget();
});

function initChatWidget() {
  const chatToggleBtn = document.getElementById("chat-toggle");
  const chatWindow = document.getElementById("chat-window");
  const chatCloseBtn = document.getElementById("chat-close");

  const chatMessages = document.getElementById("chat-messages");
  const stepContactForm = document.getElementById("chat-step-contact");
  const stepMessageForm = document.getElementById("chat-step-message");
  const stepCompanyForm = document.getElementById("chat-step-company");

  // Función para alternar abrir/cerrar la ventana del chat
  const toggleChat = () => {
    if (!chatWindow) return;

    if (chatWindow.classList.contains("hidden")) {
      chatWindow.classList.remove("hidden");
      requestAnimationFrame(() => {
        chatWindow.classList.remove("scale-0", "opacity-0");
        chatWindow.classList.add("scale-100", "opacity-100");
      });
    } else {
      chatWindow.classList.add("scale-0", "opacity-0");
      chatWindow.classList.remove("scale-100", "opacity-100");
      setTimeout(() => chatWindow.classList.add("hidden"), 300);
    }
  };

  if (chatToggleBtn) chatToggleBtn.addEventListener("click", toggleChat);
  if (chatCloseBtn) chatCloseBtn.addEventListener("click", toggleChat);

  // Función para agregar burbujas de mensaje a la pantalla de chat
  const appendMessage = (text, isUser = false) => {
    if (!chatMessages) return;

    const msgDiv = document.createElement("div");
    if (isUser) {
      msgDiv.className = "bg-primary text-on-primary p-3 sm:p-4 rounded-2xl rounded-tr-none max-w-[85%] ml-auto text-xs sm:text-sm leading-relaxed shadow-sm font-medium";
    } else {
      msgDiv.className = "bg-surface-container p-3 sm:p-4 rounded-2xl rounded-tl-none text-on-surface max-w-[85%] border border-white/5 text-xs sm:text-sm leading-relaxed";
    }
    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);

    // Scroll automático al final del chat
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  // PASO 1: Nombre y Correo
  if (stepContactForm) {
    stepContactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("chat-name")?.value.trim();
      const email = document.getElementById("chat-email")?.value.trim();

      if (name && email) {
        // Mostrar respuesta del usuario en el chat
        appendMessage(`Me llamo ${name} (${email})`, true);

        // Ocultar Paso 1, Mostrar Paso 2
        stepContactForm.classList.add("hidden");
        if (stepMessageForm) {
          stepMessageForm.classList.remove("hidden");
        }

        // Respuesta del asistente
        setTimeout(() => {
          appendMessage(`¡Gusto en conocerte, ${name}! 👋 Cuéntame, ¿qué proyecto o requerimiento tienes en mente?`);
        }, 500);
      }
    });
  }

  // PASO 2: Mensaje / Necesidad
  if (stepMessageForm) {
    stepMessageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = document.getElementById("chat-message-input")?.value.trim();

      if (msg) {
        // Mostrar mensaje del usuario en el chat
        appendMessage(msg, true);

        // Ocultar Paso 2, Mostrar Paso 3
        stepMessageForm.classList.add("hidden");
        if (stepCompanyForm) {
          stepCompanyForm.classList.remove("hidden");
        }

        // Respuesta del asistente
        setTimeout(() => {
          appendMessage("¡Excelente propuesta! Por último, ¿cuál es el nombre de tu empresa o negocio?");
        }, 500);
      }
    });
  }

  // PASO 3: Empresa y Envío Final
  if (stepCompanyForm) {
    stepCompanyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const company = document.getElementById("chat-company")?.value.trim();
      const submitBtn = document.getElementById("chat-form-submit");
      const feedback = document.getElementById("chat-form-feedback");

      if (!company) return;

      // Mostrar empresa en el chat
      appendMessage(`Mi empresa es: ${company}`, true);

      if (submitBtn) submitBtn.disabled = true;

      const templateParams = {
        user_name: document.getElementById("chat-name")?.value.trim() || "",
        user_email: document.getElementById("chat-email")?.value.trim() || "",
        user_message: document.getElementById("chat-message-input")?.value.trim() || "",
        user_company: company
      };

      // Mostrar mensaje procesando
      if (feedback) {
        feedback.textContent = "Enviando solicitud...";
        feedback.className = "text-xs text-primary font-bold block mt-2";
        feedback.classList.remove("hidden");
      }

      // Validar si EmailJS está configurado con datos reales
      const config = window.EMAILJS_CONFIG;
      const isConfigValid = config && 
                            config.PUBLIC_KEY && config.PUBLIC_KEY !== "TU_PUBLIC_KEY_REAL" &&
                            config.SERVICE_ID && config.SERVICE_ID !== "TU_SERVICE_ID_REAL" &&
                            config.TEMPLATE_ID && config.TEMPLATE_ID !== "ID_PLANTILLA_NOTIFICACION_YOLTEK";

      if (window.emailjs && isConfigValid) {
        // Enviar notificación a Yoltek
        emailjs.send(config.SERVICE_ID, config.TEMPLATE_ID, templateParams)
          .then(() => {
            // Intentar envío de autorespuesta al cliente (aislado)
            if (config.AUTOREPLY_TEMPLATE_ID && config.AUTOREPLY_TEMPLATE_ID.trim() !== "") {
              emailjs.send(config.SERVICE_ID, config.AUTOREPLY_TEMPLATE_ID, templateParams)
                .catch(err => console.warn("Error en autorespuesta al cliente:", err));
            }

            if (feedback) {
              feedback.textContent = "¡Solicitud enviada con éxito!";
              feedback.className = "text-xs text-primary font-bold block mt-2";
            }

            appendMessage("¡Muchas gracias! Hemos recibido tus datos. Nos pondremos en contacto contigo muy pronto. 🚀");

            setTimeout(() => {
              resetChatForms();
              toggleChat();
            }, 3000);
          })
          .catch((error) => {
            console.error("Error al enviar con EmailJS:", error);
            if (feedback) {
              feedback.textContent = "Error al enviar por EmailJS. Revisa tus claves.";
              feedback.className = "text-xs text-red-400 font-bold block mt-2";
              feedback.classList.remove("hidden");
            }
          })
          .finally(() => {
            if (submitBtn) submitBtn.disabled = false;
          });
      } else {
        // Si EmailJS no tiene claves reales aún, simular éxito para pruebas locales
        console.warn("EmailJS no está configurado con claves reales en js/emailjs-config.js.");
        
        if (feedback) {
          feedback.textContent = "Suscripción simulada (Configura emailjs-config.js con tus claves de EmailJS).";
          feedback.className = "text-xs text-yellow-400 font-bold block mt-2";
          feedback.classList.remove("hidden");
        }

        appendMessage("¡Gracias! Tienes EmailJS en modo prueba local. Para recibir correos reales, añade tus claves en js/emailjs-config.js.");

        setTimeout(() => {
          resetChatForms();
        }, 4000);

        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // Función para limpiar formularios y volver al inicio
  function resetChatForms() {
    if (stepCompanyForm) stepCompanyForm.reset();
    if (stepContactForm) stepContactForm.reset();
    if (stepMessageForm) stepMessageForm.reset();

    if (stepCompanyForm) stepCompanyForm.classList.add("hidden");
    if (stepMessageForm) stepMessageForm.classList.add("hidden");
    if (stepContactForm) stepContactForm.classList.remove("hidden");

    const feedback = document.getElementById("chat-form-feedback");
    if (feedback) feedback.classList.add("hidden");
  }
}