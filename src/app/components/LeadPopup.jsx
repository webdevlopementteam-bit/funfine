"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { submitLead } from "../lib/web3forms";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

// sessionStorage is scoped to a single browser tab: it survives page
// navigation and reloads, and is cleared when the tab is closed. So the popup
// shows once per tab, and again only after the tab is closed and reopened.
const STORAGE_KEY = "funfine_lead_popup_shown";
const DELAY_MS = 5000;
const SKIP_PATHS = ["/thank-you"];

const EMPTY_FORM = { name: "", email: "", mobile: "", message: "", botcheck: false };

const inputClass =
  "w-full h-12 border border-gray-400 rounded px-4 bg-[#FFF1DE] outline-none focus:border-[#FF6A54]";

export default function LeadPopup() {
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  // Schedule the popup once per tab session.
  useEffect(() => {
    if (SKIP_PATHS.includes(pathname)) return;

    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      // Storage blocked: fall through and show once for this page load.
    }
    if (alreadyShown) return;

    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {}
      setOpen(true);
    }, DELAY_MS);

    return () => clearTimeout(timer);
    // Run only on first mount so client-side navigation doesn't restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock background scroll + close on Escape while open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue =
      name === "mobile" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : nextValue,
    }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Please enter your name.";
    if (!formData.email.trim()) {
      errors.email = "Please enter your email.";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!formData.mobile.trim()) {
      errors.mobile = "Please enter your mobile number.";
    } else if (!PHONE_REGEX.test(formData.mobile.trim())) {
      errors.mobile = "Mobile number must be exactly 10 digits.";
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.botcheck) return;

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    setStatus("");

    const payload = {
      subject: "Fun Fine New Lead (Popup)",
      from_name: formData.name,
      name: formData.name,
      email: formData.email,
      mobile: formData.mobile,
      message: formData.message || "-",
      page: typeof window !== "undefined" ? window.location.href : pathname,
    };

    try {
      if (await submitLead(payload)) {
        setFormData(EMPTY_FORM);
        setOpen(false);
        router.push("/thank-you");
        return;
      }
      setStatus("error");
    } catch (err) {
      console.log(err);
      setStatus("error");
    }
    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 px-4 py-6"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-popup-title"
    >
      <div
        className="relative w-full max-w-[480px] max-h-full overflow-y-auto rounded-[20px] bg-[#F9C983] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-[#865B29] flex items-center justify-center hover:bg-[#FFF1DE] transition-colors"
        >
          <X size={20} />
        </button>

        <div className="bg-[#D89442] rounded-t-[20px] px-6 pt-6 pb-5 pr-14">
          <h2
            id="lead-popup-title"
            className="text-2xl font-bold text-white font-[family-name:var(--font-roboto-slab)]"
          >
            Get in Touch with Fun Fine
          </h2>
          <p className="text-white/90 text-sm mt-1">
            Distributorship, bulk orders or queries — share your details and
            our team will call you back.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className={inputClass}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <input
              type="tel"
              name="mobile"
              placeholder="Mobile"
              inputMode="numeric"
              maxLength={10}
              value={formData.mobile}
              onChange={handleChange}
              className={inputClass}
            />
            {fieldErrors.mobile && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.mobile}</p>
            )}
          </div>

          <textarea
            rows={3}
            name="message"
            placeholder="Message (optional)"
            value={formData.message}
            onChange={handleChange}
            className="w-full border border-gray-400 rounded p-4 bg-[#FFF1DE] outline-none resize-none focus:border-[#FF6A54]"
          />

          <input
            type="checkbox"
            name="botcheck"
            checked={formData.botcheck}
            onChange={handleChange}
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
          />

          {status === "error" && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
              Something went wrong. Please try again.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded bg-[#FF6A54] hover:bg-[#f5533c] text-white font-semibold text-lg transition-all disabled:opacity-70"
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
