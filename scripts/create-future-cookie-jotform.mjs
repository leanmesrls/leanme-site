#!/usr/bin/env node

/**
 * Crea il form JotForm di The Future Cookie e stampa gli ID da mettere su Vercel.
 * Richiede JOTFORM_API_KEY nell'ambiente. Non stampa la chiave.
 */

const apiKey = process.env.JOTFORM_API_KEY?.trim();
if (!apiKey) {
  console.error("Manca JOTFORM_API_KEY.");
  process.exit(1);
}

const body = new URLSearchParams();
body.set("questions[0][type]", "control_textbox");
body.set("questions[0][text]", "Nome");
body.set("questions[0][name]", "nome");
body.set("questions[0][order]", "1");
body.set("questions[1][type]", "control_textarea");
body.set("questions[1][text]", "Superpoteri");
body.set("questions[1][name]", "superpoteri");
body.set("questions[1][order]", "2");
body.set("properties[title]", "The Future Cookie 2027");
body.set("properties[height]", "600");

const response = await fetch(
  `https://api.jotform.com/form?apiKey=${encodeURIComponent(apiKey)}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  }
);

const data = await response.json();
if (!response.ok || data.responseCode !== 200) {
  console.error("Creazione form non riuscita.");
  process.exit(1);
}

const formId = data.content?.id;
const questionsResponse = await fetch(
  `https://api.jotform.com/form/${formId}/questions?apiKey=${encodeURIComponent(apiKey)}`
);
const questions = await questionsResponse.json();
const entries = Object.values(questions.content ?? {});
const nameQ = entries.find((item) => item.name === "nome");
const powersQ = entries.find((item) => item.name === "superpoteri");

console.log(`JOTFORM_FUTURE_COOKIE_FORM_ID=${formId}`);
console.log(`JOTFORM_FUTURE_COOKIE_NAME_QID=${nameQ?.qid ?? ""}`);
console.log(`JOTFORM_FUTURE_COOKIE_POWERS_QID=${powersQ?.qid ?? ""}`);
