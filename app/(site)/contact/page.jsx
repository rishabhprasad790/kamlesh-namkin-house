import EnquiryForm from "@/components/EnquiryForm";
import SocialLinks from "@/components/SocialLinks";
import { shop } from "@/lib/catalog";

export const metadata = {
  title: "Contact | Kamlesh Namkin House",
  description: "Visit, call or message Kamlesh Namkin House on Harni Road, Vadodara.",
};

export default function ContactPage() {
  return (
    <>
      <section className="page-top wrap">
        <h1>Come say hello</h1>
      </section>

      <section className="section wrap contact">
        <dl>
          <div>
            <dt>Visit</dt>
            <dd>
              {shop.address}
              <br />
              <a
                className="link"
                target="_blank"
                rel="noopener"
                href="https://www.google.com/maps/search/?api=1&query=Kamlesh+Namkin+House+Harni+Road+Vadodara+390022"
              >
                Open in Google Maps
              </a>
            </dd>
          </div>
          <div>
            <dt>Customer care</dt>
            <dd>
              <a href={`tel:${shop.phone.replace(/\s/g, "")}`}>{shop.phone}</a>
            </dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${shop.email}`}>{shop.email}</a>
            </dd>
          </div>
          <div>
            <dt>FSSAI licence</dt>
            <dd>{shop.fssai}</dd>
          </div>
          <div>
            <dt>Follow</dt>
            <dd>
              <SocialLinks className="social social-contact" />
            </dd>
          </div>
        </dl>
        <EnquiryForm />
      </section>
    </>
  );
}
