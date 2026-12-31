"use client";

import { shop } from "@/lib/catalog";

/* The contact form — on submit it opens WhatsApp with the message ready,
   exactly like the original site. */
export default function EnquiryForm() {
  function onSubmit(event) {
    event.preventDefault();
    const d = new FormData(event.currentTarget);
    const text = `Hello, this is ${d.get("name")}.\n\nAbout: ${d.get("topic")}\n\n${d.get("message")}`;
    window.open(
      `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener"
    );
  }

  return (
    <form className="enq" id="enquiry" onSubmit={onSubmit}>
      <h2>Send us a message</h2>
      <label>
        Your name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        What is it about?
        <select name="topic">
          <option>An order</option>
          <option>Bulk or gifting</option>
          <option>Stocking Kamlesh namkeen</option>
          <option>Something else</option>
        </select>
      </label>
      <label>
        Message
        <textarea name="message" rows="5" required />
      </label>
      <button className="btn">Continue on WhatsApp</button>
      <p className="note">This opens WhatsApp with your message ready to send.</p>
    </form>
  );
}
