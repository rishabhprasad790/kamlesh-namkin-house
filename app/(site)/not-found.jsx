import Link from "next/link";

export const metadata = {
  title: "Not found | Kamlesh Namkin House",
};

export default function NotFound() {
  return (
    <section className="page-top wrap">
      <h1>That bowl is empty</h1>
      <p className="lead">
        The page you are looking for is not on this shelf.
      </p>
      <p style={{ marginTop: 24 }}>
        <Link className="btn btn-dark" href="/">
          Back home
        </Link>{" "}
        <Link className="link" href="/shop">
          Shop the range
        </Link>
      </p>
    </section>
  );
}
