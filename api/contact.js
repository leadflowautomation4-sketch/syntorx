const MAX_FIELD_LENGTH = 2000;

function clean(value) {
  return String(value || "").trim().slice(0, MAX_FIELD_LENGTH);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function json(response, statusCode, payload) {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(payload));
}

async function forwardToFormspree({ name, email, message }) {
  const endpoint = process.env.FORMSPREE_ENDPOINT;

  if (!endpoint) {
    return { forwarded: false };
  }

  const formspreeResponse = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      email,
      message,
      source: "syntorx-website",
    }),
  });

  if (!formspreeResponse.ok) {
    throw new Error("Formspree forwarding failed");
  }

  return { forwarded: true };
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return json(response, 405, {
      message: "Diese Route akzeptiert nur POST-Anfragen.",
    });
  }

  try {
    const body = request.body || {};
    const honeypot = clean(body.company_website);

    if (honeypot) {
      return json(response, 200, {
        message: "Danke. Deine Anfrage ist angekommen.",
      });
    }

    const name = clean(body.name);
    const email = clean(body.email);
    const message = clean(body.message);

    if (!name || !email || !message) {
      return json(response, 400, {
        message: "Bitte fuelle alle Felder aus.",
      });
    }

    if (!isEmail(email)) {
      return json(response, 400, {
        message: "Bitte gib eine gueltige E-Mail-Adresse ein.",
      });
    }

    await forwardToFormspree({ name, email, message });

    return json(response, 200, {
      message: "Danke. Deine Anfrage ist angekommen.",
    });
  } catch (error) {
    console.error("Contact form error:", error);

    return json(response, 500, {
      message: "Die Anfrage konnte gerade nicht gesendet werden.",
    });
  }
}
