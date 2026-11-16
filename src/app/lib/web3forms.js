// Shared Web3Forms helper used by the contact form and the lead popup.
// Both inboxes receive every submission.

const ACCESS_KEYS = [
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "33a2033f-0e90-449e-b7fb-55c1c9@af6d4",
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY_2 || "30f8c7f4-4835-432e-8020-b9ca08bf5e26",
];

const submitToWeb3Forms = async (payload, accessKey) => {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ ...payload, access_key: accessKey }),
  });
  const result = await response.json();
  if (!result.success) {
    throw new Error(result.message || "Submission failed");
  }
  return result;
};

// Sends to all inboxes in parallel. Resolves true if AT LEAST ONE succeeded,
// so a hiccup on one inbox doesn't block the user.
export async function submitLead(payload) {
  const results = await Promise.allSettled(
    ACCESS_KEYS.map((key) => submitToWeb3Forms(payload, key))
  );
  return results.some((r) => r.status === "fulfilled");
}
