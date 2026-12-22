import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { Phone, FileText } from "lucide-react";

const PHONE = "918130878411";

export default function BlogCta() {
  return (
    <div className="my-8 rounded-3xl bg-[#FFF2E7] border border-[#FF6A54]/20 p-6 md:p-8">
      <p className="text-xl md:text-2xl font-heading font-bold text-[#08122F]">
        Looking for chips, namkeen or snacks in bulk?
      </p>
      <p className="mt-2 text-gray-700 leading-7">
        Talk to Fun Fine for wholesale prices, dealership and distribution enquiries.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href="/contact-us"
          className="inline-flex items-center gap-2 rounded-full bg-[#FF6A54] px-6 py-3 font-semibold text-white hover:bg-[#e85a45] transition"
        >
          <FileText size={18} />
          Get a Quote
        </Link>

        <a
          href={`tel:+${PHONE}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#08122F] px-6 py-3 font-semibold text-white hover:bg-[#1b2750] transition"
        >
          <Phone size={18} />
          Call Now
        </a>

        <a
          href={`https://wa.me/${PHONE}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white hover:bg-[#1ebe5a] transition"
        >
          <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
